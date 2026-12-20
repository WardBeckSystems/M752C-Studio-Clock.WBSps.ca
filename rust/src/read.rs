// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! What the two M752R readers read, as an anchor that runs on: the readers' outputs send it again.
//!
//! Why a separate file: following another process's reader is one job. The readers are TC-R receivers 1 and 2 of the
//! LTC plugin (LTC.WBSps.ca reader.rs), maybe in another process: this file asks GET /api/ltc each 50 ms
//! (wbs_plugin::route_get forwards it) and keeps, for each reader, the day sample of its last word and when it came.
//! Between two reads the code runs on, so the output is one smooth code and not a step each 50 ms.

use crate::clock::{now_sample, DAY};
use crate::SAMPLE_RATE;
use serde_json::Value;
use std::sync::{Mutex, MutexGuard};
use std::time::Duration;
use wbs_generators::ltc::{Rate, RATES};
use wbs_plugin::Reply;

/// How long an output runs on after the last word read, in samples (1 s). Why: no code read is no code sent.
const HOLD: u64 = SAMPLE_RATE as u64;
/// The difference (in frames) from the code that runs on that makes a new anchor. Why: a jump or a new source.
const SLIP_FRAMES: u64 = 2;

/// One reader's anchor: its rate, the day sample of its last word and the TAI sample when it was read.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Anchor {
    pub rate: Rate,
    pub day: u64,
    pub at: u64,
    /// The TAI sample of the last read that agreed with the anchor. Why: HOLD counts from it.
    pub seen: u64,
}

impl Anchor {
    /// Gives the day sample that the anchor runs on to at TAI sample `k`. Why: the threads write it.
    pub fn day_at(&self, k: u64) -> u64 {
        (self.day + k.saturating_sub(self.at)) % DAY
    }
}

/// The two anchors. Why: the poll thread writes them; the LTC and ANC threads read them.
static ANCHORS: Mutex<[Option<Anchor>; 2]> = Mutex::new([None, None]);
fn lock() -> MutexGuard<'static, [Option<Anchor>; 2]> {
    ANCHORS.lock().unwrap_or_else(|e| e.into_inner())
}

/// What reader output `i` sends at TAI sample `k`: its rate and day sample, or None. Why: lib.rs `at`.
pub(crate) fn at(i: usize, k: u64) -> Option<(Rate, u64)> {
    let a = lock()[i]?;
    (k.saturating_sub(a.seen) < HOLD).then(|| (a.rate, a.day_at(k)))
}

/// Gives the rate that the reader names ("25", "29.97 DF"). Why: the reader names the rate by its labels.
fn rate_named(name: &str) -> Option<Rate> {
    RATES.iter().find(|r| r.name() == name).copied()
}

/// Gives the real frame of a label "HH:MM:SS:FF" at rate `r` (drop frame: the labels that were left out are taken
/// away again). Why: the LTC generator counts real frames; a drop-frame label is not one.
pub(crate) fn frame_of(r: &Rate, tc: &str) -> Option<u64> {
    let p: Vec<u64> = tc.split([':', ';', '.']).map(|x| x.parse().ok()).collect::<Option<_>>()?;
    let [h, m, s, f] = p[..] else { return None };
    let fps = r.nominal();
    let mut n = ((h * 60 + m) * 60 + s) * fps + f;
    if r.drop {
        let d = fps / 15;
        let mins = h * 60 + m;
        n -= d * (mins - mins / 10);
    }
    Some(n)
}

/// The MXL flow that each reader reads (its "source"), "" when it reads none, from the last reply. Why: the path of
/// the reader outputs (plugin.rs hop) starts at it, so the SDP and the signal map show what each output sends on.
static SOURCES: Mutex<[String; 2]> = Mutex::new([String::new(), String::new()]);

/// Gives the flow that reader `i` reads, or "". Why: plugin.rs hop.
pub(crate) fn source(i: usize) -> String {
    SOURCES.lock().unwrap_or_else(|e| e.into_inner()).get(i).cloned().unwrap_or_default()
}

/// Takes one reply of GET /api/ltc read at TAI sample `k`: makes or keeps each reader's anchor, and keeps its source.
pub(crate) fn take(anchors: &mut [Option<Anchor>; 2], v: &Value, k: u64) {
    for (i, key) in ["reader", "reader2"].iter().enumerate() {
        let r = &v[key];
        if let Some(src) = r["source"].as_str() {
            let mut s = SOURCES.lock().unwrap_or_else(|e| e.into_inner());
            if s[i] != src {
                s[i] = src.to_string();
            }
        }
        let (Some(true), Some(tc), Some(rate)) = (r["locked"].as_bool(), r["tc"].as_str(), r["rate"].as_str().and_then(rate_named)) else {
            continue;
        };
        let Some(n) = frame_of(&rate, tc) else { continue };
        // The reader reads a word at its end: its label is one frame old.
        let day = ((n + 1) as u128 * (SAMPLE_RATE as u64 * rate.den) as u128 / rate.num as u128) as u64 % DAY;
        let frame = SAMPLE_RATE as u64 * rate.den / rate.num;
        match &mut anchors[i] {
            Some(a) if a.rate == rate && a.day_at(k).abs_diff(day).min(DAY - a.day_at(k).abs_diff(day)) <= SLIP_FRAMES * frame => a.seen = k,
            slot => *slot = Some(Anchor { rate, day, at: k, seen: k }),
        }
    }
}

/// Asks the LTC plugin each 50 ms. Why: see the file comment.
pub(crate) fn poll_loop() {
    loop {
        std::thread::sleep(Duration::from_millis(50));
        let Some(Ok(Reply::Json(200, b))) = wbs_plugin::route_get("/api/ltc", "") else { continue };
        let Ok(v) = serde_json::from_slice::<Value>(&b) else { continue };
        take(&mut lock(), &v, now_sample());
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// Checks the real frame of a drop-frame label: 00:10:00;00 is frame 17982 at 29.97.
    #[test]
    fn drop_frame_labels_count_real_frames() {
        let r = rate_named("29.97 DF").unwrap();
        assert_eq!(frame_of(&r, "00:10:00:00"), Some(17_982));
        assert_eq!(frame_of(&r, "00:01:00:02"), Some(1_800));
        assert_eq!(wbs_generators::ltc::label(&r, 1_800).to_string(), "00:01:00:02");
    }

    /// Checks that a read makes an anchor that runs on, keeps it while the reads agree, and goes silent after 1 s.
    #[test]
    fn anchor_runs_on_and_stops() {
        let mut a = [None, None];
        let read = |tc: &str| json!({"reader": {"locked": true, "tc": tc, "rate": "25"}, "reader2": {"locked": false}});
        take(&mut a, &read("10:00:00:00"), 1_000_000);
        let first = a[0].unwrap();
        assert_eq!(first.rate.name(), "25");
        assert!(a[1].is_none());
        // Half a second later the reader reads 10:00:00:12: the anchor stays.
        take(&mut a, &read("10:00:00:12"), 1_000_000 + 24_000);
        assert_eq!(a[0].unwrap().at, first.at);
        // A jump of an hour: a new anchor.
        take(&mut a, &read("11:00:00:13"), 1_000_000 + 24_960);
        assert_ne!(a[0].unwrap().at, first.at);
        let label = crate::label_at(&a[0].unwrap().rate, a[0].unwrap().day_at(1_000_000 + 24_960 + 48_000));
        assert_eq!(label.to_string(), "11:00:01:14");
    }
}

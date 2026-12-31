// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! What the two M752R readers read, as an anchor that runs on: the readers' outputs send it again.
//!
//! Why a separate file: following another process's reader is one job. The readers are TC-R receivers 1 and 2 of the
//! LTC (Linear Timecode) plugin (LTC.WBSps.ca reader.rs), maybe in another process: this file asks GET /api/ltc each
//! 50 milliseconds
//! (wbs_plugin::route_get forwards it) and keeps, for each reader, the day sample of its last word and when it came.
//! Between two reads the code runs on, so the output is one smooth code and not a step each 50 milliseconds.

use crate::clock::{now_sample, DAY};
use crate::SAMPLE_RATE;
use serde_json::Value;
use std::sync::{Mutex, MutexGuard};
use std::time::Duration;
use wbs_generators::ltc::{Rate, RATES};
use wbs_plugin::Reply;

/// How long an output runs on after the last word read, in samples (1 second). Why: no code read is no code sent.
const HOLD: u64 = SAMPLE_RATE as u64;
/// The difference (in frames) from the code that runs on that makes a new anchor. Why: a jump or a new source.
const SLIP_FRAMES: u64 = 2;

/// One reader's anchor: its rate, the day sample of its last word and the TAI (International Atomic Time) sample when
/// it was read.
#[derive(Clone, Copy, Debug, PartialEq)]
pub(crate) struct Anchor {
    pub rate: Rate,
    pub day: u64,
    pub at: u64,
    /// The TAI sample of the last read that agreed with the anchor. Why: HOLD counts from it.
    pub seen: u64,
}

impl Anchor {
    /// Gives the day sample that the anchor runs on to at TAI sample `sample`. Why: the threads write it.
    pub fn day_at(&self, sample: u64) -> u64 {
        (self.day + sample.saturating_sub(self.at)) % DAY
    }
}

/// The two anchors. Why: the poll thread writes them; the LTC and ANC (ancillary data) threads read them.
static ANCHORS: Mutex<[Option<Anchor>; 2]> = Mutex::new([None, None]);
fn lock() -> MutexGuard<'static, [Option<Anchor>; 2]> {
    ANCHORS.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
}

/// What reader output `reader` sends at TAI sample `sample`: its rate and day sample, or None. Why: lib.rs `at`.
pub(crate) fn at(reader: usize, sample: u64) -> Option<(Rate, u64)> {
    let anchor = lock()[reader]?;
    (sample.saturating_sub(anchor.seen) < HOLD).then(|| (anchor.rate, anchor.day_at(sample)))
}

/// Gives the rate that the reader names (`25`, `29.97 DF`). Why: the reader names the rate by its labels.
fn rate_named(name: &str) -> Option<Rate> {
    RATES.iter().find(|rate| rate.name() == name).copied()
}

/// Gives the real frame of a label `HH:MM:SS:FF` at rate `rate` (drop frame: the labels that were left out are taken
/// away again). Why: the LTC generator counts real frames; a drop-frame label is not one.
pub(crate) fn frame_of(rate: &Rate, timecode: &str) -> Option<u64> {
    let parts: Vec<u64> = timecode.split([':', ';', '.']).map(|part| part.parse().ok()).collect::<Option<_>>()?;
    let [hours, minutes, seconds, frames] = parts[..] else { return None };
    let frames_per_second = rate.nominal();
    let mut frame = ((hours * 60 + minutes) * 60 + seconds) * frames_per_second + frames;
    if rate.drop {
        let dropped_per_minute = frames_per_second / 15;
        let total_minutes = hours * 60 + minutes;
        frame -= dropped_per_minute * (total_minutes - total_minutes / 10);
    }
    Some(frame)
}

/// The MXL (Media eXchange Layer) flow that each reader reads (its `source`), empty when it reads none, from the last reply. Why: the path of
/// the reader outputs (plugin.rs hop) starts at it, so the SDP (Session Description Protocol) and the signal map show what each output sends on.
static SOURCES: Mutex<[String; 2]> = Mutex::new([String::new(), String::new()]);

/// Gives the flow that reader `reader` reads, or an empty string. Why: plugin.rs hop.
pub(crate) fn source(reader: usize) -> String {
    SOURCES.lock().unwrap_or_else(|poisoned| poisoned.into_inner()).get(reader).cloned().unwrap_or_default()
}

/// Takes one reply of GET /api/ltc read at TAI sample `sample`: makes or keeps each reader's anchor, and keeps its
/// source.
pub(crate) fn take(anchors: &mut [Option<Anchor>; 2], reply: &Value, sample: u64) {
    for (reader, key) in ["reader", "reader2"].iter().enumerate() {
        let reading = &reply[key];
        if let Some(source) = reading["source"].as_str() {
            let mut sources = SOURCES.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
            if sources[reader] != source {
                sources[reader] = source.to_string();
            }
        }
        let (Some(true), Some(timecode), Some(rate)) = (reading["locked"].as_bool(), reading["tc"].as_str(), reading["rate"].as_str().and_then(rate_named)) else {
            continue;
        };
        let Some(label_frame) = frame_of(&rate, timecode) else { continue };
        // The reader reads a word at its end: its label is one frame old.
        // Rounded up to the first whole sample of that frame: at 29.97 the sample before it is in the frame before.
        let day = ((label_frame + 1) as u128 * (SAMPLE_RATE as u64 * rate.denominator) as u128).div_ceil(rate.numerator as u128) as u64 % DAY;
        let frame = SAMPLE_RATE as u64 * rate.denominator / rate.numerator;
        match &mut anchors[reader] {
            Some(anchor) if anchor.rate == rate && anchor.day_at(sample).abs_diff(day).min(DAY - anchor.day_at(sample).abs_diff(day)) <= SLIP_FRAMES * frame => anchor.seen = sample,
            slot => *slot = Some(Anchor { rate, day, at: sample, seen: sample }),
        }
    }
}

/// Asks the LTC plugin each 50 milliseconds. Why: see the file comment.
pub(crate) fn poll_loop() {
    loop {
        std::thread::sleep(Duration::from_millis(50));
        let Some(Ok(Reply::Json(200, body))) = wbs_plugin::route_get("/api/ltc", "") else { continue };
        let Ok(reply) = serde_json::from_slice::<Value>(&body) else { continue };
        take(&mut lock(), &reply, now_sample());
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    /// Checks the real frame of a drop-frame label: 00:10:00;00 is frame 17982 at 29.97.
    #[test]
    fn drop_frame_labels_count_real_frames() {
        let rate = rate_named("29.97 DF").unwrap();
        assert_eq!(frame_of(&rate, "00:10:00:00"), Some(17_982));
        assert_eq!(frame_of(&rate, "00:01:00:02"), Some(1_800));
        assert_eq!(wbs_generators::ltc::label(&rate, 1_800).to_string(), "00:01:00:02");
    }

    /// Checks that the anchor of a 29.97 read names the frame after the one read, from its first sample on.
    #[test]
    fn anchor_starts_inside_its_frame() {
        let mut anchors = [None, None];
        take(&mut anchors, &json!({"reader": {"locked": true, "tc": "00:01:00:02", "rate": "29.97 DF"}, "reader2": {"locked": false}}), 1_000_000);
        let anchor = anchors[0].unwrap();
        assert_eq!(crate::label_at(&anchor.rate, anchor.day_at(1_000_000)).to_string(), "00:01:00:03");
    }

    /// Checks that a read makes an anchor that runs on, keeps it while the reads agree, and goes silent after 1 second.
    #[test]
    fn anchor_runs_on_and_stops() {
        let mut anchors = [None, None];
        let read = |timecode: &str| json!({"reader": {"locked": true, "tc": timecode, "rate": "25"}, "reader2": {"locked": false}});
        take(&mut anchors, &read("10:00:00:00"), 1_000_000);
        let first = anchors[0].unwrap();
        assert_eq!(first.rate.name(), "25");
        assert!(anchors[1].is_none());
        // Half a second later the reader reads 10:00:00:12: the anchor stays.
        take(&mut anchors, &read("10:00:00:12"), 1_000_000 + 24_000);
        assert_eq!(anchors[0].unwrap().at, first.at);
        // A jump of an hour: a new anchor.
        take(&mut anchors, &read("11:00:00:13"), 1_000_000 + 24_960);
        assert_ne!(anchors[0].unwrap().at, first.at);
        let label = crate::label_at(&anchors[0].unwrap().rate, anchors[0].unwrap().day_at(1_000_000 + 24_960 + 48_000));
        assert_eq!(label.to_string(), "11:00:01:14");
    }
}

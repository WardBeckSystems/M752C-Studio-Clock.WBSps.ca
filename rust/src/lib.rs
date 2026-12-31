// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The `LEITCH CLOCKS` rack (the XTM (Ward-Beck XTM console)'s TIMING ▸ `LEITCH CLOCKS`; the first view on leitchclocks.com).
//!
//! Why: the user asked for it (user, 2026-12-17: "all should generate ANC" and "SMPTE audio out"). The rack has two
//! clocks and two readers. Each of the four sends its time two ways:
//!
//! LTC (Linear Timecode) goes on the MXL (Media eXchange Layer) flows; ANC (ancillary data) on the network.
//!
//!   output   what it sends                         LTC (MXL flow)        ANC (ST 2110-40)
//!   L        M752C-L LED clock: local time of day   wbs-ltc-clock-l       239.40.<host>.75:5040
//!   A        M752C-A analog clock: local time       wbs-ltc-clock-a       239.40.<host>.76:5040
//!   R1       M752R reader 1: what it reads          wbs-ltc-reader-1      239.40.<host>.77:5040
//!   R2       M752R reader 2: what it reads          wbs-ltc-reader-2      239.40.<host>.78:5040
//!
//! - The clocks send the local time of day at 30 frames per second (the zone of this machine; the zone picked on a face changes only
//!   the face).
//! - A reader sends again what TC-R receiver 1 or 2 reads (LTC.WBSps.ca), at the rate it reads, running on between
//!   its reads. Nothing read for 1 second: the flow is silent and its ANC stops.
//! - The ANC carries the code as ATC (Ancillary Time Code) (DID (Data Identifier) 0x60 / SDID (Secondary Data
//!   Identifier) 0x60), one packet for each frame, announced over SAP (Session Announcement Protocol).
//!
//! Other files:
//! - clock.rs: the TAI (International Atomic Time) media clock and the local time of day.
//! - read.rs: what the two readers read (GET /api/ltc), as an anchor that runs on.
//! - ltc.rs: the thread that writes the LTC into the four MXL flows.
//! - anc.rs: the thread that sends the four ANC streams, their SDPs and their SAP announcement.
//! - plugin.rs: the plugin that connects the crate to the Tap host.
//!
//! API (Application Programming Interface): GET /api/clocks: {outputs: [{id, label, flow_id, anc, on, tc, rate}]}

mod anc;
mod clock;
mod ltc;
mod plugin;
mod read;
pub use plugin::plug;

use serde_json::{json, Value};
use std::sync::atomic::{AtomicBool, Ordering};
use wbs_generators::ltc::{Rate, Tc, RATES};

/// The sample rate of the LTC flows, in hertz. Why: the MXL flows and the LTC generators use this rate.
pub const SAMPLE_RATE: u32 = 48_000;
/// The four outputs. Why: the face, the devices list and both threads go through them in this order.
pub const IDS: [&str; 4] = ["l", "a", "r1", "r2"];
/// The MXL flow ids. Why: TC-R, the router and the signal path find the LTC by these ids.
pub const FLOWS: [&str; 4] = ["wbs-ltc-clock-l", "wbs-ltc-clock-a", "wbs-ltc-reader-1", "wbs-ltc-reader-2"];
/// The labels of the flows and of the ANC streams. Why: the router, the SAP names and the devices list show them.
pub const LABELS: [&str; 4] = ["M752C-L LED CLOCK", "M752C-A ANALOG CLOCK", "M752R-1 READER", "M752R-2 READER"];
/// The rate of the clocks: 30 frames per second. Why: a studio clock counts whole seconds; 30 is the common reader rate.
pub const CLOCK_RATE: Rate = RATES[3];

/// True after the first call of `start`. Why: the host can call `start` more than once; the threads start once.
static STARTED: AtomicBool = AtomicBool::new(false);

/// What output `output` sends at TAI sample `sample`: its rate and its sample of the day, or None (silent).
///
/// Why: the LTC thread and the ANC thread must send the same code.
pub(crate) fn at(output: usize, sample: u64) -> Option<(Rate, u64)> {
    if output < 2 { Some((CLOCK_RATE, clock::time_of_day(sample))) } else { read::at(output - 2, sample) }
}

/// Gives the label of day sample `day_sample` at rate `rate`. Why: the API and the ANC show the label of now.
pub(crate) fn label_at(rate: &Rate, day_sample: u64) -> Tc {
    let frame = day_sample as u128 * rate.numerator as u128 / (SAMPLE_RATE as u64 * rate.denominator) as u128;
    wbs_generators::ltc::label(rate, frame as u64)
}

/// Gives the reply of GET /api/clocks. Why: the face and the tests read what each output sends now.
pub fn status() -> Value {
    let sample = clock::now_sample();
    let outputs: Vec<Value> = (0..4)
        .map(|output| {
            let now = at(output, sample);
            json!({
                "id": IDS[output], "label": LABELS[output], "flow_id": FLOWS[output], "anc": anc::destination(output).to_string(),
                "on": now.is_some(),
                "tc": now.map(|(rate, day_sample)| label_at(&rate, day_sample).to_string()),
                "rate": now.map(|(rate, _)| rate.name()),
            })
        })
        .collect();
    json!({"running": STARTED.load(Ordering::Acquire), "outputs": outputs})
}

/// Starts the threads: the local zone, the readers' poll, the LTC writer and the ANC sender. Why: the plugin calls it.
pub fn start() {
    if STARTED.swap(true, Ordering::AcqRel) {
        return;
    }
    wbs_plugin::spawn_named("clocks-zone", clock::zone_loop);
    wbs_plugin::spawn_named("clocks-read", read::poll_loop);
    wbs_plugin::spawn_named("clocks-ltc", ltc::write_loop);
    wbs_plugin::spawn_named("clocks-anc", anc::send_loop);
    wbs_plugin::spawn_named("clocks-sap", anc::announce_loop);
}

/// Gives the four outputs as the plugin's devices. Why: the devices list, NMOS (Networked Media Open Specifications) and the signal path show them.
pub fn devices() -> Vec<wbs_plugin::Device> {
    let sample = clock::now_sample();
    (0..4)
        .map(|output| wbs_plugin::Device {
            id: format!("clocks-{}", IDS[output]),
            label: LABELS[output].into(),
            kind: "ltc-clock".into(),
            on: at(output, sample).is_some(),
            writes: vec![FLOWS[output].into()],
            endpoints: vec![format!("/api/clocks#{}", IDS[output])],
            extra: json!({"anc": anc::destination(output).to_string()}),
            ..Default::default()
        })
        .collect()
}

#[cfg(test)]
mod tests {
    /// Checks the four outputs, the flow of the analog clock and a running clock label.
    #[test]
    fn status_has_four_outputs() {
        let status = super::status();
        let outputs = status["outputs"].as_array().unwrap();
        assert_eq!(outputs.len(), 4);
        assert_eq!(outputs[1]["flow_id"], "wbs-ltc-clock-a");
        assert_eq!(outputs[0]["tc"].as_str().unwrap().len(), 11);
        assert_eq!(outputs[0]["rate"], "30");
    }
}

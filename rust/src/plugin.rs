// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The plugin of the `LEITCH CLOCKS` for the Tap host: the route /api/clocks, the four devices and the signal path of
//! the four flows.
//!
//! Why a separate file: the connection to the host is one job, apart from the clocks (lib.rs). The host calls `plug`.

use wbs_plugin::{json_reply, Plugin, RouteResult};

/// The clocks' plugin. Why: the host finds the route, the devices and the start through the `Plugin` trait.
struct ClocksPlugin;

impl Plugin for ClocksPlugin {
    wbs_plugin::endpoints!();
    fn name(&self) -> &'static str {
        "clocks"
    }
    fn devices(&self) -> Vec<wbs_plugin::Device> {
        crate::devices()
    }
    fn start(&self) {
        // Wait 3 seconds, so that the MXL (Media eXchange Layer) engine starts first.
        wbs_plugin::spawn_named("clocks-start", || {
            std::thread::sleep(std::time::Duration::from_secs(3));
            crate::start();
        });
    }
    fn get(&self, path: &str, _query: &str) -> Option<RouteResult> {
        (path == "/api/clocks").then(|| Ok(json_reply(&crate::status())))
    }
}

/// The application, as it declares itself (wbs_plugin::shape). Why: the clocks and the LTC (Linear Timecode) readers make these flows.
static APP: wbs_plugin::shape::App = wbs_plugin::shape::App { name: "CLOCKS", model: "M752C-L", domain: wbs_plugin::shape::Domain::Timing, flows: &["wbs-ltc-clock-", "wbs-ltc-reader-"] };

/// Registers the plugin and the signal path with the host. Why: without it, /api/clocks and the flows do not exist.
pub fn plug() {
    wbs_plugin::register(&ClocksPlugin);
    wbs_plugin::path::provide(hop);
    wbs_plugin::shape::declare(&APP);
}

/// Gives the signal-path step of a clock or reader flow (None for other flows).
fn hop(flow: &str) -> Option<wbs_plugin::path::Hop> {
    let output = crate::FLOWS.iter().position(|output_flow| *output_flow == flow)?;
    let what = if output < 2 {
        format!("the local time of day (zone UTC {}) as SMPTE 12M linear timecode at 30 fps, mono 48 kHz", zone_text(crate::clock::LOCAL.load(std::sync::atomic::Ordering::Relaxed)))
    } else {
        format!("what TC-R receiver {} reads, sent again as SMPTE 12M linear timecode at the rate it reads, mono 48 kHz", output - 1)
    };
    // a reader's output: the flow the reader reads is its input (user, 2026-12-19: the SDP (Session Description Protocol)
    // contract), so the path goes
    // on into it; reading nothing, it says so and carries nothing
    if output >= 2 {
        let source = crate::read::source(output - 2);
        let step = if source.is_empty() { wbs_plugin::path::Hop::new().origin("TC-R receiver: no source").idle() } else { wbs_plugin::path::Hop::new().flow(source.clone()) };
        return Some(step.step(format!("{}: {what}{}", crate::LABELS[output], if source.is_empty() { String::new() } else { format!(" (reads {source})") })));
    }
    Some(wbs_plugin::path::Hop::new().origin(format!("generator: {}", crate::LABELS[output])).step(format!("{}: {what}", crate::LABELS[output])))
}

/// Gives a zone offset in seconds east of UTC (Coordinated Universal Time) as text: `+05:30`, `-03:30`, `±00:00`. Why: the clocks' path names the
/// zone they count in, so the path (and the SDP that prints it) changes with the zone.
fn zone_text(seconds: i64) -> String {
    if seconds == 0 {
        return "±00:00".into();
    }
    let minutes = seconds.abs() / 60;
    format!("{}{:02}:{:02}", if seconds < 0 { '-' } else { '+' }, minutes / 60, minutes % 60)
}

#[cfg(test)]
mod tests {
    use wbs_plugin::Plugin;

    /// The path of a clock flow follows the zone the clock counts in (as zone_loop keeps it): a new zone shows in it,
    /// the old one leaves it.
    #[test]
    fn a_reader_output_follows_what_the_reader_reads() {
        use serde_json::json;
        let mut anchors = [None, None];
        let reply = |source: &str| json!({"reader": {"source": source, "locked": false}, "reader2": {"source": "", "locked": false}});
        crate::read::take(&mut anchors, &reply("wbs-ltc-tc100-utc"), 0);
        let step = super::hop("wbs-ltc-reader-1").unwrap();
        assert_eq!(step.inputs, vec![wbs_plugin::path::Input::Flow("wbs-ltc-tc100-utc".into())]);
        assert!(!step.idle);
        crate::read::take(&mut anchors, &reply("wbs-ltc-gen-3"), 0);
        assert_eq!(super::hop("wbs-ltc-reader-1").unwrap().inputs, vec![wbs_plugin::path::Input::Flow("wbs-ltc-gen-3".into())]);
        crate::read::take(&mut anchors, &reply(""), 0);
        let step = super::hop("wbs-ltc-reader-1").unwrap();
        assert!(step.idle, "no source: it carries nothing");
        assert!(super::hop("wbs-ltc-reader-2").unwrap().idle);
    }

    #[test]
    fn the_path_follows_its_source() {
        use std::sync::atomic::Ordering;
        let words = |flow: &str| super::hop(flow).unwrap().steps.join(" | ");
        let was = crate::clock::LOCAL.load(Ordering::Relaxed);
        crate::clock::LOCAL.store(-18_000, Ordering::Relaxed);
        let toronto = words("wbs-ltc-clock-l");
        assert!(toronto.contains("zone UTC -05:00"), "{toronto}");
        crate::clock::LOCAL.store(19_800, Ordering::Relaxed);
        let delhi = words("wbs-ltc-clock-a");
        assert!(delhi.contains("zone UTC +05:30") && !delhi.contains("-05:00"), "{delhi}");
        assert_ne!(words("wbs-ltc-clock-l"), toronto);
        crate::clock::LOCAL.store(was, Ordering::Relaxed);
        assert!(super::hop("wbs-ltc-other").is_none());
    }

    /// Checks the four device ids and the flow of reader 2.
    #[test]
    fn devices_are_the_four_outputs() {
        let devices = super::ClocksPlugin.devices();
        let ids: Vec<&str> = devices.iter().map(|device| device.id.as_str()).collect();
        assert_eq!(ids, ["clocks-l", "clocks-a", "clocks-r1", "clocks-r2"]);
        assert_eq!(devices[3].writes, ["wbs-ltc-reader-2"]);
    }

    #[test]
    fn the_app_declares_itself() {
        wbs_plugin::shape::declare(&super::APP);
        let application = wbs_plugin::shape::app_of("wbs-ltc-reader-1").unwrap();
        assert_eq!((application.name, application.domain.name()), ("CLOCKS", "TIMING"), "wbs-ltc-reader-1");
        let application = wbs_plugin::shape::app_of("wbs-ltc-clock-l").unwrap();
        assert_eq!((application.name, application.domain.name()), ("CLOCKS", "TIMING"), "wbs-ltc-clock-l");
    }
}

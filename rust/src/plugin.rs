// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The plugin of the LEITCH CLOCKS for the Tap host: the route /api/clocks, the four devices and the signal path of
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
        // Wait 3 s, so that the MXL engine starts first.
        wbs_plugin::spawn_named("clocks-start", || {
            std::thread::sleep(std::time::Duration::from_secs(3));
            crate::start();
        });
    }
    fn get(&self, path: &str, _query: &str) -> Option<RouteResult> {
        (path == "/api/clocks").then(|| Ok(json_reply(&crate::status())))
    }
}

/// Registers the plugin and the signal path with the host. Why: without it, /api/clocks and the flows do not exist.
pub fn plug() {
    wbs_plugin::register(&ClocksPlugin);
    wbs_plugin::path::provide(hop);
}

/// Gives the signal-path step of a clock or reader flow (None for other flows).
fn hop(flow: &str) -> Option<wbs_plugin::path::Hop> {
    let i = crate::FLOWS.iter().position(|f| *f == flow)?;
    let what = if i < 2 {
        "the local time of day as SMPTE 12M linear timecode at 30 fps, mono 48 kHz".to_string()
    } else {
        format!("what TC-R receiver {} reads, sent again as SMPTE 12M linear timecode at the rate it reads, mono 48 kHz", i - 1)
    };
    Some(wbs_plugin::path::Hop::new().origin(format!("generator: {}", crate::LABELS[i])).step(format!("{}: {what}", crate::LABELS[i])))
}

#[cfg(test)]
mod tests {
    use wbs_plugin::Plugin;

    /// Checks the four device ids and the flow of reader 2.
    #[test]
    fn devices_are_the_four_outputs() {
        let d = super::ClocksPlugin.devices();
        let ids: Vec<&str> = d.iter().map(|d| d.id.as_str()).collect();
        assert_eq!(ids, ["clocks-l", "clocks-a", "clocks-r1", "clocks-r2"]);
        assert_eq!(d[3].writes, ["wbs-ltc-reader-2"]);
    }
}

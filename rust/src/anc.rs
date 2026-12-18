// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The ANC of the rack: each output's code as ATC timecode (SMPTE ST 12-2, DID 0x60 / SDID 0x60) in its own SMPTE
//! ST 2110-40 stream, one RTP packet for each frame, announced over SAP.
//!
//! Why a separate file: the network side is one job, apart from the LTC audio (ltc.rs).

use crate::clock::now_sample;
use crate::{at, label_at, IDS, LABELS, SAMPLE_RATE};
use serde_json::json;
use std::net::{Ipv4Addr, SocketAddrV4, UdpSocket};
use std::time::Duration;
use wbs_anc_wire::st2110_40::{self, AncPacket};
use wbs_anc_wire::{DEFAULT_PORT, PT};
use wbs_plugin::services;

/// The Discovery owner of the four announcements. Why: Discovery replaces the announcements of one owner as a set.
const OWNER: &str = "clocks";
/// The fourth octet of the first group: 75, from M752. Why: one group for each output, apart from the M5040G's .1.
const FIRST: u8 = 75;

/// Gives the group and port of output `i`: 239.40.<host octet 4>.75 + i, port 5040.
///
/// Why: "40" from ST 2110-40, and a group special to this machine, as the M5040G's (ANC.WBSps.ca default_group).
pub(crate) fn dest(i: usize) -> SocketAddrV4 {
    SocketAddrV4::new(Ipv4Addr::new(239, 40, wbs_net::host_v4().octets()[3], FIRST + i as u8), DEFAULT_PORT)
}

/// Gives the SDP of output `i` (smpte291/90000, ATC only). Why: SAP announces it, so receivers can find the stream.
pub(crate) fn sdp(i: usize) -> String {
    let host = wbs_net::host_v4();
    let d = dest(i);
    let (grp, port) = (d.ip(), d.port());
    let rate = at(i, now_sample()).map_or(crate::CLOCK_RATE, |(r, _)| r);
    let sess = wbs_sdp::fnv(&format!("{grp}{port}"));
    let refclk = wbs_net::refclk(services::aoip().ptp_leader());
    let name = format!("{} {}", host_name(), LABELS[i]);
    format!(
        "v=0\r\no=- {sess} 1 IN IP4 {host}\r\ns={name}\r\ni=Ward-Beck LEITCH CLOCKS {label}: its time as ATC timecode (SMPTE ST 2110-40)\r\n         c=IN IP4 {grp}/32\r\nt=0 0\r\na=clock-domain:PTPv2 0\r\nm=video {port} RTP/AVP {PT}\r\nc=IN IP4 {grp}/32\r\n         a=source-filter: incl IN IP4 {grp} {host}\r\na=rtpmap:{PT} smpte291/90000\r\na=fmtp:{PT} DID_SDID={{0x60,0x60}};exactframerate={num}/{den}\r\n         a=ts-refclk:{refclk}\r\na=mediaclk:direct=0\r\n",
        label = LABELS[i],
        num = rate.num,
        den = rate.den,
    )
}

/// Gives the host name in capitals, or "WBS". Why: each SAP name starts with it, so two Taps' clocks differ.
fn host_name() -> String {
    let h = wbs_sdp::host_name();
    if h.is_empty() { "WBS".into() } else { h.to_uppercase() }
}

/// Announces the four streams each 10 s (none while the install profile allows no transmitter).
///
/// Why: Discovery sends them over SAP; a reader's rate can change the SDP.
pub(crate) fn announce_loop() {
    loop {
        let outs = if wbs_common::profile::refuse_transmit().is_none() {
            (0..4)
                .map(|i| json!({"id": format!("clocks-{}", IDS[i]), "name": format!("{} {}", host_name(), LABELS[i]), "from": "", "src": "M752C",
                                "sdp": sdp(i), "sap": true, "ravenna": false, "nmos": false}))
                .collect()
        } else {
            Vec::new()
        };
        services::discovery().put_owned(OWNER, outs);
        std::thread::sleep(Duration::from_secs(10));
    }
}

/// Sends one packet for each frame of each output that has a code. Why: ST 2110-40 sends one packet for each frame.
pub(crate) fn send_loop() {
    let sr = SAMPLE_RATE as u64;
    let mut sock: Option<UdpSocket> = None;
    let mut last: [Option<u64>; 4] = [None; 4];
    let mut seq = [0u16; 4];
    let ssrc: Vec<u32> = (0..4).map(|i| wbs_sdp::fnv(&format!("m752c-{}-{}", IDS[i], wbs_net::host_v4()))).collect();
    loop {
        std::thread::sleep(Duration::from_millis(2));
        if wbs_common::profile::refuse_transmit().is_some() {
            sock = None;
            continue;
        }
        if sock.is_none() {
            match wbs_anc_wire::out_socket() {
                Ok(s) => sock = Some(s),
                Err(e) => {
                    wbs_log::warn("clocks", &format!("ANC socket: {e}"));
                    std::thread::sleep(Duration::from_secs(1));
                    continue;
                }
            }
        }
        let k = now_sample();
        for i in 0..4 {
            let Some((rate, day)) = at(i, k) else {
                last[i] = None;
                continue;
            };
            let frame = (day as u128 * rate.num as u128 / (sr * rate.den) as u128) as u64;
            if last[i] == Some(frame) {
                continue;
            }
            last[i] = Some(frame);
            let word = wbs_generators::ltc::word(&rate, label_at(&rate, day));
            let pkt = AncPacket { c: false, line: 9, hoffset: 0, stream: None, did: st2110_40::ATC_DID, sdid: st2110_40::ATC_SDID, udw: st2110_40::atc_from_word(&word) };
            let ts = ((k as u128 * 90_000 / sr as u128) & 0xFFFF_FFFF) as u32;
            let mut p = st2110_40::rtp_header(true, PT, seq[i], ts, ssrc[i]).to_vec();
            p.extend_from_slice(&st2110_40::payload(0, 0, &[pkt]));
            seq[i] = seq[i].wrapping_add(1);
            let to = if wbs_common::dry_run() { SocketAddrV4::new(Ipv4Addr::LOCALHOST, DEFAULT_PORT) } else { dest(i) };
            if let Some(Err(e)) = sock.as_ref().map(|s| s.send_to(&p, to)) {
                wbs_log::warn("clocks", &format!("ANC send to {to}: {e}"));
                sock = None;
                break;
            }
        }
    }
}

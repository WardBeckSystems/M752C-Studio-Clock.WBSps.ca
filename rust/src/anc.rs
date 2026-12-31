// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The ANC (ancillary data) of the rack: each output's code as ATC (Ancillary Time Code) timecode (SMPTE (Society of
//! Motion Picture and Television Engineers) ST 12-2, DID (Data Identifier) 0x60 / SDID (Secondary Data Identifier)
//! 0x60) in its own SMPTE ST 2110-40 stream, one RTP (Real-time Transport Protocol) packet for each frame, announced
//! over SAP (Session Announcement Protocol).
//!
//! Why a separate file: the network side is one job, apart from the LTC (Linear Timecode) audio (ltc.rs).

use crate::clock::now_sample;
use crate::{at, label_at, IDS, LABELS, SAMPLE_RATE};
use serde_json::json;
use std::net::{Ipv4Addr, SocketAddrV4, UdpSocket};
use std::time::Duration;
use wbs_anc_wire::st2110_40::{self, AncPacket};
use wbs_anc_wire::{DEFAULT_PORT, PAYLOAD_TYPE};
use wbs_plugin::services;

/// The Discovery owner of the four announcements. Why: Discovery replaces the announcements of one owner as a set.
const OWNER: &str = "clocks";
/// The fourth octet of the first group: 75, from M752. Why: one group for each output, apart from the M5040G's .1.
const FIRST: u8 = 75;

/// Gives the group and port of output `output`: 239.40.<host octet 4>.75 + `output`, port 5040.
///
/// Why: "40" from ST 2110-40, and a group special to this machine, as the M5040G's (ANC.WBSps.ca default_group).
pub(crate) fn destination(output: usize) -> SocketAddrV4 {
    SocketAddrV4::new(Ipv4Addr::new(239, 40, wbs_net::host_ip_version_4().octets()[3], FIRST + output as u8), DEFAULT_PORT)
}

/// Gives the SDP (Session Description Protocol) of output `output` (smpte291/90000, ATC only). Why: SAP announces it, so receivers can find the stream.
pub(crate) fn sdp(output: usize) -> String {
    let host = wbs_net::host_ip_version_4();
    let address = destination(output);
    let (group, port) = (address.ip(), address.port());
    let rate = at(output, now_sample()).map_or(crate::CLOCK_RATE, |(output_rate, _)| output_rate);
    let session = wbs_sdp::fnv(&format!("{group}{port}"));
    let reference_clock = wbs_net::reference_clock(services::aoip().ptp_leader());
    let name = format!("{} {}", host_name(), LABELS[output]);
    format!(
        "v=0\r\no=- {session} 1 IN IP4 {host}\r\ns={name}\r\ni=Ward-Beck LEITCH CLOCKS {label}: its time as ATC timecode (SMPTE ST 2110-40)\r\n         c=IN IP4 {group}/32\r\nt=0 0\r\na=clock-domain:PTPv2 0\r\nm=video {port} RTP/AVP {PAYLOAD_TYPE}\r\nc=IN IP4 {group}/32\r\n         a=source-filter: incl IN IP4 {group} {host}\r\na=rtpmap:{PAYLOAD_TYPE} smpte291/90000\r\na=fmtp:{PAYLOAD_TYPE} DID_SDID={{0x60,0x60}};exactframerate={num}/{den}\r\n         a=ts-refclk:{reference_clock}\r\na=mediaclk:direct=0\r\n",
        label = LABELS[output],
        num = rate.numerator,
        den = rate.denominator,
    )
}

/// Gives the host name in capitals, or "WBS". Why: each SAP name starts with it, so two Taps' clocks differ.
fn host_name() -> String {
    let host = wbs_sdp::host_name();
    if host.is_empty() { "WBS".into() } else { host.to_uppercase() }
}

/// Announces the four streams each 10 seconds (none while the install profile allows no transmitter).
///
/// Why: Discovery sends them over SAP; a reader's rate can change the SDP.
pub(crate) fn announce_loop() {
    loop {
        let announcements = if wbs_common::profile::refuse_transmit().is_none() {
            (0..4)
                .map(|output| json!({"id": format!("clocks-{}", IDS[output]), "name": format!("{} {}", host_name(), LABELS[output]), "from": "", "src": "M752C",
                                "sdp": sdp(output), "sap": true, "ravenna": false, "nmos": false}))
                .collect()
        } else {
            Vec::new()
        };
        services::discovery().put_owned(OWNER, announcements);
        std::thread::sleep(Duration::from_secs(10));
    }
}

/// Sends one packet for each frame of each output that has a code. Why: ST 2110-40 sends one packet for each frame.
pub(crate) fn send_loop() {
    let sample_rate = SAMPLE_RATE as u64;
    let mut socket: Option<UdpSocket> = None;
    let mut last: [Option<u64>; 4] = [None; 4];
    let mut sequence = [0u16; 4];
    let synchronization_source: Vec<u32> = (0..4).map(|output| wbs_sdp::fnv(&format!("m752c-{}-{}", IDS[output], wbs_net::host_ip_version_4()))).collect();
    loop {
        std::thread::sleep(Duration::from_millis(2));
        if wbs_common::profile::refuse_transmit().is_some() {
            socket = None;
            continue;
        }
        if socket.is_none() {
            match wbs_anc_wire::out_socket() {
                Ok(opened) => socket = Some(opened),
                Err(socket_error) => {
                    wbs_log::warn("clocks", &format!("ANC socket: {socket_error}"));
                    std::thread::sleep(Duration::from_secs(1));
                    continue;
                }
            }
        }
        let sample = now_sample();
        for output in 0..4 {
            let Some((rate, day)) = at(output, sample) else {
                last[output] = None;
                continue;
            };
            let frame = (day as u128 * rate.numerator as u128 / (sample_rate * rate.denominator) as u128) as u64;
            if last[output] == Some(frame) {
                continue;
            }
            last[output] = Some(frame);
            let word = wbs_generators::ltc::word(&rate, label_at(&rate, day));
            let anc_packet = AncPacket { colour_difference: false, line: 9, horizontal_offset: 0, stream: None, did: st2110_40::ATC_DID, sdid: st2110_40::ATC_SDID, udw: st2110_40::atc_from_word(&word) };
            let timestamp = ((sample as u128 * 90_000 / sample_rate as u128) & 0xFFFF_FFFF) as u32;
            let mut packet = st2110_40::rtp_header(true, PAYLOAD_TYPE, sequence[output], timestamp, synchronization_source[output]).to_vec();
            packet.extend_from_slice(&st2110_40::payload(0, 0, &[anc_packet]));
            sequence[output] = sequence[output].wrapping_add(1);
            let to = if wbs_common::dry_run() { SocketAddrV4::new(Ipv4Addr::LOCALHOST, DEFAULT_PORT) } else { destination(output) };
            if let Some(Err(send_error)) = socket.as_ref().map(|open_socket| open_socket.send_to(&packet, to)) {
                wbs_log::warn("clocks", &format!("ANC send to {to}: {send_error}"));
                socket = None;
                break;
            }
        }
    }
}

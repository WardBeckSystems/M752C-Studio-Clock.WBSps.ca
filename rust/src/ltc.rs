// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The LTC writer: the thread that writes the code of each output into its MXL flow.
//!
//! Why a separate file: the audio thread is one job, apart from the API (lib.rs) and the ANC (anc.rs).

use crate::clock::now_sample;
use crate::{at, FLOWS, LABELS, SAMPLE_RATE};
use std::sync::Arc;
use std::time::Duration;
use wbs_generators::ltc::Ltc;
use wbs_mxl::{engine as mxl_engine, MxlFlow};

/// Opens the four flows and writes them up to now each 5 ms, at most one frame in one step.
///
/// Why: a reader's code may change its rate or jump at any frame. After a stop of more than 1 s, the thread starts
/// again 10 ms before now, so that it does not write old audio.
pub(crate) fn write_loop() {
    let sr = SAMPLE_RATE as u64;
    let e = mxl_engine();
    let flows: Vec<Arc<MxlFlow>> = (0..4)
        .map(|i| {
            let f = Arc::new(MxlFlow::new(&e.shm_base_dir(), &e.domain_id(), FLOWS[i], LABELS[i], SAMPLE_RATE, 1, sr as usize * 2, 256, "generator"));
            f.ensure_open();
            wbs_mxl::register_flow(f.clone());
            f
        })
        .collect();
    wbs_log::info("clocks", "LEITCH CLOCKS sending LTC (wbs-ltc-clock-l, -a, wbs-ltc-reader-1, -2)");
    let mut gens: Vec<Option<Ltc>> = (0..4).map(|_| None).collect();
    let mut cursor = now_sample();
    let mut buf = vec![0.0f64; sr as usize / 10];
    loop {
        std::thread::sleep(Duration::from_millis(5));
        let now = now_sample();
        if now <= cursor {
            continue;
        }
        if now - cursor > sr {
            cursor = now - sr / 100;
        }
        for (i, f) in flows.iter().enumerate() {
            let mut k = cursor;
            while k < now {
                let what = at(i, k);
                let n = match what {
                    Some((rate, _)) => ((sr * rate.den / rate.num).max(1)).min(now - k),
                    None => now - k,
                }
                .min(buf.len() as u64) as usize;
                match what {
                    Some((rate, day)) => {
                        let g = gens[i].get_or_insert_with(|| Ltc::new(rate, SAMPLE_RATE));
                        if g.rate != rate {
                            *g = Ltc::new(rate, SAMPLE_RATE);
                        }
                        g.fill(day, &mut buf[..n]);
                    }
                    None => buf[..n].fill(0.0),
                }
                wbs_mxl::write_planar_at(f, k, &[buf[..n].to_vec()]);
                k += n as u64;
            }
        }
        cursor = now;
    }
}

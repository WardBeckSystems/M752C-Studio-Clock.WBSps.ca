// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The LTC (Linear Timecode) writer: the thread that writes the code of each output into its MXL (Media eXchange Layer)
//! flow.
//!
//! Why a separate file: the audio thread is one job, apart from the API (Application Programming Interface) (lib.rs)
//! and the ANC (ancillary data) (anc.rs).

use crate::clock::now_sample;
use crate::{at, FLOWS, LABELS, SAMPLE_RATE};
use std::sync::Arc;
use std::time::Duration;
use wbs_generators::ltc::Ltc;
use wbs_mxl::{engine as mxl_engine, MxlFlow};

/// Opens the four flows and writes them up to now each 5 milliseconds, at most one frame in one step.
///
/// Why: a reader's code may change its rate or jump at any frame. After a stop of more than 1 second, the thread
/// starts again 10 milliseconds before now, so that it does not write old audio.
pub(crate) fn write_loop() {
    let sample_rate = SAMPLE_RATE as u64;
    let engine = mxl_engine();
    let flows: Vec<Arc<MxlFlow>> = (0..4)
        .map(|output| {
            let flow = Arc::new(MxlFlow::new(&engine.shared_memory_base_folder(), &engine.domain_id(), FLOWS[output], LABELS[output], SAMPLE_RATE, 1, sample_rate as usize * 2, 256, "generator"));
            flow.ensure_open();
            wbs_mxl::register_flow(flow.clone());
            flow
        })
        .collect();
    wbs_log::information("clocks", "LEITCH CLOCKS sending LTC (wbs-ltc-clock-l, -a, wbs-ltc-reader-1, -2)");
    let mut generators: Vec<Option<Ltc>> = (0..4).map(|_| None).collect();
    let mut cursor = now_sample();
    let mut buffer = vec![0.0f64; sample_rate as usize / 10];
    loop {
        std::thread::sleep(Duration::from_millis(5));
        let now = now_sample();
        if now <= cursor {
            continue;
        }
        if now - cursor > sample_rate {
            cursor = now - sample_rate / 100;
        }
        for (output, flow) in flows.iter().enumerate() {
            let mut sample = cursor;
            while sample < now {
                let what = at(output, sample);
                let step = match what {
                    Some((rate, _)) => ((sample_rate * rate.denominator / rate.numerator).max(1)).min(now - sample),
                    None => now - sample,
                }
                .min(buffer.len() as u64) as usize;
                match what {
                    Some((rate, day)) => {
                        let generator = generators[output].get_or_insert_with(|| Ltc::new(rate, SAMPLE_RATE));
                        if generator.rate != rate {
                            *generator = Ltc::new(rate, SAMPLE_RATE);
                        }
                        generator.fill(day, &mut buffer[..step]);
                    }
                    None => buffer[..step].fill(0.0),
                }
                wbs_mxl::write_planar_at(flow, sample, &[buffer[..step].to_vec()]);
                sample += step as u64;
            }
        }
        cursor = now;
    }
}

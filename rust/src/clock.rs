// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! The clocks of the rack: the TAI (International Atomic Time) media clock in samples, and the local time of day.
//!
//! Why a separate file: the clock is one job, used by the threads (ltc.rs, anc.rs) and the readers (read.rs).

use std::sync::atomic::{AtomicI64, Ordering};
use std::time::Duration;
use wbs_mxl::{current_tai_nanoseconds, TAI_OFFSET_SECONDS};

/// The samples in one day. Why: the time of day wraps at midnight.
pub(crate) const DAY: u64 = 86_400 * crate::SAMPLE_RATE as u64;
/// The offset of the local zone, in seconds east of UTC (Coordinated Universal Time). Why: the LTC (Linear Timecode) thread must not call the C library; a thread
/// outside the audio path (`zone_loop`) keeps it here.
pub(crate) static LOCAL: AtomicI64 = AtomicI64::new(0);

/// Reads the offset of the local zone each second. Why: a change to or from summer time must reach the clocks.
pub(crate) fn zone_loop() {
    loop {
        LOCAL.store(local_offset(), Ordering::Relaxed);
        std::thread::sleep(Duration::from_secs(1));
    }
}

/// Reads the offset of the local zone from the C library, in seconds east of UTC (0 on an error). Unix and Windows.
fn local_offset() -> i64 {
    #[cfg(unix)]
    // SAFETY: localtime_r writes only into `tm`
    unsafe {
        let seconds = libc::time(std::ptr::null_mut());
        let mut tm: libc::tm = std::mem::zeroed();
        if libc::localtime_r(&seconds, &mut tm).is_null() {
            return 0;
        }
        #[allow(clippy::unnecessary_cast)]
        return tm.tm_gmtoff as i64;
    }
    #[cfg(windows)]
    // SAFETY: gmtime_s / mktime read `seconds` and write only into `tm`
    unsafe {
        extern "C" {
            fn _mktime64(tm: *mut libc::tm) -> libc::time_t;
        }
        let seconds = libc::time(std::ptr::null_mut());
        let mut tm: libc::tm = std::mem::zeroed();
        if libc::gmtime_s(&mut tm, &seconds) == 0 {
            tm.tm_isdst = -1;
            let back = _mktime64(&mut tm);
            if back != -1 {
                return (seconds - back) as i64;
            }
        }
    }
    #[allow(unreachable_code)]
    0
}

/// Gives the TAI media clock now, in samples. Why: the LTC goes into the MXL (Media eXchange Layer) flows at these sample positions.
pub(crate) fn now_sample() -> u64 {
    (current_tai_nanoseconds() as u128 * crate::SAMPLE_RATE as u128 / 1_000_000_000) as u64
}

/// Gives the local time of day at sample `sample`, in samples since midnight. The TAI clock has no leap seconds: this
/// removes them. Why: the clocks send the local time of day.
pub(crate) fn time_of_day(sample: u64) -> u64 {
    let sample_rate = crate::SAMPLE_RATE as i128;
    (sample as i128 - TAI_OFFSET_SECONDS as i128 * sample_rate + LOCAL.load(Ordering::Relaxed) as i128 * sample_rate).rem_euclid(DAY as i128) as u64
}

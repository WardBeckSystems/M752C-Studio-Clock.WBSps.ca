# Test: LEITCH CLOCKS

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)):

```sh
node tools/module-test.mjs Studio-Clock.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

| Check | What it checks |
|---|---|
| `cargo test -p wbs-clocks` | The four outputs and their devices. The real frame of a drop-frame label. A reader's anchor runs on, stays while the reads agree, moves on a jump. |
| `node Studio-Clock.WBSps.ca/test/check-hands.mjs` | The hands come to rest on the time: power-up, a missed poll of the Tap while patched to timecode (holdover), a minute without frames, the watchdog (jump after jump), a second reset during the first, 12:00 and midnight. |
| The XTM, headless, on TIMING ▸ LEITCH CLOCKS | At least three modules (M752C-L, M752C-D, M752C-A), 60 LED bars, two motor dials, six hands |
| `GET /api/clocks` (only when the Tap answers) | The keys `running`, `outputs` |

## Test by hand

1. Open leitchclocks.com. Make sure that it opens on LEITCH CLOCKS in the LEITCH theme.
2. Watch the analog clock: its hands run back to 12, then slew to the time. Watch the desk clock: its hands wind
   forward together, then settle.
3. Touch the zone on the LED clock. Make sure that the time changes, and that the analog clock catches up again.
4. Open TIMING ▸ LTC ▸ TC-R and pick `M752C-L LED CLOCK` (`wbs-ltc-clock-l`). Make sure that it reads the local time.
5. Open TIMING ▸ LTC and give TC-R receiver 1 a flow with LTC. Make sure that `M752R-1 READER`
   (`wbs-ltc-reader-1`) carries the same code.
6. On a receiver of ST 2110-40, open the SAP session `<HOST> M752C-A ANALOG CLOCK`. Make sure that the ATC is the
   time of day.

Last test by hand: none recorded.

## Test this repository alone

A clone of this repository is enough: the shared crates come from git. On Linux, first install `libasound2-dev libudev-dev pkg-config`.

```sh
cargo test --locked --manifest-path rust/Cargo.toml
```

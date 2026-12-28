# M752C Studio Clock: the LEITCH CLOCKS bucket

<!-- made:blocks -->
## Block diagrams

Solid lines: audio or data. Dotted lines: side chain or control. What each block does: [BLOCKS.md](BLOCKS.md).

### M752C-L LED, Desk and Analog Studio Clocks: LTC and ANC out

```mermaid
flowchart LR
    M752C_L__clock(["MXL CLOCK"])
    M752C_L__local["LOCAL TIME"]
    M752C_L__encode(["LTC ENCODER"])
    M752C_L__ltc(["CLOCK LTC FLOWS"])
    M752C_L__atc["ATC PACKET"]
    M752C_L__anc(["ST 2110-40 SEND"])
    M752C_L__clock --> M752C_L__local
    M752C_L__local --> M752C_L__encode
    M752C_L__encode --> M752C_L__ltc
    M752C_L__local --> M752C_L__atc
    M752C_L__atc --> M752C_L__anc
```

### M752R CLOCKS Timecode Readers, sent again

```mermaid
flowchart LR
    M752R_CLOCKS__input(["READER REPLY"])
    M752R_CLOCKS__anchor["ANCHOR"]
    M752R_CLOCKS__encode(["LTC ENCODER"])
    M752R_CLOCKS__ltc(["READER LTC FLOWS"])
    M752R_CLOCKS__atc["ATC PACKET"]
    M752R_CLOCKS__anc(["ST 2110-40 SEND"])
    M752R_CLOCKS__input --> M752R_CLOCKS__anchor
    M752R_CLOCKS__anchor --> M752R_CLOCKS__encode
    M752R_CLOCKS__encode --> M752R_CLOCKS__ltc
    M752R_CLOCKS__anchor --> M752R_CLOCKS__atc
    M752R_CLOCKS__atc --> M752R_CLOCKS__anc
```

### M752C FACES Clock faces: M752C-L, -D, -A, -B, -U, -UB, -V, -W

```mermaid
flowchart LR
    M752C_FACES__computer(["COMPUTER TIME"])
    M752C_FACES__patch(["LTC PATCH"])
    M752C_FACES__master[["CLK-1 OFFSET"]]
    M752C_FACES__select{{"CLOCK SOURCE"}}
    M752C_FACES__motor["HAND MOTORS"]
    M752C_FACES__digits(["DIGITS AND RINGS"])
    M752C_FACES__hands(["HANDS"])
    M752C_FACES__computer --> M752C_FACES__select
    M752C_FACES__patch --> M752C_FACES__select
    M752C_FACES__master -.-> M752C_FACES__select
    M752C_FACES__select --> M752C_FACES__digits
    M752C_FACES__select --> M752C_FACES__motor
    M752C_FACES__motor --> M752C_FACES__hands
    M752C_K__offset -.-> M752C_FACES__master
    M752C_K__offset["M752C-K · SLAVE OFFSET"]:::outside
    classDef outside stroke-dasharray: 4 4
```

### M752C-H Vertical Digital Time Display

```mermaid
flowchart LR
    M752C_H__source(["TIMECODE IN"])
    M752C_H__switches[["BACK SWITCHES"]]
    M752C_H__offset["OFFSET AND FORMAT"]
    M752C_H__display(["HH MM SS"])
    M752C_H__source --> M752C_H__offset
    M752C_H__offset --> M752C_H__display
    M752C_H__switches -.-> M752C_H__offset
```

### M752C-S Clock System Driver

```mermaid
flowchart LR
    M752C_S__source(["CLOCK SOURCE"])
    M752C_S__patched>"PATCH DETECT"]
    M752C_S__display(["DIGITS AND LAMPS"])
    M752C_S__source --> M752C_S__display
    M752C_S__patched -.-> M752C_S__display
```

### M752G-A Sync Pulse Generator: M752G-A, -B, -C

```mermaid
flowchart LR
    M752G_A__patched>"PATCH DETECT"]
    M752G_A__lamps(["SPG LAMPS"])
    M752G_A__patched -.-> M752G_A__lamps
```

### M752C-K Master Clock CLK-1

```mermaid
flowchart LR
    M752C_K__computer(["COMPUTER TIME"])
    M752C_K__keys[["HOLD 2X PHASE"]]
    M752C_K__counter["MASTER COUNTER"]
    M752C_K__offset(["SLAVE OFFSET"])
    M752C_K__computer --> M752C_K__counter
    M752C_K__keys -.-> M752C_K__counter
    M752C_K__counter --> M752C_K__offset
```

### M752C-T One-Hour Up/Down Timer

```mermaid
flowchart LR
    M752C_T__keys[["TIMER KEYS"]]
    M752C_T__counter["SECONDS COUNTED"]
    M752C_T__dial(["FAT HANDS"])
    M752C_T__keys -.-> M752C_T__counter
    M752C_T__counter --> M752C_T__dial
```

### M752C-P Parliamentary Prototype and Metric Day Math

```mermaid
flowchart LR
    M752C_P__keys[["PROTOTYPE KEYS"]]
    M752C_P__timer["COUNTDOWN"]
    M752C_P__metric["METRIC TIME OF DAY"]
    M752C_P__hands(["FOUR HANDS"])
    M752C_P__math(["DAY MATH"])
    M752C_P__keys -.-> M752C_P__timer
    M752C_P__keys -.-> M752C_P__metric
    M752C_P__timer --> M752C_P__hands
    M752C_P__metric --> M752C_P__hands
    M752C_P__metric --> M752C_P__math
```

<!-- /made:blocks -->

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **M752C-L LED Studio Clock** | THE TIME OF DAY ON RED LEDS, SENT AS LTC AND ANC | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-D Desk Clock** | A LITTLE CLOCK IN AN OPEN MODULE | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-A Analog Studio Clock** | THE TIME OF DAY ON HANDS, SENT AS LTC AND ANC | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-B Desk-top Digital Clock** | THE LED CLOCK'S TIME IN A BEIGE DESK-TOP BOX | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-S Clock System Driver** | DRIVES THE CLOCKS: EXTERNAL REFERENCE, CORRECTION MODE | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752G-A SPG Phase & Input Status** | SYNC PULSE GENERATOR: PHASE, INPUT AND LOCK LAMPS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752G-B SPG Levels & Color Black** | SYNC PULSE GENERATOR: LEVELS AND COLOR BLACK | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752G-C Sync Pulse Generator** | SYNC PULSE GENERATOR NAMEPLATE | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-U 12-inch Digital Clock** | A RING OF LEDS TO THE SECOND AROUND RED DIGITS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-W 14-inch Wall Clock** | WALL CLOCK, 1-12 BLACK, 13-24 RED, CHUNKY HANDS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-T One-Hour Up/Down Timer** | COUNTS UP TO THE HOUR OR DOWN TO ZERO ON FAT HANDS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [web](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/web) |
| **M752C-P Parliamentary Prototype** | A METRIC DAY-HOUR COUNTDOWN ON FOUR COUNTER-CLOCKWISE HANDS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [web](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/web) |
| **M752C-K Master Clock CLK-1** | STEPS EVERY CLOCK ONCE A SECOND; HOLD, 2X AND 5X SET THEM | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [web](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/web) |
| **M752C-M Metric Day Math** | THE METRIC DAY WORKED OUT LIVE, AND ITS CONVERSION FACTORS | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [web](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/web) |
| **M752C-UB 12-inch Digital Clock, black front** | A RING OF LEDS TO THE SECOND, BLACK FRONT | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-V Digital Time Display** | BIG RED H:MM:SS ON A 1 RU BLUE PANEL | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
| **M752C-H Vertical Digital Time Display** | RECEIVER 1'S TIMECODE, HH / MM / SS STACKED, SWITCHES ON ITS BACK | [#clocks](https://xtm.wbsps.ca/#clocks) | new; from [M752](https://github.com/WardBeckSystems/MODULES.COMMUNICATION.M752-Strobe-Generator) | [wbs-clocks](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src) |
<!-- /made:top -->

The XTM (Ward-Beck XTM console) view **LEITCH CLOCKS** (footer key CLOCKS), and the first view on
[leitchclocks.com](https://leitchclocks.com). The modules go into buckets of ten widths.

| Module | Width | What it is | LEITCH face |
|---|---|---|---|
| M752C-L | 3 | LED (light-emitting diode) studio clock: 60 red bars round seven-segment HH:MM:SS | 5300CD |
| M752C-D | 2 | Desk clock in an open module, one geared motor | ADC-5112 |
| M752C-A | 3 | Analog studio clock: 1-12 black, 13-24 red, pointed hands, three motors | DAC-5000 |
| UDT-5701 | 2 | Up/down timer (the face comes from Timer.WBSps.ca) | (Timer) |
| M752C-B | 6 | Desk-top digital clock, a beige box tilted in an open module | CSD-5300N |
| M752C-S | 4 | Clock system driver panel: time, EXTERNAL REFERENCE, CORRECTION MODE | CSD-5300 |
| M752G-A/B/C | 1 each | Sync pulse generator front in three modules, live lock lamps | SPG-120N |
| M752C-U / UB | 3 each | 12-inch digital clock, LED ring to the second; white front and black front | UDC-5212 |
| M752C-V | 6 | Digital time display, blue panel, 12-hour with AM/PM | DTD-5200 |
| M752C-H | 1 | Time display stood on end: receiver 1 timecode. Touch it to see the DIP (dual in-line package) switches | DTD-5200V |
| M752C-W, W2 … W7 | 3 each | 14-inch wall clocks, chunky hands, 13-24 red, LTC (Linear Timecode) terminals on the back | ADC-5110 |
| M752C-T | 3 | One-hour up/down timer, black 0-55 up, red 60-5 down; touch the dial to set it | APK-4483 |
| M752C-P | 3 | Ward-Beck parliamentary prototype: metric day-hour countdown, four counter-clockwise hands | (Ward-Beck) |
| M752C-M | 2 | The maths of the metric day, live | (Ward-Beck) |
| M752C-K | 2 | McCurdy master clock CLK-1: HOLD, 2X, 5X, Ø, OFF | CLK-1 |

The M752R timecode reader faces (`web/reader.ts`) are not in the bucket now. The Audio Tap still sends the two
reader outputs.

The LEITCH face numbers are an homage to the Leitch CSD-5300 Master Clock System Driver family. They show only in
the LEITCHclocks.com theme. The WBS numbers stay underneath.

## How to use

<!-- made:use -->
Open the XTM at [#clocks](https://xtm.wbsps.ca/#clocks). The [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap) must run on the same computer.

**M752C-L LED Studio Clock**

1. PUSH the zone name to step it.
2. PUSH LTC IN for a running timecode.
3. WATCH the ring fill to the second.

**M752C-D Desk Clock**

1. PUSH the MOTOR line: 1 or 3 motors.
2. HOLD and drag the case to turn it.
3. PUSH LTC IN for a running timecode.
4. WATCH the hands wind to the time.

**M752C-A Analog Studio Clock**

1. PUSH the red zone name to step it.
2. PUSH the dial: second hand steps or sweeps.
3. PUSH the MOTOR line: 1 or 3 motors.
4. PUSH LTC IN for a running timecode.
5. WATCH the hands catch up to the time.

**M752C-B Desk-top Digital Clock**

1. HOLD and drag the box to turn it.
2. PUSH LTC IN for a running timecode.
3. WATCH the time and its zone.

**M752C-S Clock System Driver**

1. PUSH LTC IN on a clock for timecode.
2. WATCH EXTERNAL REFERENCE light while it is patched.
3. PUSH the zone name on the M752C-A.
4. WATCH CORRECTION MODE light while hands catch up.

**M752G-A SPG Phase & Input Status**

1. WATCH INT REF light: nothing is patched.
2. PUSH LTC IN on the M752C-L for timecode.
3. WATCH LCKD and PRES light: locked.

**M752G-B SPG Levels & Color Black**

1. PUSH LTC IN on the M752C-L.
2. WATCH LCKD light on the M752G-A.
3. WATCH the trims here: they are for show.

**M752G-C Sync Pulse Generator**

1. WATCH the name: SYNC PULSE GENERATOR.
2. PUSH LTC IN on the M752C-L.
3. WATCH LCKD light on the M752G-A.

**M752C-U 12-inch Digital Clock and M752C-UB 12-inch Digital Clock, black front**

1. PUSH the zone name on the M752C-L.
2. PUSH LTC IN for a running timecode.
3. WATCH the ring fill to the second.

**M752C-W 14-inch Wall Clock**

1. PUSH LTC IN for a running timecode.
2. PUSH the case to see its back.
3. PUSH the case again for the front.
4. WATCH the hands step each second.

**M752C-T One-Hour Up/Down Timer**

1. PICK UP or DOWN.
2. PUSH the dial to set the minutes.
3. PUSH START, then STOP to hold it.
4. WATCH the red light blink at the end.

**M752C-P Parliamentary Prototype**

1. PUSH 10 MH to step the length.
2. PUSH START or PAUSE.
3. PUSH SYNC for the metric hours left today.
4. WATCH the hands: blue hour, orange minute.
5. WATCH red seconds, green the 20 s pace.

**M752C-K Master Clock CLK-1**

1. PUSH HOLD when the clocks run ahead.
2. HOLD 2X when they run behind.
3. WATCH the second hand step each second.

**M752C-M Metric Day Math**

1. WATCH COMPUTER: this computer's time of day.
2. WATCH SECONDS OF THE DAY count up.
3. WATCH METRIC TIME: those seconds ÷ 8 640.
4. WATCH the factors: 1 MH is 2.4 H.

**M752C-V Digital Time Display**

1. PUSH the digits to step a display's zone.
2. PUSH the tape to write its name.
3. PUSH LTC IN for a running timecode.
4. WATCH five times, one in each zone.

**M752C-H Vertical Digital Time Display**

1. PUSH LTC IN for a running timecode.
2. PUSH the display to turn it round.
3. PUSH a switch on the back: set it.
4. PUSH the back to turn it again.
5. WATCH the time stacked in three pairs.
<!-- /made:use -->

## Ins and outs

<!-- made:io -->
| Module |  | Flow | Channels | Rate |
|---|---|---|---|---|
| M752C-H | in | `wbs-ltc-<n>-utc` | – | – |

Control by a protocol: each line of [Parameters](#parameters) has the same path in NMOS IS-12, NMOS IS-07 (a tally), Ember+ and SMPTE ST 2138. By RPC, `ltc/24/utc/active` is `GetLtc24UtcActive` and `SetLtc24UtcActive`; by OSC, the address `/ltc/24/utc/active`.
<!-- /made:io -->

## API

<!-- made:api -->
The Tap answers on `http://localhost:8467`. The answers below are from a Tap with no settings, cut where "…" stands. Send a body with `curl -s localhost:8467/<route> -d '<body>'`. The plugin `ltc` of the Tap answers here; its code is not in this repo.

**`GET /api/ltc`**

```json
{
  "running": true,
  "ntp": { "synchronized": false, "pps": false },
  "local_offset_s": 0,
  "offsets": [{ "s": -43200, "label": "-12:00" }, "… 37 more"],
  "error": "clock stepped 22502 ms",
  "rates": [
    { "key": "24", "model": "TC24", "fps": 24, "name": "24", "drop": false, "…": "2 more keys" },
    "… 6 more"
  ],
  "reader": {
    "source": "wbs-ltc-100-utc",
    "channel": 0,
    "label": "LTC 100 UTC",
    "channels": 1,
    "locked": true,
    "tc": "15:21:15:78",
    "rate": "100",
    "drop": false,
    "…": "11 more keys"
  },
  "reader2": {
    "source": "wbs-ltc-100-utc",
    "channel": 0,
    "label": "LTC 100 UTC",
    "channels": 1,
    "locked": true,
    "tc": "15:21:15:78",
    "rate": "100",
    "drop": false,
    "…": "11 more keys"
  },
  "compare": {
    "locked": true,
    "a": true,
    "b": true,
    "offset_s": -0.002753,
    "offset_frames": -0.28,
    "fps": 100
  },
  "skotel": {
    "flow_id": "wbs-ltc-skotel",
    "label": "M752G SKOTEL",
    "active": false,
    "run": false,
    "mode": "line",
    "show": "time",
    "user": "00000000",
    "tc": "00:00:00:00"
  }
}
```

**`POST /api/ltc`**. The answer is the new state, as `GET` gives it.

```jsonc
{"key":"24","ref":"utc","active":false}
{"key":"24","ref":"computer","active":false}
```
<!-- /made:api -->

## Parameters

<!-- made:params -->
| Path | Label | Kind | Range | Unit | Step |  |
|---|---|---|---|---|---|---|
| `ltc/<n>/utc/active`, n = 24, 25, 30, 60, 100 | LTC 24 UTC · START | bool | true, false | – | – | get, set |
| `ltc/<n>/computer/active`, n = 24, 25, 30, 60, 100 | LTC 24 COMPUTER · START | bool | true, false | – | – | get, set |
| `ltc/<n>/offset/active`, n = 24, 25, 30, 60, 100 | LTC 24 OFFSET · START | bool | true, false | – | – | get, set |
| `ltc/29df/utc/active` | LTC 29.97 DF UTC · START | bool | true, false | – | – | get, set |
| `ltc/29df/computer/active` | LTC 29.97 DF COMPUTER · START | bool | true, false | – | – | get, set |
| `ltc/29df/offset/active` | LTC 29.97 DF OFFSET · START | bool | true, false | – | – | get, set |
| `ltc/59df/utc/active` | LTC 59.94 DF UTC · START | bool | true, false | – | – | get, set |
| `ltc/59df/computer/active` | LTC 59.94 DF COMPUTER · START | bool | true, false | – | – | get, set |
| `ltc/59df/offset/active` | LTC 59.94 DF OFFSET · START | bool | true, false | – | – | get, set |
| `ltc/<n>/tai/active`, n = 100 | LTC 100 TAI · START | bool | true, false | – | – | get, set |

All of them, with their values now: `GET /api/params`.
<!-- /made:params -->

## Hooks and handles

<!-- made:hooks -->
### DSP and engine

Crate [`wbs-clocks`](https://github.com/WardBeckSystems/M752C-Studio-Clock.WBSps.ca/tree/main/rust/src)

| Public item | What it does |
|---|---|
| `fn plug()` | Registers the plugin and the signal path with the host. |
| `const SAMPLE_RATE: u32 = 48_000` | The sample rate of the LTC flows, in hertz. |
| `const IDS: [&str; 4] = ["l", "a", "r1", "r2"]` | The four outputs. |
| `const FLOWS: [&str; 4] = ["wbs-ltc-clock-l", "wbs-ltc-clock-a", "wbs-ltc-reader …` | The MXL flow ids. |
| `const LABELS: [&str; 4] = ["M752C-L LED CLOCK", "M752C-A ANALOG CLOCK" …` | The labels of the flows and of the ANC streams. |
| `const CLOCK_RATE: Rate = RATES[3]` | The rate of the clocks: 30 frames per second. |
| `fn status() -> Value` | Gives the reply of GET /api/clocks. |
| `fn start()` | Starts the threads: the local zone, the readers' poll, the LTC writer and the ANC sender. |
| `fn devices() -> Vec<wbs_plugin::Device>` | Gives the four outputs as the plugin's devices. |

### Face

<details>
<summary>101 exports</summary>

| Export | File | What it is |
|---|---|---|
| `const ANALOG_ID` | [web/analog.ts](web/analog.ts) | The id of this face (its zone is kept under it). |
| `analogHtml()` | [web/analog.ts](web/analog.ts) | Gives the HTML (HyperText Markup Language) of the M752C-A module. |
| `apk4483Html()` | [web/apk4483.ts](web/apk4483.ts) | Gives the HTML (HyperText Markup Language) of the M752C-T module. |
| `apk4483Touch(target, touchEvent?)` | [web/apk4483.ts](web/apk4483.ts) | A touch on the timer's keys or dial. |
| `paintApk4483(root, now)` | [web/apk4483.ts](web/apk4483.ts) | Draws the hands, the LED and the keys of the timer in `root`. |
| `boxHtml()` | [web/box.ts](web/box.ts) | Gives the HTML (HyperText Markup Language) of the M752C-B module. |
| `wireBox(element)` | [web/box.ts](web/box.ts) | Grab the box and turn it in 3D: across turns it about its upright, up and down tips it, 0.4° a pixel, all the way round both ways; a double-click sets it back … |
| `paintBox(root, now)` | [web/box.ts](web/box.ts) | Draws the digits of every box in `root`, in the LED clock's zone. |
| `masterOffsetMilliseconds(now)` | [web/clk1.ts](web/clk1.ts) | How far the clocks the master drives are from the time of day, in milliseconds (− behind, + ahead), at `now`. |
| `clk1Html()` | [web/clk1.ts](web/clk1.ts) | Gives the HTML (HyperText Markup Language) of the M752C-K module. |
| `clk1Touch(target)` | [web/clk1.ts](web/clk1.ts) | A push or a release on the apron. |
| `paintClk1(root, now)` | [web/clk1.ts](web/clk1.ts) | Draws the hands, the lamps and the switch of the master clock in `root`. |
| `const CLOCK_LIST` | [web/clock-list.ts](web/clock-list.ts) | In the order of the buckets. |
| `const clockListing` | [web/clock-list.ts](web/clock-list.ts) | The drop-up's listing (pick-list.ts): the columns and a key a clock. |
| `clockAt(path, query)` | [web/clock-list.ts](web/clock-list.ts) | Gives the clock at the end of `path` (/DTD-5200, /m752c-v/), or `?clock=`; undefined: none. |
| `takePick()` | [web/clock-list.ts](web/clock-list.ts) | Gives the clock picked and not yet shown, once. |
| `deskHtml()` | [web/desk.ts](web/desk.ts) | Gives the HTML (HyperText Markup Language) of the M752C-D module. |
| `driftDesk(root, now)` | [web/desk.ts](web/desk.ts) | Turns every desk case in `root` for time `now` (milliseconds): its face turns slowly to look at the mouse, at most 20° each way; about a second to get most of the way. |
| `wireDesk(element)` | [web/desk.ts](web/desk.ts) | Grab the case to turn it by hand (0.4° a pixel; let go, it eases back to the mouse); the wheel or a pinch of two fingers zooms (1 to 8 times); two fingers … |
| `driverHtml()` | [web/driver.ts](web/driver.ts) | Gives the HTML (HyperText Markup Language) of the M752C-S module. |
| `paintDriver(root, now)` | [web/driver.ts](web/driver.ts) | Draws the digits and the two lamps of every panel in `root`. |
| `const DTD_ROWS` | [web/dtd.ts](web/dtd.ts) | The five panels: their face ids and the city each starts in (major cities round the world; the wall clocks have the others). |
| `const dtdTapes` | [web/dtd.ts](web/dtd.ts) | The masking tapes of the panels, by face id. |
| `dtdHtml()` | [web/dtd.ts](web/dtd.ts) | Gives the HTML of the M752C-V module: the five panels. |
| `paintDtd(root, now)` | [web/dtd.ts](web/dtd.ts) | Draws the digits and AM / PM of every display in `root`. |
| `dtd5200VerticalHtml()` | [web/dtd5200v.ts](web/dtd5200v.ts) | Gives the HTML (HyperText Markup Language) of the M752C-H module. |
| `dtd5200VerticalTouch(target)` | [web/dtd5200v.ts](web/dtd5200v.ts) | Turns the display round, or moves a switch of its back. |
| `paintDtd5200Vertical(root, now)` | [web/dtd5200v.ts](web/dtd5200v.ts) | Draws the digits (or the BCD of the back) of every M752C-H in `root`. |
| `dialHtml(dial)` | [web/hands.ts](web/hands.ts) | Gives the dial (ticks and numbers) of radius `d.face`, centre 0,0: the off-white face lit from its rim (the cold light behind the dial, a faint blue), the … |
| `handsHtml(dial)` | [web/hands.ts](web/hands.ts) | Gives the three hands, pointing up (paintHands turns them): black hour and minute, the red second with its counterweight, a red cap on the black centre. |
| `handHtml(dial, hand)` | [web/hands.ts](web/hands.ts) | One hand of dial `d`: the hour (h), minute (m) or second (s) hand. |
| `pinHtml(dial)` | [web/hands.ts](web/hands.ts) | The pin the hands turn on and its red cap. |
| `motorOf(face, fallback)` | [web/hands.ts](web/hands.ts) | Gives the motor of dial `face`: the kept pick, else `dflt`. |
| `toggleMotor(svg)` | [web/hands.ts](web/hands.ts) | Switches dial `face` between 1 and 3 motors, keeps it, and makes it catch up again. |
| `wind(svg)` | [web/hands.ts](web/hands.ts) | Winds the hands again: the motors catch up from where the hands stand, as at power-up. |
| `motorNow(svg)` | [web/hands.ts](web/hands.ts) | The motor that dial `svg` has now (its kept pick, else its default). |
| `smooth(id)` | [web/hands.ts](web/hands.ts) | True when the hands of face `id` sweep; false (the default) when the second hand steps. |
| `toggleSmooth(id)` | [web/hands.ts](web/hands.ts) | Steps face `id` between STEP and SMOOTH and keeps it. |
| `paintHands(root, zoneOfFace, wallNow)` | [web/hands.ts](web/hands.ts) | Turns the hands of every dial in `root` (the faces carry data-stc-dial with their zone's face id). |
| `class ClocksView` | [web/index.ts](web/index.ts) | – |
| `const LED_ID` | [web/led.ts](web/led.ts) | The id of this face (its zone is kept under it). |
| `const SEGMENTS_OF_DIGIT` | [web/led.ts](web/led.ts) | The segments lit for each digit (a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle). |
| `digit(left, digitIndex)` | [web/led.ts](web/led.ts) | Gives the seven segments of one digit at x (13 wide, 26 tall from y −13). |
| `ledHtml()` | [web/led.ts](web/led.ts) | Gives the HTML (HyperText Markup Language) of the M752C-L module. |
| `paintLed(root, now)` | [web/led.ts](web/led.ts) | Draws the ring and the digits of every LED face in `root`. |
| `hash(text, number)` | [web/mishaps.ts](web/mishaps.ts) | A small hash of a string and a number (FNV-1a (Fowler–Noll–Vo) style), 0 … 2³²−1. |
| `noise(key, milliseconds, every)` | [web/mishaps.ts](web/mishaps.ts) | A noise value −1 … 1 for `key` at time `milliseconds`, held for `every` milliseconds. |
| `ring(millisecondsAfter)` | [web/mishaps.ts](web/mishaps.ts) | The ring of a stepped hand `millisecondsAfter` milliseconds after its step (degrees): a damped overshoot, 1.4° at most, gone in 0.3 s. |
| `const FAIL_SECONDS` | [web/mishaps.ts](web/mishaps.ts) | How long a fault fails (s), blinks red (s) and takes to get back (s). |
| `start(id, kind, now)` | [web/mishaps.ts](web/mishaps.ts) | Makes fault `kind` on clock `id` now. |
| `hit(id, now)` | [web/mishaps.ts](web/mishaps.ts) | A hit on clock `id`'s top screw: the next fault in turn (one already running is left alone). |
| `windPress(id, now)` | [web/mishaps.ts](web/mishaps.ts) | Counts a WIND press on clock `id`: true when it jams the motors (or they are jammed: a press then does nothing). |
| `faultOf(id, now, own)` | [web/mishaps.ts](web/mishaps.ts) | The fault of clock `id` at `now`, or null: one that was made, else (`own`: the wall clocks) its own dead arm. |
| `phaseOf(fault, now)` | [web/mishaps.ts](web/mishaps.ts) | The phase of fault `fault` at `now`, and the seconds into it. |
| `statusOf(fault, now)` | [web/mishaps.ts](web/mishaps.ts) | The status line of a clock in fault `fault`. |
| `paintBlink(module, fault, now)` | [web/mishaps.ts](web/mishaps.ts) | True while clock `module` should blink red. |
| `faultArm(key, fault, hand, now, live, stuck, length, tail, rim)` | [web/mishaps.ts](web/mishaps.ts) | Where hand `hand` of a clock in fault `fault` stands at `now`. |
| `parliamentHtml(fixedDirection?)` | [web/parliament.ts](web/parliament.ts) | Gives the HTML (HyperText Markup Language) of the M752C-P module. |
| `parliamentTouch(target)` | [web/parliament.ts](web/parliament.ts) | A touch on the prototype's keys. |
| `paintParliament(root, now)` | [web/parliament.ts](web/parliament.ts) | Draws the four hands, the LED, the readout and the keys of the prototype in `root`. |
| `parliamentMathHtml()` | [web/parliament.ts](web/parliament.ts) | M752C-M, METRIC DAY MATH: the side module of the prototype. |
| `readerHtml(receiver)` | [web/reader.ts](web/reader.ts) | Gives the HTML (HyperText Markup Language) of the reader of receiver `receiver` (0 or 1). |
| `paintReaders(root)` | [web/reader.ts](web/reader.ts) | Draws what the Tap read, for both readers in `root`. |
| `runReaders(root)` | [web/reader.ts](web/reader.ts) | Draws the timecode each frame from the anchors. |
| `const MASTER_CLOCK_SOURCE` | [web/rear.ts](web/rear.ts) | The input assignment id for the McCurdy CLK-1 impulse master clock. |
| `const GLOW_STEPS` | [web/rear.ts](web/rear.ts) | The glow's steps (the GLOW trimmer): off … full. |
| `leadsOf(id)` | [web/rear.ts](web/rear.ts) | Gives the leads of clock `id`. |
| `sources()` | [web/rear.ts](web/rear.ts) | Gives the LTC generators that run now. |
| `sourceOf(id, now)` | [web/rear.ts](web/rear.ts) | Gives the source clock `id` runs on, when its leads are in and the generator runs. |
| `glowOf(id)` | [web/rear.ts](web/rear.ts) | Gives the glow of clock `id`: its colour (the timecode on its lead) and its strength, 0 … 1 (GLOW). |
| `offsetName(source)` | [web/rear.ts](web/rear.ts) | Gives the offset of a source from UTC as text: "UTC+05:30". |
| `tapeOf(id, zone)` | [web/rear.ts](web/rear.ts) | Gives the lines of the masking tape of clock `id`: the SDP of its timecode, or what it runs on. |
| `cityTape(zone)` | [web/rear.ts](web/rear.ts) | Gives the city of clock `id`'s zone, for the big tape at the bottom of its case; the top tape keeps what it runs on. |
| `tape(across, down, width, lines, degrees, size)` | [web/rear.ts](web/rear.ts) | Draws a strip of masking tape with lines of marker writing on it, centred at (across, down), turned `degrees`. |
| `ltcDayMilliseconds(id, now)` | [web/rear.ts](web/rear.ts) | Gives the milliseconds after midnight of the LTC that clock `id` is patched to, or null: no lead, no ground, or the generator stopped. |
| `isMasterClockPatched(id)` | [web/rear.ts](web/rear.ts) | True when clock `id` is explicitly patched to the McCurdy CLK-1 impulse master clock. |
| `clockWall(id, zone, now)` | [web/rear.ts](web/rear.ts) | LTC IN of every clock: a clock runs on this computer's clock, which costs nothing, until it is patched to the CLK-1 master or a running timecode. |
| `patchCurrent(id)` | [web/rear.ts](web/rear.ts) | Gives the current input assignment id of clock `id`: '', 'clk1', or an active LTC generator flow id. |
| `patchSet(id, sourceId)` | [web/rear.ts](web/rear.ts) | Assigns clock `id` to `sourceId` ('' = COMPUTER, 'clk1' = CLK-1 MASTER, or an LTC generator flow id). |
| `patchNext(id)` | [web/rear.ts](web/rear.ts) | Patches clock `id` to the next input source (COMPUTER → CLK-1 MASTER → running LTC generators). |
| `const patchName` | [web/rear.ts](web/rear.ts) | What clock `id` runs on, for its LTC IN key and bottom-screw assignment: CLK-1 MASTER, timecode name, or COMPUTER. |
| `const shiftMilliseconds` | [web/rear.ts](web/rear.ts) | Gives the manual shift of clock `id` in milliseconds (`CW` / `CCW`), for its internal time. |
| `const sweeps` | [web/rear.ts](web/rear.ts) | Tells if clock `id` sweeps its second hand (DIP 5). |
| `const warm` | [web/rear.ts](web/rear.ts) | Says whether clock `id` glows warm (DIP 6). |
| `const isTurned` | [web/rear.ts](web/rear.ts) | Tells if face `id` shows its back. |
| `rearTouch(target)` | [web/rear.ts](web/rear.ts) | Does a touch on a clock that has a back: the case turns it, the terminals take or give their leads. |
| `rearHtml(id, zone)` | [web/rear.ts](web/rear.ts) | Gives the SVG (Scalable Vector Graphics) of the back of clock `id` (`zone`: the zone it runs in on its own, for its tape). |
| `spgHtml()` | [web/spg.ts](web/spg.ts) | Gives the HTML (HyperText Markup Language) of the three M752G modules (SPG (Sync Pulse Generator)). |
| `paintSpg(root)` | [web/spg.ts](web/spg.ts) | Lights the lamps from the readers of `root`: locked → `PRES CLR SCH LCKD`, else `INT REF`. |
| `udcHtml(front)` | [web/udc.ts](web/udc.ts) | Gives the HTML (HyperText Markup Language) of an M752C-U module, white or black front. |
| `paintUdc(root, now)` | [web/udc.ts](web/udc.ts) | Draws the ring, the digits and AM / PM of every clock in `root`. |
| `const wallId` | [web/wall14.ts](web/wall14.ts) | The id of wall clock `clockNumber` (1 … ). |
| `wall14Html(clockNumber)` | [web/wall14.ts](web/wall14.ts) | Gives the HTML (HyperText Markup Language) of M752C-W number `clockNumber`. |
| `paintWall14(root, now)` | [web/wall14.ts](web/wall14.ts) | Turns the hands of every wall clock in `root`, and sets its glow. |
| `const ZONES` | [web/zone.ts](web/zone.ts) | The zones a face steps through: this computer's own first, then UTC and the broadcast centres. |
| `const cityOf` | [web/zone.ts](web/zone.ts) | Gives the city a zone is named for, as written on a tape: NEW YORK, HONG KONG; LOCAL, UTC (Coordinated Universal Time). |
| `zoneOf(id, fallback)` | [web/zone.ts](web/zone.ts) | Gives the zone of face `id` (`fallback`, local unless said, until one is picked). |
| `nextZone(id, fallback)` | [web/zone.ts](web/zone.ts) | Steps face `id` to the next zone and keeps it. |
| `wall(zone, now)` | [web/zone.ts](web/zone.ts) | Gives the wall clock of zone `zone` now. |

</details>

`data-*` handles (the code looks for them): `data-apk-dial`, `data-apk-dir`, `data-apk-hand`, `data-apk-key`, `data-clk-dial`, `data-clk-hand`, `data-clk-key`, `data-clk-slaves`, `data-details`, `data-dtd`, `data-dtd-ap`, `data-dtd-dig`, `data-dtdv`, `data-dtdv-bcd`, `data-dtdv-dig`, `data-dtdv-dip`, `data-homage`, `data-len`, `data-look`, `data-ltc-rx`, `data-math`, `data-mtape`, `data-parl-brand`, `data-parl-direction`, `data-parl-hand`, `data-parl-key`, `data-parl-led`, `data-parl-read`, `data-parl-sub`, `data-rack-units`, `data-rim`, `data-seg`, `data-signature`, `data-spg`, `data-stc`, `data-stc-assign`, `data-stc-bar`, `data-stc-btn`, `data-stc-dial`, `data-stc-dig`, `data-stc-dip`, `data-stc-face`, `data-stc-flip`, `data-stc-glow`, `data-stc-hand`, `data-stc-hand-scope`, `data-stc-lock`, `data-stc-motor`, `data-stc-motor-default`, `data-stc-patch`, `data-stc-post`, `data-stc-rate`, `data-stc-sd`, `data-stc-status`, `data-stc-sync`, `data-stc-tc`, `data-stc-wind`, `data-stc-zone`, `data-stc-zone-default`, `data-tail`, `data-udc-ap`, `data-udc-dig`, `data-udc-led`, `data-w14`.

`data-*` marks (the face writes them; the XTM's shell or CSS reads them): `data-parl-dial`, `data-stc-edge`, `data-stc-glass`, `data-stc-rx`.
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
The crate `wbs-clocks` is a member of the workspace of the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap), where this repo is `modules/Studio-Clock.WBSps.ca`. It builds there, not alone. Another crate of the workspace uses it with:

```toml
[dependencies]
wbs-clocks = { path = "../../Studio-Clock.WBSps.ca/rust" }
```

Build and test:

```sh
git clone --recurse-submodules https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap && cd Ward-Beck-Audio-Tap
cargo test -p wbs-clocks

# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

## Reuse it

<!-- made:reuse -->
- **As a Tap plugin**: `wbs-clocks` plugs into the Audio Tap. Put it in the dependencies of `host/`; the host finds its `plug()`. Leave it out, and the Tap runs without it.
- **Its engine** is the plugin `ltc` of the [Ward-Beck Audio Tap](https://github.com/WardBeckSystems/Ward-Beck-Audio-Tap): use it through the routes above.
- **As a face**: the XTM mounts this repo as `Studio-Clock.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/app.ts`):

  ```ts
  mountLazy(document.getElementById('clocksStage'), () => import('../Studio-Clock.WBSps.ca/web'), (loaded, element) => new loaded.ClocksView(element).build());
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md). From the XTM's folder:

```sh
node tools/module-test.mjs Studio-Clock.WBSps.ca
```
<!-- /made:test -->

## What the Audio Tap sends

The Tap has four outputs: two clocks and two readers. Each output sends its time two ways:

- LTC audio (SMPTE (Society of Motion Picture and Television Engineers) ST 12-1) on a mono 48 kHz MXL (Media
  eXchange Layer) flow.
- ATC (Ancillary Time Code) timecode (DID (Data Identifier) 0x60 / SDID (Secondary Data Identifier) 0x60) in its
  own SMPTE ST 2110-40 stream, announced over SAP (Session Announcement Protocol).

The install profile can allow no transmitter. Then the Tap sends no ANC (ancillary data).

| Output | LTC flow | ANC (address:port) |
|---|---|---|
| LED clock | `wbs-ltc-clock-l` | 239.40.<host>.75:5040 |
| Analog clock | `wbs-ltc-clock-a` | 239.40.<host>.76:5040 |
| Reader 1 | `wbs-ltc-reader-1` | 239.40.<host>.77:5040 |
| Reader 2 | `wbs-ltc-reader-2` | 239.40.<host>.78:5040 |

- The clocks send this machine's local time of day at 30 fps. The zone you pick on a face changes only that face.
- A reader sends again what TC-R receiver 1 or 2 reads, at the rate it reads. Between two reads the code runs on.
  When nothing is read for 1 s, the flow is silent and its ANC stops.

## How to use the faces

- **Open one clock:** use its address, for example `leitchclocks.com/DTD-5200` or `/M752C-V`. The CLOCKS key list has
  one key for each clock.
- **Zone:** touch the zone (EST) to step it: local, UTC (Coordinated Universal Time), then the world's broadcast
  cities.
- **Clock input:** push the LTC IN key in the model details, or the bottom screw. Pick COMPUTER, CLK-1 MASTER or a
  running LTC generator.
- **Model details:** hold the model number. The details have WIND, the MOTOR switch (1 or 3), the HANDS switch (STEP
  or SMOOTH) and LTC IN.
- **STEP or SMOOTH:** STEP, the default, moves the second hand once each second.
- **1 or 3 motors:** when the clock first shows, and when the time jumps, the hands catch up:
  - 3-MOTOR: each hand runs back to its optical home at 12:00 (top dead centre), slews to the time, then locks.
  - 1-MOTOR: one stepper through the gear train winds all three hands forward together, then settles into the time.

## The back of the wall clocks

Touch the black case of an M752C-W to turn it around; touch the back to turn it again. Each clock keeps its own back.

- **The LTC terminals,** red and black spring clips. Touch red: the lead of the first LTC generator that runs
  (TIMING ▸ LTC) goes in; touch it again for the next one; after the last, the lead comes out. Touch black: the
  ground goes in or out. With both in, the hands follow that timecode's time of day.
- **Masking tape** on the lead and on the top of the case names what the clock runs on: the SDP name of its timecode,
  its rate and its offset from UTC, or INTERNAL and its zone.
- **GLOW,** the trimmer in the top lip: off (the dial in the room's light) and four steps up to fully backlit. The
  glow's colour tells the timecode on the lead: UTC blue, COMPUTER green, OFFSET amber, TAI violet; pale white on its own.
- **The red LED at six o'clock** is FREE RUN: lit while the clock runs on its own, whatever put it there.
- **MANUAL SET** (lit while setting), then **CW** and **CCW** step the clock's own time a minute on or back.
- **DIP switches:** 4 RUN ON SECONDARY runs on its own even with LTC in; 5 SWEEP SECONDS sweeps the second hand.
  1-3 (EBU, LINE, USE OFFSET) are kept as set.

## API (application programming interface)

`GET /api/clocks` on the Audio Tap (port 8467). There is no POST path.

```json
{"running": true,
 "outputs": [{"id": "l", "label": "M752C-L LED CLOCK", "flow_id": "wbs-ltc-clock-l",
              "anc": "239.40.<host>.75:5040", "on": true, "tc": "HH:MM:SS:FF", "rate": "30"}]}
```

| Key | Meaning |
|---|---|
| `running` | The Tap started the clock threads. |
| `outputs[].id` | `l`, `a`, `r1` or `r2`. |
| `outputs[].on` | The output has a code to send. |
| `outputs[].tc`, `rate` | The timecode label and its rate. Both are null when `on` is false. |

The readers get their code from `GET /api/ltc` (LTC.WBSps.ca).

## MIDI (Musical Instrument Digital Interface) 2.0

See [midi/README.md](midi/README.md) and [midi/profile.json](midi/profile.json). The profile is a draft. The `clocks`
plugin publishes no parameters. The `ltc` parameters come with M752C-H, which uses the `ltc` plugin.

## Build, test and install

1. Put this repository in the two checkouts: `Studio-Clock.WBSps.ca/` in the XTM, and
   `modules/Studio-Clock.WBSps.ca/` in the Ward-Beck Audio Tap.
2. Build the face in the XTM: `npm install`, then `npm run build`.
3. Build the Tap: `cargo build --release`.
4. Test: see [TEST.md](TEST.md).
5. Install the Tap on Linux with `bash linux/install.sh`, on macOS with `bash macos/install.sh`. The `--profile`
   option controls what the Tap can send on the network.
6. Open `http://127.0.0.1:8467/api/clocks` to make sure that the plugin runs.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The buckets: draws the modules, handles the touches, the clock input menu and the model details |
| `web/led.ts`, `analog.ts`, `desk.ts`, `box.ts`, `driver.ts`, `spg.ts`, `udc.ts`, `dtd.ts`, `dtd5200v.ts`, `wall14.ts`, `apk4483.ts`, `clk1.ts`, `parliament.ts`, `vu.ts` | One face each |
| `web/reader.ts` | The M752R reader face (not used by `index.ts`) |
| `web/hands.ts` | The hand dial and its motors |
| `web/mishaps.ts` | The faults of the hand clocks (top screw) |
| `web/rear.ts` | The back of the wall clocks and the clock input sources |
| `web/zone.ts` | The time zones |
| `web/clock-list.ts` | The list of clocks and their addresses |
| `web/clocks.css` | The styles |
| `rust/src/lib.rs` | The four outputs, the status reply, the threads and the devices |
| `rust/src/plugin.rs` | The connection to the Tap host: route, devices, signal path |
| `rust/src/clock.rs` | The TAI (International Atomic Time) sample clock and the local time |
| `rust/src/read.rs` | Follows the two LTC readers |
| `rust/src/ltc.rs` | Writes the LTC into the four MXL flows |
| `rust/src/anc.rs` | Sends ANC, SDP (Session Description Protocol) and SAP |
| `rust/build.rs` | Writes the endpoint catalogue |

## Test this repository alone

A clone of this repository is enough: the shared crates come from git. On Linux, first install `libasound2-dev libudev-dev pkg-config`.

```sh
cargo test --locked --manifest-path rust/Cargo.toml
```

## Licence

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

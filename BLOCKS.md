# Block diagrams: Studio-Clock.WBSps.ca

Written from `blocks.json` by `tools/block_diagrams.py`; do not edit by hand. Solid lines: audio or data. Dotted lines: side chain or control.

## M752C-L LED, Desk and Analog Studio Clocks: LTC and ANC out

Read from: [rust/src/lib.rs](rust/src/lib.rs), [rust/src/clock.rs](rust/src/clock.rs), [rust/src/ltc.rs](rust/src/ltc.rs), [rust/src/anc.rs](rust/src/anc.rs), [rust/src/read.rs](rust/src/read.rs), [rust/src/plugin.rs](rust/src/plugin.rs), [module.json](module.json)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| MXL CLOCK | generator | TAI (International Atomic Time) in samples at 48 kHz | – |
| LOCAL TIME | processor | less the leap seconds, plus this computer's zone (read every second) | – |
| LTC ENCODER | generator | SMPTE 12M at 30 fps, one for wbs-ltc-clock-l and one for wbs-ltc-clock-a | – |
| CLOCK LTC FLOWS | output | two mono flows at 48 kHz | – |
| ATC PACKET | processor | one ancillary timecode packet a frame, line 9 | – |
| ST 2110-40 SEND | output | RTP (Real-time Transport Protocol) to 239.40.host.75 and .76; announced by SAP (Session Announcement Protocol) every 10 s | – |

## M752R CLOCKS Timecode Readers, sent again

Read from: [rust/src/lib.rs](rust/src/lib.rs), [rust/src/clock.rs](rust/src/clock.rs), [rust/src/ltc.rs](rust/src/ltc.rs), [rust/src/anc.rs](rust/src/anc.rs), [rust/src/read.rs](rust/src/read.rs), [rust/src/plugin.rs](rust/src/plugin.rs), [module.json](module.json)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| READER REPLY | input | reader 1 and reader 2 of the LTC module, /api/ltc polled every 50 ms | – |
| ANCHOR | processor | keeps the read time running; re-set when over 2 frames off; dropped 1 s after the last locked reading | – |
| LTC ENCODER | generator | at the rate that was read; silence with no reading | – |
| READER LTC FLOWS | output | wbs-ltc-reader-1 and -2 | – |
| ATC PACKET | processor | one ancillary timecode packet a frame while locked | – |
| ST 2110-40 SEND | output | 239.40.host.77 and .78 | – |

## M752C FACES Clock faces: M752C-L, -D, -A, -B, -U, -UB, -V, -W

Read from: [web/rear.ts](web/rear.ts), [web/zone.ts](web/zone.ts), [web/led.ts](web/led.ts), [web/hands.ts](web/hands.ts), [web/udc.ts](web/udc.ts), [web/box.ts](web/box.ts), [web/dtd.ts](web/dtd.ts), [web/wall14.ts](web/wall14.ts)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| COMPUTER TIME | generator | this computer's clock in each face's time zone; the default source | – |
| LTC PATCH | input | a running timecode of the Tap, needing the signal and ground leads; held 30 s when the Tap does not answer | – |
| CLK-1 OFFSET | control | the M752C-K master clock's offset from computer time | – |
| CLOCK SOURCE | switch | computer, CLK-1 or the patched timecode, chosen for each clock | – |
| HAND MOTORS | processor | hand dials only: after a jump of over 2 s the hands catch up, then lock | – |
| DIGITS AND RINGS | output | seven segment digits and the ring of seconds | – |
| HANDS | output | the hand dials | – |

## M752C-H Vertical Digital Time Display

Read from: [web/dtd5200v.ts](web/dtd5200v.ts), [web/rear.ts](web/rear.ts)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| TIMECODE IN | input | the patched timecode or CLK-1, else this computer's clock | – |
| BACK SWITCHES | control | offset of 1, 2, 4, 8, 16 and a half hour, added or taken away; 12 hour; date | – |
| OFFSET AND FORMAT | processor | the offset is added within one day | – |
| HH MM SS | output | six seven segment digits, or the date | – |

## M752C-S Clock System Driver

Read from: [web/driver.ts](web/driver.ts), [web/rear.ts](web/rear.ts)

```mermaid
flowchart LR
    M752C_S__source(["CLOCK SOURCE"])
    M752C_S__patched>"PATCH DETECT"]
    M752C_S__display(["DIGITS AND LAMPS"])
    M752C_S__source --> M752C_S__display
    M752C_S__patched -.-> M752C_S__display
```

| Block | Role | What it does | Parameters |
|---|---|---|---|
| CLOCK SOURCE | input | the LED clock's source and zone | – |
| PATCH DETECT | detector | any clock patched to timecode; any clock still catching up | – |
| DIGITS AND LAMPS | output | HH MM SS; EXTERNAL REFERENCE and CORRECTION MODE lamps | – |

## M752G-A Sync Pulse Generator: M752G-A, -B, -C

Read from: [web/spg.ts](web/spg.ts)

```mermaid
flowchart LR
    M752G_A__patched>"PATCH DETECT"]
    M752G_A__lamps(["SPG LAMPS"])
    M752G_A__patched -.-> M752G_A__lamps
```

| Block | Role | What it does | Parameters |
|---|---|---|---|
| PATCH DETECT | detector | any clock patched to timecode | – |
| SPG LAMPS | output | present, clear, subcarrier phase and locked lit when patched, internal when not; nothing is generated | – |

## M752C-K Master Clock CLK-1

Read from: [web/clk1.ts](web/clk1.ts)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| COMPUTER TIME | generator | this computer's time of day | – |
| HOLD 2X PHASE | control | speed 0 (hold or off), 1, 2 (while 2X is held) or 5 (HOLD and 2X) | – |
| MASTER COUNTER | processor | time advanced by the speed; kept in the page | – |
| SLAVE OFFSET | output | master time less computer time, given to the clocks patched to CLK-1 | – |

## M752C-T One-Hour Up/Down Timer

Read from: [web/apk4483.ts](web/apk4483.ts)

```mermaid
flowchart LR
    M752C_T__keys[["TIMER KEYS"]]
    M752C_T__counter["SECONDS COUNTED"]
    M752C_T__dial(["FAT HANDS"])
    M752C_T__keys -.-> M752C_T__counter
    M752C_T__counter --> M752C_T__dial
```

| Block | Role | What it does | Parameters |
|---|---|---|---|
| TIMER KEYS | control | up or down, start, reset, and the minutes set on the dial | – |
| SECONDS COUNTED | processor | from this computer's clock, stopping at the hour or at zero | – |
| FAT HANDS | output | one turn of the minute hand an hour | – |

## M752C-P Parliamentary Prototype and Metric Day Math

Read from: [web/parliament.ts](web/parliament.ts)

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

| Block | Role | What it does | Parameters |
|---|---|---|---|
| PROTOTYPE KEYS | control | start, reset, length of 10, 5 or 1 metric hours, speed 1, 10, 60 or 600, sync and direction | – |
| COUNTDOWN | processor | a metric hour is 3600 s; from this computer's clock | – |
| METRIC TIME OF DAY | processor | SYNC: the day is 10 metric hours, a metric second is 0.864 s | – |
| FOUR HANDS | output | counter-clockwise hands and the readout | – |
| DAY MATH | output | M752C-M: the sum worked live and the conversion factors | – |

12 parameters of this profile are held by the blocks of M752G, M752G SC.

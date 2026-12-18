# M752C Studio Clock: the LEITCH CLOCKS bucket

The XTM's **TIMING ▸ LEITCH CLOCKS** bucket, and the first view on [leitchclocks.com](https://leitchclocks.com).
Two studio clocks, a desk clock and two timecode readers, ten modules wide:

| Module | Width | What it is | LEITCH face |
|---|---|---|---|
| M752R | 1 | Timecode reader, receiver 1 | 5300RI-1 |
| M752C-L | 3 | LED studio clock: 60 red bars round seven-segment HH:MM:SS | CSD-5300 |
| M752C-D | 1 | A desk clock in an open module, one geared motor | ADC-5112 |
| M752C-A | 3 | Analog studio clock: 1-12 black, 13-24 red, pointed hands, three motors | DAC-5000 |
| M752C-B | 6 | Desk-top digital clock, a beige box tilted in an open module | CSD-5300N |
| M752C-S | 4 | Clock system driver panel: time, EXTERNAL REFERENCE, CORRECTION MODE | CSD-5300 |
| M752G-A/B/C | 1 each | Sync pulse generator front in three modules, lock lamps live | SPG-120N |
| M752C-U / UB | 3 | 12-inch digital clock, LED ring to the second; white front and black front | UDC-5212 |
| M752C-V | 6 | Digital time display, 1 RU blue panel, 12-hour with AM/PM | DTD-5200 |
| M752C-H | 1 | Digital time display stood on end: receiver 1's timecode, HH / MM / SS stacked, dashes with no timecode in; touch it to turn it round: the DIP switches (OFFSET 1-16 HR + 30 MIN, UP=MINUS, 12/24, INTENSITY, TIME(DATE)) | DTD-5200V |
| M752C-W, W2 … W7 | 3 each | 14-inch wall clocks, chunky hands, 13-24 red, a blue glow; LTC terminals on the back. One in bucket 3, then two buckets of three | ADC-5110 |
| M752R | 1 | Timecode reader, receiver 2 | 5300RI-2 |
| M752C-T | 3 | One-hour up/down timer: a made-up Leitch, FAT hands, black 0-55 up, red 60-5 down; touch the dial to set it | APK-4483 |
| M752C-P | 3 | Ward-Beck parliamentary prototype: metric day-hour countdown, four counter-clockwise hands, maple leaf | (Ward-Beck) |

The LEITCH face numbers are an homage to the Leitch CSD-5300 Master Clock System Driver family. They show only in
the LEITCHclocks.com theme. The WBS numbers stay underneath.

## What each one sends

Each clock and each reader sends its time two ways: as SMPTE ST 12-1 LTC audio on an MXL flow, and as ATC timecode
(DID 0x60 / SDID 0x60) in its own SMPTE ST 2110-40 stream, announced over SAP.

| Output | LTC flow | ANC |
|---|---|---|
| LED clock | `wbs-ltc-clock-l` | 239.40.<host>.75:5040 |
| Analog clock | `wbs-ltc-clock-a` | 239.40.<host>.76:5040 |
| Reader 1 | `wbs-ltc-reader-1` | 239.40.<host>.77:5040 |
| Reader 2 | `wbs-ltc-reader-2` | 239.40.<host>.78:5040 |

- The clocks send this machine's local time of day at 30 fps. The zone you pick on a face changes only that face.
- A reader sends again what TC-R receiver 1 or 2 reads, at the rate it reads. Between two reads the code runs on.
  When nothing is read for 1 s, the flow is silent and its ANC stops.

## The faces

- **Zone:** touch the zone (EST) to step it: local, UTC, then the world's broadcast cities.
- **STEP or SMOOTH:** touch the analog dial. STEP, the default, moves the second hand once a second, as a slave clock
  does on its pulse.
- **1 or 3 motors:** touch the motor legend under LEITCH, or the desk clock. When the clock is first shown, and when the
  time jumps, the hands catch up as a Leitch slave clock's do:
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

## Files

- `web/`: the faces (XTM). `index.ts` is the bucket; `led.ts`, `analog.ts`, `desk.ts`, `reader.ts` are the modules;
  `hands.ts` is the dial and its motors; `zone.ts` is the zones; `wall14.ts` is the wall clocks and `rear.ts` their back.
- `rust/`: the Tap crate `wbs-clocks` (GET `/api/clocks`), in its own process `ward-beck-clocks`.

## Licence

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

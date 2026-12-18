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
| M752C-U | 3 | 12-inch digital clock, LED ring to the second | UDC-5212 |
| M752C-W | 3 | 14-inch wall clock, chunky hands, 13-24 red | ADC-5110 |
| M752R | 1 | Timecode reader, receiver 2 | 5300RI-2 |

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

## Files

- `web/`: the faces (XTM). `index.ts` is the bucket; `led.ts`, `analog.ts`, `desk.ts`, `reader.ts` are the modules;
  `hands.ts` is the dial and its motors; `zone.ts` is the zones.
- `rust/`: the Tap crate `wbs-clocks` (GET `/api/clocks`), in its own process `ward-beck-clocks`.

## Licence

Apache 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

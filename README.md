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

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

- M752C-L LED Studio Clock
- M752C-D Desk Clock
- M752C-A Analog Studio Clock
- M752C-B Desk-top Digital Clock
- M752C-S Clock System Driver
- M752G-A SPG Phase & Input Status
- M752G-B SPG Levels & Color Black
- M752G-C Sync Pulse Generator
- M752C-U 12-inch Digital Clock
- M752C-W 14-inch Wall Clock
- M752C-T One-Hour Up/Down Timer
- M752C-P Parliamentary Prototype
- M752C-K Master Clock CLK-1
- M752C-M Metric Day Math
- M752C-UB 12-inch Digital Clock, black front
- M752C-V Digital Time Display
- M752C-H Vertical Digital Time Display

### M752C-L LED Studio Clock

#### What it is for

The M752C-L is a studio wall clock with red digits and a ring of seconds. Use it to read the time of day from a distance, or to see the time of an LTC (Linear Timecode) generator.

#### How it works

The clock takes its time from this computer until you give it another input. The bottom screw selects that input. With a timecode generator as the input, the digits follow the generator, and its rate stands in the place of the zone name. If the Audio Tap stops its answers, the clock runs on for 30 s from the last timecode. After that it goes back to its own zone. The desk-top clock, the system driver and the two 12-inch clocks use the zone of this clock too.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Ring of seconds** | Has 60 red bars. The bars light from 0 to the present second, and the present second is the brightest. |
| 2 | **Digits** | Show the hours, minutes and seconds, in 24-hour time. |
| 3 | **Zone name** | Shows the time zone. Each touch goes to the next one: local, UTC (Coordinated Universal Time), then cities from Toronto to Sydney. It starts at the zone of this computer. |
| 4 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |

#### How to show the time of another city

1. Touch the zone name.
2. Touch it again until the name of the city shows.
3. Read the time on the digits.

**Result:** The clock shows the time of that city, and this browser keeps the zone.

#### How to show the time of a timecode generator

1. Go to the TIMECODE view.
2. Push RUN on the generator that you want.
3. Come back to this clock and push the bottom screw.
4. Pick the generator below LTC TIMECODE.

**Result:** The digits follow the generator, and its rate shows in the place of the zone name.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| A touch on the zone name does not change the time. | A timecode generator or CLK-1 MASTER is the input. | Push the bottom screw and pick COMPUTER. |
| The menu says that there are no active LTC generators. | No generator runs, or the Audio Tap does not run. | Start the Ward-Beck Audio Tap and push RUN on a generator. |
| The clock is some seconds wrong. | The clock of this computer is wrong. | Set this computer to follow a time server. |

#### Good to know

- A zone picked here also changes the M752C-B, M752C-S, M752C-U and M752C-UB.

### M752C-D Desk Clock

#### What it is for

The M752C-D is an analog clock in a desk case that you can turn and look at from each side. Below its dial it shows the time in five cities. Use it as a desk clock with hands and world times.

#### How it works

The hands take the time of this computer, or the input that you pick with the bottom screw. One motor moves the hands: when the time changes, they wind through the hours until they are right. The line below the dial tells what the motor does. The clock has the same zone as the analog clock M752C-A. The five small clocks always use this computer and are not part of the input. The case follows the mouse by a small angle, and a drag turns it more.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Case** | Turns when you drag it, and eases back when you let go. The wheel zooms from 1 to 8 times, and Shift with a drag moves it. A double-click sets it back. |
| 2 | **Dial and hands** | Show the time in 12 and 24 hours. |
| 3 | **Status line** | Says what the hands do, for example WINDING TO TIME... or LOCKED TO TIMECODE. |
| 4 | **City clocks** | Show the digital time of five cities. The row moves on by one city each 5 s and has 30 cities. |
| 5 | **Top screw** | Starts a fault on purpose. The first push gives JITTER, the next one JAM, and the next one DEAD ARM. The clock repairs itself after 5 s. |
| 6 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |
| 7 | **WIND** | In SETTINGS of the module details. Winds the hands to the time again, as at power-up. Many pushes in a short time jam the clock. |
| 8 | **MOTOR switch** | In SETTINGS of the module details. Selects 1 MOTOR or 3 MOTORS. One motor winds all hands together. Three motors move each hand alone. It starts at 1 MOTOR. |
| 9 | **HANDS switch** | In SETTINGS of the module details. Selects STEP or SMOOTH for the second hand. |

#### How to look at the clock from the side

1. Drag the case to the left or to the right.
2. Turn the wheel to come nearer.
3. Double-click the case to set it back.

**Result:** The case stands straight again at its normal size.

#### How to change how the hands move

1. Hold the model number at the top right for 0.6 s.
2. Go to SETTINGS.
3. Set the MOTOR switch to 3 MOTORS.
4. Set the HANDS switch to SMOOTH.
5. Push WIND.

**Result:** Each hand goes to the time by itself, and the second hand sweeps.

#### How to make the desk clock follow timecode

1. Push RUN on a timecode generator.
2. Push the bottom screw of the desk clock.
3. Pick the generator in the menu.
4. Wait until the status line says LOCKED TO TIMECODE.

**Result:** The hands show the time of the generator.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The hands show a wrong time for some seconds. | The motor winds the hands to a new time. | Wait until the status line says LOCKED TO TIMECODE. |
| A hand shakes, stops or hangs down. | A push on the top screw, or too many pushes on WIND, started a fault. | Wait 5 s. The clock blinks red and repairs itself. |
| The case stands at an angle or is too large. | A drag or the wheel moved it. | Double-click the case. |

### M752C-A Analog Studio Clock

#### What it is for

The M752C-A is an analog studio clock with hands and a line of digital time above them. Use it when the studio must see at a glance how much of the hour is left.

#### How it works

The hands and the LTC SYNC readout take the time of this computer until you give the clock another input. The bottom screw selects that input. LTC (Linear Timecode) from a generator moves the readout at once, and the hands go to the new time. Three motors move the three hands. After a start they go to 12 first, then each one turns to its place. The line below the dial tells what they do. The zone of this clock is also the zone of the desk clock M752C-D.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **LTC SYNC** | Shows the hours, minutes and seconds that the hands go to. |
| 2 | **Sync lamp** | Lights for the first half of each second. |
| 3 | **Dial and hands** | Show the time. The black numbers are 1 to 12, and the red ones are 13 to 24. |
| 4 | **Zone name** | Shows the time zone in red. Each touch goes to the next one. It starts at the zone of this computer. |
| 5 | **Status line** | Says what the motors do: HOMING TO 12:00 TDC, SLEWING TO TIMECODE or LOCKED TO TIMECODE. |
| 6 | **Top screw** | Starts a fault on purpose: JITTER, then JAM, then DEAD ARM. Each fault ends after 5 s. |
| 7 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |
| 8 | **WIND** | In SETTINGS of the module details. Sends the hands to 12 and then to the time again. |
| 9 | **MOTOR switch** | In SETTINGS of the module details. Selects 3 MOTORS or 1 MOTOR. With one motor, the hands wind through all the hours between. It starts at 3 MOTORS. |
| 10 | **HANDS switch** | In SETTINGS of the module details. Selects STEP or SMOOTH for the second hand. It starts at STEP. |

#### How to set the clock to another zone

1. Touch the red zone name.
2. Touch it again until your zone shows.
3. Wait until the status line says LOCKED TO TIMECODE.

**Result:** The hands and the LTC SYNC readout show the time of the new zone.

#### How to lock the clock to house timecode

1. Push RUN on a timecode generator.
2. Push the bottom screw of this clock.
3. Pick the generator below LTC TIMECODE.
4. Compare LTC SYNC with the screen of the generator.

**Result:** The hands follow the timecode, and the rate of the generator shows in the place of the zone name.

#### How to make the second hand sweep

1. Hold the model number at the top right for 0.6 s.
2. Go to SETTINGS.
3. Set the HANDS switch to SMOOTH.

**Result:** The second hand moves without steps.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The hands do not agree with LTC SYNC. | The motors still turn the hands to the time. | Wait until the status line says LOCKED TO TIMECODE. |
| A touch on the status line or on the dial does nothing. | The motor and hand switches are in SETTINGS. | Hold the model number for 0.6 s and use the switches there. |
| A hand stops or falls, and the clock blinks red. | The top screw started a fault on purpose. | Wait 5 s. The clock repairs itself. |

### M752C-B Desk-top Digital Clock

#### What it is for

The M752C-B is a digital clock in a box for the desk. Use it as a plain time display that you can turn to see each side of its case.

#### How it works

The red digits show 24-hour time from this computer. The clock has no zone name of its own: it uses the zone of the LED clock M752C-L. The bottom screw can give it another input: the master clock CLK-1 or an LTC (Linear Timecode) generator. The box is drawn in three dimensions. When you turn it, it stays at that angle until you set it back.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Box** | Turns when you drag it, all round. A double-click sets it back to the front. |
| 2 | **Digits** | Show the hours, minutes and seconds in 24-hour time. |
| 3 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |

#### How to set the zone of this clock

1. Go to the M752C-L clock.
2. Touch its zone name until your zone shows.
3. Look at the digits of the M752C-B.

**Result:** Both clocks show the time of the same zone.

#### How to follow a timecode generator

1. Push RUN on a timecode generator.
2. Push the bottom screw of this clock.
3. Pick the generator in the menu.

**Result:** The digits show the time of the generator.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The digits cannot be seen. | The box shows its side or its back. | Double-click the box. |
| The clock shows the time of a different city. | The M752C-L has another zone. | Touch the zone name on the M752C-L until the zone is right. |

### M752C-S Clock System Driver

#### What it is for

The M752C-S shows how the clock system runs. Use it to see at a glance if a clock gets its time from outside, and if hands still move to a new time.

#### How it works

The panel is a display. It watches the other clocks of the bucket and does not send time to them. One lamp tells that a clock has an outside input, and the other tells that hands are on their way to the right time. The digits show the time in the zone of the LED clock M752C-L. With the bottom screw, the digits take the time of the master clock CLK-1 or of an LTC (Linear Timecode) generator.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **EXTERNAL REFERENCE** | Lights while one clock or more has CLK-1 or a timecode generator as its input. |
| 2 | **Digits** | Show the hours, minutes and seconds. |
| 3 | **IMPULSE CLOCK CORRECTION MODE** | Lights while the hands of a clock move to the right time. |
| 4 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. This input is for the digits of this panel only. |

#### How to see if the clocks have an outside reference

1. Look at EXTERNAL REFERENCE.
2. Push the bottom screw of a clock and pick a generator or CLK-1 MASTER.
3. Look at the lamp again.

**Result:** The lamp lights while at least one clock has an outside input.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| EXTERNAL REFERENCE is dark. | All clocks run on this computer. | Give a clock an input with its bottom screw. |
| The correction lamp is lit for some seconds. | An analog clock got a new time or a new zone, and its hands move. | Wait until the hands are right. The lamp goes out. |

### M752G-A SPG Phase & Input Status

#### What it is for

The M752G-A shows the phase and status panel of an SPG (Sync Pulse Generator). Use it to see if the clocks have an outside reference or run on the internal one.

#### How it works

The panel is a picture of the instrument with six lamps that work. The lamps watch the inputs of the studio clocks. When a clock has a timecode generator or CLK-1 as its input, the lamps show a reference that is present and locked. When no clock has one, only INT REF lights. The knobs and switches on the panel are drawn. They do not move, and the module makes no video sync.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **INPUT VIDEO PRES** | Lights while a clock has an outside input. |
| 2 | **INPUT VIDEO CLR** | Lights together with PRES. |
| 3 | **INPUT VIDEO SCH** | Lights together with PRES. SCH is the phase between the colour subcarrier and the horizontal sync. |
| 4 | **SCH CORRECT lamp** | Stays dark, because the module does not measure a video signal. |
| 5 | **LCKD** | Lights while a clock has an outside input. |
| 6 | **INT REF** | Lights while no clock has an outside input. |
| 7 | **Phase controls** | Show CHROMA PHASE, HORIZ PHASE, SC FREQ and the switches of the instrument. They are drawn and have no function. |

#### How to see the reference lamps change

1. See that INT REF is lit.
2. Push the bottom screw of a studio clock.
3. Pick CLK-1 MASTER or a timecode generator.
4. Look at PRES and LCKD.

**Result:** PRES, CLR, SCH and LCKD light, and INT REF goes out.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| Only INT REF is lit. | No clock has an outside input. | Give a clock an input with its bottom screw. |
| A switch or a knob does not move. | The controls are a drawing. | Read the lamps only. |

### M752G-B SPG Levels & Color Black

#### What it is for

The M752G-B shows the level panel of an SPG (Sync Pulse Generator) with its color black output. Use it to learn where each trimmer of the instrument stands.

#### How it works

The module is a picture and has no function in the signal path. It shows the trimmers for the subcarrier and pulse levels, the genlock blanking width and the parts of the color black signal. Color black is a black video picture with sync and burst that other video equipment locks to. No trimmer moves, and the module makes no video.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Trimmer panel** | Shows SC LEVEL, PULSE OUTPUTS LEVEL, GENLOCK V BL WIDTH and DELETE AUTO KILL. Below COLOR BLACK OUTPUT it shows the position, width and level trimmers of burst, sync, blanking and setup. |

#### How to find a trimmer on the panel

1. Look for the group: levels, genlock or COLOR BLACK OUTPUT.
2. Read the name below the trimmer.

**Result:** You know where the trimmer stands on the instrument.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| A trimmer does not turn. | The panel is a drawing. | Use it to read the names only. |
| No sync comes from the module. | It has no output. | Use the timecode generators in the TIMECODE view when you need a time reference. |

### M752G-C Sync Pulse Generator

#### What it is for

The M752G-C shows the name panel of the SPG-120N sync pulse generator. It is the front that stands beside the phase panel and the level panel.

#### How it works

The module is a picture. It has no controls, no lamps that change, and no signal. The panel M752G-A beside it has the lamps that show the reference of the clocks. The M752G-B shows the trimmers.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Name panel** | Shows the name of the instrument, SPG-120N. |

#### How to read the state of the instrument

1. Go to the M752G-A panel.
2. Look at INT REF and LCKD.

**Result:** INT REF shows that all clocks run on this computer. LCKD shows an outside input.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| Nothing on the panel moves or lights. | The panel is a drawing. | Look at the M752G-A for the lamps. |
| No sync comes from the module. | It has no output. | Use a timecode generator in the TIMECODE view for a time reference. |

### M752C-U 12-inch Digital Clock

#### What it is for

The M752C-U is a round digital clock with a white front. Use it where people want 12-hour time with AM and PM, and a ring that shows the seconds.

#### How it works

The digits show 12-hour time from this computer, in the zone of the LED clock M752C-L. Round them, 60 lamps fill up from 0 to the present second and start again each minute. The bottom screw can give the clock another input: the master clock CLK-1 or an LTC (Linear Timecode) generator. The face then shows the time of that input, still in 12 hours.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Ring of seconds** | Lights from 0 to the present second. The numbers 0 to 55 stand round it. |
| 2 | **Digits** | Show the hours, minutes and seconds in 12-hour time. |
| 3 | **AM and PM** | Light for the half of the day: AM before noon, PM after noon. |
| 4 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |

#### How to put the clock in another zone

1. Go to the M752C-L clock.
2. Touch its zone name until your zone shows.
3. Read the time here, with AM or PM.

**Result:** This clock shows the 12-hour time of that zone.

#### How to time a one-minute item

1. Wait until the ring is empty and starts at 0.
2. Start the item.
3. Watch the ring fill.

**Result:** The full ring shows that one minute is over.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The hour is 12 hours different from another clock. | This clock shows 12-hour time. | Read the AM or PM lamp too. |
| The zone cannot be changed on this face. | The clock uses the zone of the M752C-L. | Change the zone on the M752C-L. |

### M752C-W 14-inch Wall Clock

#### What it is for

The M752C-W is a wall clock with hands, a tape for the name of the city, and terminals on its back. The bucket has eight of them for eight cities. Use them as a row of world clocks, or connect one to timecode.

#### How it works

Each clock runs in the zone of its city on the time of this computer, and the FREE RUN lamp is lit. A touch on the case turns the clock round. On the back, the red terminal takes the LTC (Linear Timecode) lead and the black one takes the ground. Both must be connected before the clock follows timecode; then FREE RUN goes dark. The switches on the back change the second hand, the glow and the source. The glow has a colour for the source: green for computer time, blue for UTC, amber for OFFSET and violet for TAI. The clock loses a hand now and then on purpose, and repairs itself after 5 s.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Case** | A touch turns the clock to its back. A touch on the back turns it to the front again. |
| 2 | **Dial and hands** | Show the time of the city. The second hand steps at the start. |
| 3 | **FREE RUN** | Is lit red while the clock runs on its own, and dark while it follows timecode. |
| 4 | **Tapes** | The top tape says what the clock runs on, for example INTERNAL. The bottom tape shows the city. |
| 5 | **Top screw** | Starts a fault on purpose: JITTER, then JAM, then DEAD ARM. |
| 6 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It does the same job as the terminals on the back. |
| 7 | **Red terminal** | On the back: touch the case. Connects the LTC lead to the next generator that runs. After the last one, a touch takes the lead off. |
| 8 | **Black terminal** | On the back: touch the case. Connects or disconnects the ground. |
| 9 | **GLOW** | On the back: touch the case. Sets the light of the dial: off, or 1 to 4. It starts at 3. |
| 10 | **CW and CCW** | On the back: touch the case. Move the time one minute on or back while MANUAL SET is lit. |
| 11 | **MANUAL SET** | On the back: touch the case. Lets CW and CCW set the clock by hand. Its lamp is lit while you set. |
| 12 | **DIP switches 1 to 6** | On the back: touch the case. Switches 1 to 3 (EBU, LINE and USE OFFSET) have no function. RUN ON SECONDARY makes the clock ignore timecode. SWEEP SECONDS makes the second hand smooth. WARM GLOW is on at the start. |

#### How to connect the clock to timecode

1. Push RUN on a timecode generator.
2. Touch the case of the clock to see its back.
3. Touch the red terminal until it has your generator.
4. Touch the black terminal to connect the ground.
5. Touch the case to turn the clock to its front.

**Result:** FREE RUN is dark, and the top tape shows the generator.

#### How to set the clock by hand

1. Touch the case to see the back.
2. Touch MANUAL SET until its lamp is lit.
3. Touch CW or CCW for each minute.
4. Touch MANUAL SET again.

**Result:** The hands stand the number of minutes ahead or behind that you set.

#### How to make the second hand sweep

1. Touch the case to see the back.
2. Set DIP switch 5, SWEEP SECONDS.
3. Touch the case again.

**Result:** The second hand moves without steps.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| A generator is connected, but FREE RUN stays lit. | The ground is off, or RUN ON SECONDARY is on. | Connect the black terminal and set DIP switch 4 off. |
| CW and CCW do nothing. | MANUAL SET is not lit. | Touch MANUAL SET first. |
| A hand falls off or stops. | The clock makes a fault on purpose. | Wait 5 s. The clock blinks red and repairs itself. |

#### Good to know

- The eight cities are Dubai, Tokyo, Sydney, Toronto, New York, Los Angeles, London and Paris.
- The city of a wall clock cannot be changed on its face.

### M752C-T One-Hour Up/Down Timer

#### What it is for

The M752C-T counts up or down for as much as one hour. Use it for the length of a program, an interview or a break.

#### How it works

You set the minutes on the dial, then START runs the hand. DOWN counts from the set time to 0. UP counts from the dial to the hour. The black numbers are for UP and the red ones for DOWN. At the end the lamp at six blinks until you push RESET. The timer uses the clock of this computer. It takes no timecode and makes no sound. This browser keeps the count, so it runs on when you load the page again.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Dial** | Sets the minutes when you touch it while the timer stands. The minute hand and the red second hand show the count. It starts at 60 minutes. |
| 2 | **Lamp at six** | Is lit while the timer runs. It blinks at the end, until RESET. |
| 3 | **UP** | Counts up from where the dial is set. |
| 4 | **DOWN** | Counts down from the set time to 0. This is the start position. |
| 5 | **START** | Starts the timer. The same key stops it. |
| 6 | **RESET** | Goes back to 0 with UP, or to the set time with DOWN. |
| 7 | **LIGHT** | Switches the light of the dial. It is on at the start. |

#### How to count down 20 minutes

1. Push DOWN.
2. Touch the dial at the red 20.
3. Push START.
4. Watch the minute hand go to 0.
5. Push RESET when the lamp blinks.

**Result:** The lamp blinks after 20 minutes. RESET sets the hand at 20 again.

#### How to measure how long an item is

1. Push UP.
2. Push RESET, so that the hand stands at 0.
3. Push START when the item starts.
4. Push the same key when the item ends.
5. Read the hands.

**Result:** The hands show the length of the item in minutes and seconds.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| A touch on the dial does nothing. | The timer runs. | Stop the timer first, then touch the dial. |
| The lamp blinks and the hand stands. | The time is over. | Push RESET. |
| No sound comes at the end. | The timer has a lamp only. | Watch the lamp at six. |

### M752C-P Parliamentary Prototype

#### What it is for

The M752C-P is a clock for metric time, where a day has 10 metric hours (MH). Use it to see the day as a part of 10, or as a timer of 1, 5 or 10 metric hours.

#### How it works

With SYNC on, the hands follow the day of this computer: one metric hour is 2.4 normal hours. With SYNC off, the module is a timer, and there one metric hour lasts 3600 s. The dial has 100 parts, and the hands turn against the clock direction. The blue hand shows metric hours, the orange one metric minutes and the red one seconds. The green hand turns once in 20 s as a pace. The speed key makes the timer faster for a demonstration.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Dial** | Has the numbers 0 to 9 and four hands: blue for hours, orange for minutes, red for seconds and green for the pace. |
| 2 | **Lamp at six** | Pulses while the clock runs. |
| 3 | **Readout** | Shows the metric hours GONE or LEFT. With SYNC it also shows the hours, minutes and seconds of today. |
| 4 | **PAUSE** | Stops the timer. The same key says START when the timer stands. |
| 5 | **RESET** | Goes back to the full length. |
| 6 | **Length key** | Steps through 10 MH, 5 MH and 1 MH, and resets the timer. It starts at 10 MH. |
| 7 | **Speed key** | Steps through 1×, 10×, 60× and 600×. It starts at 1×. |
| 8 | **SYNC** | Follows the time of day of this computer. It is on at the start. A push on PAUSE, RESET, the length key or the speed key leaves it. |
| 9 | **UP and DOWN** | UP shows what has gone, and DOWN shows what is left. It starts at UP. |
| 10 | **LIGHT** | Switches the light of the dial. It is on at the start. |

#### How to read the metric time of today

1. Push SYNC until its key is lit.
2. Set the direction key to UP.
3. Read the metric hours on the readout.

**Result:** The readout shows how much of the day has gone, in metric hours.

#### How to time one metric hour

1. Push the length key until it shows 1 MH.
2. Set the direction key to DOWN.
3. Push START if the timer stands.
4. Watch the readout go to 0.

**Result:** The timer stops at 0 after 3600 s at 1×.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The timer goes much too fast. | The speed key is at 10×, 60× or 600×. | Push the speed key until it shows 1×. |
| The dial no longer shows the time of day. | A push on another key left SYNC. | Push SYNC again. |
| The hands turn the wrong way. | The hands of this clock turn against the clock direction. | Read the numbers in the direction of the hands. |

### M752C-K Master Clock CLK-1

#### What it is for

The M752C-K is the master clock CLK-1. It moves the studio clocks that take it as their input. Use it to hold the clocks, or to send them ahead, all together.

#### How it works

The master starts at the time of this computer. HOLD stops its count, and the clocks that follow it fall behind. The 2X key makes it run fast while you hold it. HOLD and 2X together run it at 5 times the speed until Ø. A clock follows only when CLK-1 MASTER is picked at its bottom screw. The line below the dial says if the master is on time, behind or ahead. This browser keeps the setting.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Dial** | Shows the time of the master. Its second hand steps. |
| 2 | **AC lamp** | Is lit while the master is on. |
| 3 | **Ø** | Sets the count to the whole second, and ends the run at 5 times the speed. |
| 4 | **HOLD** | Stops the master. Its red lamp is lit while the master stands. A second push lets it go. |
| 5 | **2X** | Runs the master at twice the speed while you hold it. With HOLD in, it runs at 5 times the speed. |
| 6 | **OFF** | Switches the master off and on. |
| 7 | **Status line** | Shows DRIVES THE LEITCH CLOCKS and ON TIME, or how far the master is BEHIND or AHEAD. |

#### How to make a studio clock follow the master

1. Push the bottom screw of the studio clock.
2. Pick CLK-1 MASTER.
3. Compare its seconds with the dial of the master.

**Result:** The clock shows CLK-1 in the place of its zone, and moves with the master.

#### How to move the clocks ahead

1. Hold 2X and watch the status line.
2. Let 2X go when the line shows the number that you want.

**Result:** The clocks that follow are that far AHEAD.

#### How to move the clocks back

1. Push HOLD.
2. Wait until the status line shows how far BEHIND you want to be.
3. Push HOLD again.

**Result:** The master runs again, and the clocks that follow stay behind by that time.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| A studio clock does not follow the master. | Its input is not CLK-1. | Push its bottom screw and pick CLK-1 MASTER. |
| The master runs away at high speed and its lamp blinks. | HOLD and 2X were pushed together. | Push Ø. |
| The dial stands still. | HOLD is in, or the OFF switch is down. | Push HOLD again, or set the switch to on. |

### M752C-M Metric Day Math

#### What it is for

The M752C-M shows how the time of day becomes metric time, with the present numbers. Use it to understand the clock M752C-P beside it.

#### How it works

The module reads the clock of this computer and works out each row from the one above it. It counts the seconds of the day and divides them by 8 640, because one metric hour (MH) has 8 640 s. The result is the metric time, the part of the day in percent, and the metric hours that are left. The panels below explain the steps and give the factors. The module has no controls and takes no input.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **COMPUTER** | Shows the normal time of day of this computer. |
| 2 | **SECONDS OF THE DAY** | Shows the seconds since midnight. |
| 3 | **÷ 8 640 S / MH** | Shows the seconds divided by 8 640, in metric hours. |
| 4 | **METRIC TIME** | Shows the metric time of day. |
| 5 | **OF THE DAY** | Shows how much of the day has gone, in percent. |
| 6 | **LEFT TODAY** | Shows the metric hours until midnight. |
| 7 | **Explanation** | Tells in words how the numbers follow from each other. |
| 8 | **Factors** | Give the metric units: 1 DAY is 10 MH, 1 MH is 2.4 H, and 1 MM (metric minute) is 86.4 S. |

#### How to change a normal time into metric time

1. Change the time into seconds since midnight.
2. Divide the seconds by 8 640.
3. Compare your method with the rows of the module.

**Result:** You have the metric hours. Noon, for example, is 43 200 s, which is 5 MH.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The numbers do not agree with the M752C-P. | SYNC is off on the M752C-P, so it runs as a timer. | Push SYNC on the M752C-P. |
| The time is wrong. | The clock or the zone of this computer is wrong. | Correct the clock of this computer. |

### M752C-UB 12-inch Digital Clock, black front

#### What it is for

The M752C-UB is the 12-inch digital clock with a black front. It does the same job as the M752C-U. Use it in a dark room, where the white front is too bright.

#### How it works

Only the front is different from the M752C-U. The clock shows 12-hour time with AM or PM, and a ring of 60 lamps that fills up once a minute. It takes its zone from the LED clock M752C-L. Its input is its own: the bottom screw of this clock does not change the white one. Thus the white clock can show the time of day while this one shows an LTC (Linear Timecode) generator.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Ring of seconds** | Fills up from 0 to the present second and starts again each minute. |
| 2 | **Digits** | Show 12-hour time with minutes and seconds. |
| 3 | **AM and PM** | Show the half of the day. |
| 4 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |

#### How to show time of day and timecode side by side

1. Leave the white M752C-U at COMPUTER.
2. Push RUN on a timecode generator.
3. Push the bottom screw of this black clock.
4. Pick the generator.

**Result:** The white clock shows the time of day, and the black clock shows the generator.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The black and the white clock show different times. | Their inputs are different. | Push the bottom screw of each clock and pick the same input. |
| The generator that you want is not in the menu. | It does not run. | Push RUN on the generator, then open the menu again. |

### M752C-V Digital Time Display

#### What it is for

The M752C-V has five digital displays in one module, one for each city. Use it to see the time of your bureaus or stations together.

#### How it works

Each display has its own time zone and shows 12-hour time with AM or PM. At the start they show Toronto, Hong Kong, Sao Paulo, Johannesburg and Singapore. The tape beside each display shows the city until you write other words on it. All five displays have one common input at the bottom screw. When you pick the master clock CLK-1 or an LTC (Linear Timecode) generator there, all five show the same time.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Time windows** | Show the hours, minutes and seconds. A touch on a window sets that display to the next zone. |
| 2 | **AM and PM** | Show the half of the day in the zone of that display. |
| 3 | **Tapes** | Show the city. Touch a tape to write your own name on it, with 12 characters at most. |
| 4 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It works on all five displays. It starts at COMPUTER. |

#### How to set a display to your city

1. Touch the time window of the display.
2. Touch it again until the tape shows your zone.
3. Touch the tape and write the name of your station.

**Result:** The display shows the time of that zone, with your own name beside it.

#### How to show one timecode on all five displays

1. Push RUN on a timecode generator.
2. Push the bottom screw of this module.
3. Pick the generator.

**Result:** All five displays show the time of the generator.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| All five displays show the same time. | CLK-1 MASTER or a generator is the input. | Push the bottom screw and pick COMPUTER. |
| The tape shows one city and the time is of another. | Words that you wrote stay when the zone changes. | Touch the tape and write the new name. |

### M752C-H Vertical Digital Time Display

#### What it is for

The M752C-H shows the hours, minutes and seconds one above the other. Use it where the space is narrow, or when you need a time with a fixed offset or the date.

#### How it works

The display starts from the local time of this computer, or from the input at the bottom screw. The switches on its back then change what it shows. The offset switches add up: 1 HR and 4 HR together give 5 hours. One more switch makes the offset negative. With all switches down, the display shows 24-hour time with no offset. The TIME(DATE) switch shows the date in the three windows. This browser keeps the switches.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Display** | Shows hours, minutes and seconds from top to bottom. A touch turns the module to its back. |
| 2 | **Bottom screw** | Opens the input menu: COMPUTER, CLK-1 MASTER, or an LTC (Linear Timecode) generator that runs. It starts at COMPUTER. |
| 3 | **TIMECODE IN** | On the back: touch the display. Shows what the display takes its time from. |
| 4 | **1 HR to 16 HR and 30 MIN** | On the back: touch the display. Six switches that add their time to the offset: 1, 2, 4, 8 or 16 hours, or 30 minutes. |
| 5 | **UP=MINUS** | On the back: touch the display. Up makes the offset negative. |
| 6 | **12/24** | On the back: touch the display. Up shows 12-hour time, and down shows 24-hour time. For the date, up puts the day before the month. |
| 7 | **INTENSITY** | On the back: touch the display. Up makes the digits dim. |
| 8 | **TIME(DATE)** | On the back: touch the display. Up shows the date as month, day and year in place of the time. |
| 9 | **PARALLEL BCD OUTPUT** | On the back: touch the display. Shows the digits as BCD (Binary Coded Decimal), as the connector of the instrument would carry them. |

#### How to show a time that is 5 hours behind

1. Touch the display to see the back.
2. Set 1 HR and 4 HR up.
3. Set UP=MINUS up.
4. Touch the back outside the switches to turn it.

**Result:** The display shows the time minus 5 hours.

#### How to show the date

1. Touch the display to see the back.
2. Set TIME(DATE) up.
3. Set 12/24 up if you want the day first.
4. Touch the back outside the switches.

**Result:** The three windows show the date.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The time is some hours wrong. | An offset switch is up. | Touch the display and set all offset switches down. |
| The digits are not a time. | TIME(DATE) is up, so they show the date. | Set TIME(DATE) down. |
| The digits are hard to read. | INTENSITY is up. | Set INTENSITY down. |
<!-- /made:manual -->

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

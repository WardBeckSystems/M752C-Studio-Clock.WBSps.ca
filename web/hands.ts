/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The dial of a hand clock: the minute ticks, 1-12 in black, 13-24 in red within them, and the hands, which sweep
 * smoothly (user, 2026-12-17: "SMOOTH HANDS"). The analog face (M752C-A) and the desk clock (M752C-D) draw it, each at
 * its own size. The hands are pointed, as the Leitch clocks' (user, 2026-12-17), and the second hand steps on each second
 * (STEP, the default) or sweeps (SMOOTH): a touch on the dial switches it.
 *
 * The hands are driven as a LEITCH (Leitch Technology) slave clock's (user, 2026-12-17, his mock-up of the two mechanisms: "this is how the
 * LEITCH clocks should move and react", "1 motor and 3 motor"). On power-up (the first show) and on a jump of the
 * time (a zone change, a correction) the hands catch up as the clock's motors do, then lock:
 *   3-MOTOR  three steppers, each with an optical home at 12:00 (top dead centre): each hand runs back to 12 on its
 *            own (2.2 s), then slews to the time with an ease-out (2 s), then runs locked.
 *   1-MOTOR  one stepper through the gear train: the three hands wind forward together, in the train's ratio
 *            (second 720° : minute 12° : hour 1°), steadily, then settle slowly into the time (8.5 s).
 * The analog clock has three motors, the desk clock one; a touch on the motor legend switches it (and catches up again).
 * Frames that stop (a hidden tab, a parked view) are no jump: back, the hands are on the time. Hands that jumps keep
 * from resting lock on the time after 15 s (the watchdog) and follow further jumps locked until 10 s of quiet.
 *
 * Why a separate file: two faces share one dial.
 */

import { WARD_BECK_BADGE, MCCURDY_BADGE, type BrandBadge } from '../../src/views/xtm/lib/brand-badges';
import { clockWall } from './rear';
import { wall } from './zone';
import { windPress, faultOf, faultArm, statusOf, paintBlink, ring } from './mishaps';

/** A badge's width for its height (the badge files are 800 by 320). */
const BADGE_SHAPE = 800 / 320;

/** The sizes of one dial: the radius of the face, of the numbers, of the hands. */
export interface Dial { face: number; tick: number; numberRadius12: number; numberSize12: number; numberRadius24: number; numberSize24: number; hour: number; minute: number; second: number; lineWidth: number }

/**
 * The number of each dial's gradients, by the dial's sizes. Why: two dials on one page must not share an id, and one dial
 * drawn again keeps its ids: with a new id at each draw, the rack's patch saw a new module each time and built it again
 * (XTM (Ward-Beck XTM console) issue 178, 2026-12-18: the analog and desk clocks were rebuilt at each draw, losing focus and an open board).
 */
const glowOf = new Map<string, number>();
/** Gives the dial (ticks and numbers) of radius `d.face`, centre 0,0: the off-white face lit from its rim (the cold
 *  light behind the dial, a faint blue), the ticks, the numbers, the brand and the motor legend. */
export function dialHtml(dial: Dial): string {
  const key = JSON.stringify(dial);
  const glowNumber = glowOf.get(key) ?? glowOf.set(key, glowOf.size + 1).get(key)!;
  const rimGradient = `stcRim${glowNumber}`;
  const face = `stcFace${glowNumber}`;
  const rim = `<defs><radialGradient id="${face}" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#f7f7f5"/><stop offset="82%" stop-color="#e8e8e4"/><stop offset="100%" stop-color="#d5d6d1"/></radialGradient><radialGradient id="${rimGradient}" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="78%" stop-color="#d8f0ff" stop-opacity="0.14"/><stop offset="100%" stop-color="#9fd4f5" stop-opacity="0.34"/></radialGradient></defs><circle r="${dial.face}" fill="url(#${face})"/><circle r="${dial.face}" class="stc-sky-dial"/><circle r="${dial.face}" fill="url(#${rimGradient})" class="stc-rim"/>`;
  const ticks = Array.from({ length: 60 }, (_, tickIndex) => {
    const angle = (tickIndex * 6 * Math.PI) / 180, five = tickIndex % 5 === 0, innerRadius = five ? dial.tick - dial.face * 0.11 : dial.tick - dial.face * 0.05;
    return `<line x1="${(innerRadius * Math.sin(angle)).toFixed(2)}" y1="${(-innerRadius * Math.cos(angle)).toFixed(2)}" x2="${(dial.tick * Math.sin(angle)).toFixed(2)}" y2="${(-dial.tick * Math.cos(angle)).toFixed(2)}" stroke-width="${(five ? dial.lineWidth * 1.6 : dial.lineWidth * 0.7).toFixed(2)}"/>`;
  }).join('');
  const numbers = (radius: number, fontSize: number, className: string, add: number) => Array.from({ length: 12 }, (_, numberIndex) => {
    const number = numberIndex + 1, angle = (number * 30 * Math.PI) / 180;
    return `<text class="${className}" x="${(radius * Math.sin(angle)).toFixed(1)}" y="${(-radius * Math.cos(angle)).toFixed(1)}" font-size="${fontSize}">${number + add}</text>`;
  }).join('');
  // the four screws round the centre, as on the Leitch dials (user, 2026-12-17: "i even want the 4 screws in the middle");
  // Robertson, a square socket (user, 2026-12-19: "these screws should be robertson")
  const screw = (across: number, down: number) => `<g class="stc-screw" transform="translate(${(across * dial.face).toFixed(1)} ${(down * dial.face).toFixed(1)}) scale(${(dial.face / 93).toFixed(3)})"><circle r="2.4" fill="#9a9da2"/><circle r="2" fill="#dfe1e4" stroke="#6c7075" stroke-width="0.3"/><rect x="-0.75" y="-0.75" width="1.5" height="1.5" fill="#45484c" transform="rotate(20)"/></g>`;
  const screws = screw(-0.245, -0.28) + screw(0.245, -0.28) + screw(-0.245, 0.226) + screw(0.245, 0.226);
  // the brand under the centre, as LEITCH is printed on its dials: the WBS (Ward-Beck Systems) and McCurdy Radio logos side by side
  // (user, 2026-12-19: "the WBS logos and the Mccurdy Radio logos should be on the clocks"), or the look's own word
  // (LEITCH, MXL (Media eXchange Layer), APK (APK.audio): paintHands shows the one or the other)
  // the marks are the looks' own badges (src/views/xtm/lib/brand-badges.ts), flat: a dial is small on screen
  const logoHeight = dial.face * 0.11, logoWidth = logoHeight * BADGE_SHAPE, gap = logoHeight * 0.35, logoLeft = -(2 * logoWidth + gap) / 2, logoTop = dial.face * 0.34 - logoHeight / 2;
  const badge = (brand: BrandBadge, left: number) => `<image href="${brand.flat}" x="${left.toFixed(1)}" y="${logoTop.toFixed(1)}" width="${logoWidth.toFixed(1)}" height="${logoHeight.toFixed(1)}"/>`;
  const logos = `<g class="stc-logos" aria-label="Ward-Beck.ca · McCurdy Radio">${badge(WARD_BECK_BADGE, logoLeft)}${badge(MCCURDY_BADGE, logoLeft + logoWidth + gap)}</g>`;
  return `${rim}${screws}<g class="stc-ticks">${ticks}</g>${numbers(dial.numberRadius12, dial.numberSize12, 'stc-n12', 0)}${numbers(dial.numberRadius24, dial.numberSize24, 'stc-n24', 12)}<text class="stc-brand" y="${(dial.face * 0.3).toFixed(1)}" font-size="${(dial.face * 0.12).toFixed(1)}"></text>${logos}`;
}

/**
 * Gives a pointed hand, up: a long narrow taper from its base at the centre to its tip, a short tail behind (user,
 * 2026-12-17, the pictures of the Leitch clocks: "LEITCH pointy").
 */
function pointy(length: number, base: number, tail: number): string {
  return `${(-base).toFixed(2)},0 0,${(-length).toFixed(1)} ${base.toFixed(2)},0 ${(base * 0.75).toFixed(2)},${tail.toFixed(1)} ${(-base * 0.75).toFixed(2)},${tail.toFixed(1)}`;
}
/** Gives the three hands, pointing up (paintHands turns them): black hour and minute, the red second with its
 *  counterweight, a red cap on the black centre. */
export function handsHtml(dial: Dial): string {
  return `${handHtml(dial, 'h')}
    ${handHtml(dial, 'm')}
    ${handHtml(dial, 's')}
    ${pinHtml(dial)}`;
}
/** One hand of dial `d`: the hour (h), minute (m) or second (s) hand. Why: the desk clock stacks them apart (desk.ts). */
export function handHtml(dial: Dial, hand: 'h' | 'm' | 's'): string {
  const secondTail = dial.second * 0.3, counterweightWidth = dial.lineWidth * 1.3;
  // (data-len / data-tail / data-rim: the hand's tip and tail from the pin and the inside of the dial, for a hand that
  // falls off: mishaps.ts)
  const fall = (length: number, tail: number) => `data-len="${length}" data-tail="${tail.toFixed(1)}" data-rim="${(dial.face * 0.95).toFixed(1)}"`;
  if (hand === 'h') return `<g class="stc-hand stc-hour" data-stc-hand="h" ${fall(dial.hour, dial.hour * 0.22)}><polygon points="${pointy(dial.hour, dial.lineWidth * 3.4, dial.hour * 0.22)}"/></g>`;
  if (hand === 'm') return `<g class="stc-hand stc-min" data-stc-hand="m" ${fall(dial.minute, dial.minute * 0.16)}><polygon points="${pointy(dial.minute, dial.lineWidth * 2.7, dial.minute * 0.16)}"/></g>`;
  return `<g class="stc-hand stc-sec" data-stc-hand="s" ${fall(dial.second, secondTail)}><polygon points="${pointy(dial.second, dial.lineWidth * 1.9, secondTail)}"/><rect x="${(-counterweightWidth).toFixed(2)}" y="${(secondTail * 0.35).toFixed(2)}" width="${(counterweightWidth * 2).toFixed(2)}" height="${(secondTail * 0.65).toFixed(2)}" rx="${(counterweightWidth * 0.6).toFixed(2)}"/></g>`;
}
/** The pin the hands turn on and its red cap. */
export function pinHtml(dial: Dial): string {
  return `<circle class="stc-pin" r="${(dial.lineWidth * 2.6).toFixed(2)}"/><circle class="stc-cap" r="${(dial.lineWidth * 1).toFixed(2)}"/>`;
}

/** The two movements. */
export type Motor = 1 | 3;
/** The key of the motor of dial `face` (data-stc-motor). */
const motorKey = (face: string) => `xtm.clock.${face}.motor`;
/** Gives the motor of dial `face`: the kept pick, else `dflt`. */
export function motorOf(face: string, fallback: Motor): Motor {
  try { const saved = localStorage.getItem(motorKey(face)); return saved === '1' ? 1 : saved === '3' ? 3 : fallback; } catch { return fallback; }
}
/** Switches dial `face` between 1 and 3 motors, keeps it, and makes it catch up again. Why: a touch on the legend. */
export function toggleMotor(svg: SVGSVGElement): void {
  const face = svg.dataset.stcMotor!, now = motorOf(face, defaultMotorOf(svg));
  try { localStorage.setItem(motorKey(face), now === 3 ? '1' : '3'); } catch { /* storage blocked */ }
  const move = moves.get(svg);
  if (move) moves.set(svg, { ...move, start: -1 }); // a power-up from where the hands stand
}
/** Winds the hands again: the motors catch up from where the hands stand, as at power-up. Why: the WIND key (user,
 * 2026-12-19: "there should be a wind button"). */
export function wind(svg: SVGSVGElement): void {
  // pressed too often, the motors jam (mishaps.ts); jammed, WIND does nothing
  if (windPress(clockId(svg))) return;
  const move = moves.get(svg);
  if (move) moves.set(svg, { ...move, start: -1, unsettled: 0 });
}
/** The motor that dial `svg` has now (its kept pick, else its default). Why: the DIP switch shows it. */
export function motorNow(svg: SVGSVGElement): Motor {
  return motorOf(svg.dataset.stcMotor ?? '', defaultMotorOf(svg));
}
const defaultMotorOf = (svg: SVGSVGElement): Motor => (svg.dataset.stcMotorDefault === '1' ? 1 : 3);

/** Angles of the three hands, in degrees (they may run past 360 while catching up). */
interface Hands { hour: number; minute: number; second: number }
/** The field of each hand by its letter on the face (data-stc-hand: h, m, s). */
const HAND_FIELD = { h: 'hour', m: 'minute', s: 'second' } as const;
/**
 * One dial's movement: the catch-up's start (performance milliseconds; 0 locked, -1 asked for), where it began, the time it last
 * showed (seconds of 12 h) and when (performance milliseconds), the 1-motor's deficit (degrees of the second hand, fixed at the
 * start), when the hands last left the lock for a jump (0: at rest) and when they last locked.
 */
interface Move { start: number; from: Hands; last: number; lastMilliseconds: number; shown: Hands; motor: Motor; status: string; deficit: number; unsettled: number; lockedAt: number }
/** The movement of each dial. Why: each frame continues the catch-up where it is. */
const moves = new WeakMap<SVGSVGElement, Move>();

/** The 3-motor times: home to 12 (s), then slew (s). The 1-motor wind (s). */
const HOME = 2.2, SLEW = 2.0, WIND = 8.5;
/**
 * The watchdog (s): hands that jumps keep from resting for this long lock on the time at once, and follow further jumps
 * locked (as a slave clock's impulse correction) until the time has run quiet for REARM. Why: the user, 2026-12-18: "the
 * leitch clock reset sometimes gets stuck aligning its hands": with a time that jumps more often than a catch-up lasts,
 * the hands homed and slewed again and again and never came to rest.
 */
const WATCHDOG = 15, REARM = 10;
/** The seconds in 12 hours. */
const HALF_DAY = 43_200;
/** The power-up angles of a 3-motor clock: where its hands stood (they run back to 12 from here). From the mock-up. */
const PARKED: Hands = { hour: 220, minute: 540, second: 1080 };

/** Gives the hand angles of a time in seconds of 12 h. Why: the second hand's angle is the seconds' (it may step). */
const anglesOf = (time: number, second: number): Hands => ({ hour: (time / HALF_DAY) * 360, minute: ((time / 60) % 60) * 6, second: second * 6 });

/** The 1-motor's ease: steady to 97 % at 85 % of the time, then a slow settle (the train taking up its slack). */
function windEase(progress: number): number {
  if (progress >= 1) return 1;
  if (progress < 0.85) return (0.97 * progress) / 0.85;
  const settle = (progress - 0.85) / 0.15;
  return 0.97 + 0.03 * (1 - (1 - settle) * (1 - settle));
}

/**
 * Gives where the hands of `svg` stand at `ms` (performance time) for the target time `t` (seconds of 12 h, the second
 * hand at `sec`), moving it on: a first show or a jump starts a catch-up; a catch-up runs; else the hands are the time.
 */
function drive(svg: SVGSVGElement, time: number, second: number, milliseconds: number): Hands {
  const target = anglesOf(time, second), motor = motorOf(svg.dataset.stcMotor ?? '', defaultMotorOf(svg));
  let move = moves.get(svg);
  // A jump: the time is more than 2 s from where it should have run to since the last frame (by the frames' own clock,
  // so frames that stop, a tab hidden or a view parked, are no jump), the shorter way round 12.
  let jumped = false;
  if (move && move.start === 0) {
    const offset = Math.abs(time - (move.last + Math.max(0, milliseconds - move.lastMilliseconds) / 1000)) % HALF_DAY;
    jumped = Math.min(offset, HALF_DAY - offset) > 2;
  }
  // the watchdog: jumps that came while the hands were not yet at rest for long are followed locked
  if (jumped && move!.unsettled && (milliseconds - move!.unsettled) / 1000 > WATCHDOG) { jumped = false; move!.lockedAt = milliseconds; }
  if (!move || jumped || move.start === -1 || move.motor !== motor) {
    const from = !move ? (motor === 3 ? PARKED : { hour: target.hour - 1, minute: target.minute - 12, second: target.second - 720 }) : move.shown;
    // a jump keeps the time the hands left the lock; a power-up or a motor key is a fresh start
    const unsettled = jumped && move!.unsettled ? move!.unsettled : milliseconds;
    // the 1-motor's deficit: the degrees of the second hand behind, forward only (fixed: the time runs on under it)
    const deficit = (((target.second - from.second) % 21_600) + 21_600) % 21_600 || 0;
    move = { start: milliseconds, from, last: time, lastMilliseconds: milliseconds, shown: from, motor, status: '', deficit: deficit, unsettled, lockedAt: 0 };
    moves.set(svg, move);
  }
  move.last = time;
  move.lastMilliseconds = milliseconds;
  // the status lines of the user's mock-up (2026-12-17, gemini-code-1797553200043.html)
  let at: Hands = target, status = motor === 3 ? '3-MOTOR: LOCKED TO TIMECODE' : '1-MOTOR GEARED: LOCKED TO TIMECODE';
  const elapsed = (milliseconds - move.start) / 1000;
  // the watchdog: hands not at rest WATCHDOG s after they left the lock (jump after jump, or a start the frames' clock
  // never reaches) lock on the time now
  if (move.start > 0 && !(elapsed >= 0 && (milliseconds - move.unsettled) / 1000 < WATCHDOG)) { move.start = 0; move.lockedAt = milliseconds; }
  if (move.start > 0 && motor === 3) {
    if (elapsed < HOME) {
      // each hand back to its home at 12, the shortest way down from where it stands
      const progress = elapsed / HOME, back = (angle: number) => (((angle % 360) + 360) % 360 || 360) * (1 - progress);
      at = { hour: back(move.from.hour), minute: back(move.from.minute), second: back(move.from.second) };
      status = '3-MOTOR: HOMING TO 12:00 TDC...';
    } else if (elapsed < HOME + SLEW) {
      const progress = (elapsed - HOME) / SLEW, eased = 1 - (1 - progress) * (1 - progress);
      at = { hour: target.hour * eased, minute: target.minute * eased, second: target.second * eased };
      status = '3-MOTOR: SLEWING TO TIMECODE...';
    } else { move.start = 0; move.lockedAt = milliseconds; }
  } else if (move.start > 0 && motor === 1) {
    if (elapsed < WIND) {
      // the train winds forward: its deficit, in the train's ratio, from where it stood
      const lag = move.deficit * (1 - windEase(elapsed / WIND));
      at = { hour: target.hour - lag / 720, minute: target.minute - lag / 60, second: target.second - lag };
      status = '1-MOTOR GEARED: WINDING TO TIME...';
    } else { move.start = 0; move.lockedAt = milliseconds; }
  }
  // at rest: quiet for REARM after the last lock, the next jump catches up again as the motors do
  if (move.start === 0 && move.unsettled && move.lockedAt && (milliseconds - move.lockedAt) / 1000 > REARM) move.unsettled = 0;
  move.shown = at;
  move.status = status;
  return at;
}

/** The id of the clock of dial `svg`: its module's (data-stc), else the dial's. Why: the top screw, WIND and the
 *  faults go by the clock. */
const clockId = (svg: SVGSVGElement) => svg.closest<HTMLElement>('.stc-mod')?.dataset.stc ?? svg.dataset.stcDial ?? '';
/** Where the hands of each dial stood when its fault began. */
const stuckOf = new WeakMap<SVGSVGElement, { at: number; hands: Hands }>();

/** The brands whose dials wear the two logos instead of a word. */
const LOGO_BRANDS = new Set(['WBS', 'BWB', 'WARD-BECK', 'MR', 'MCCURDY']);

/** The brand printed on a dial: the theme's (--mod-brand: LEITCH, WBS, MXL …). Why: the dial wears the brand of the faces. */
let brandFor = '', brandWas = 'WBS';
function brand(): string {
  // read again only when the theme changes (the body's classes), not each frame
  if (document.body.className === brandFor) return brandWas;
  brandFor = document.body.className;
  brandWas = getComputedStyle(document.body).getPropertyValue('--mod-brand').trim().replace(/^['"]|['"]$/g, '') || 'WBS';
  return brandWas;
}

/** The key of the hand mode of face `id`: STEP (the second hand moves on the second) or SMOOTH. */
const modeKey = (id: string) => `xtm.clock.${id}.hands`;
/** True when the hands of face `id` sweep; false (the default) when the second hand steps (user, 2026-12-17: "these
 *  pointy ones MOVE on the second and are not smooth"). */
export function smooth(id: string): boolean {
  try { return localStorage.getItem(modeKey(id)) === 'smooth'; } catch { return false; }
}
/** Steps face `id` between STEP and SMOOTH and keeps it. Why: a touch on the dial. */
export function toggleSmooth(id: string): void {
  try { localStorage.setItem(modeKey(id), smooth(id) ? 'step' : 'smooth'); } catch { /* storage blocked */ }
}

/** Turns the hands of every dial in `root` (the faces carry data-stc-dial with their zone's face id). Each frame: smooth. */
export function paintHands(root: Element, zoneOfFace: (id: string) => string, wallNow = Date.now()): void {
  // Each clock reads its own assigned source via clockWall (COMPUTER, CLK-1 MASTER, or patched LTC timecode).
  const now = wallNow;
  root.querySelectorAll<SVGSVGElement>('svg[data-stc-dial]').forEach((svg) => {
    const wallTime = clockWall(svg.closest<HTMLElement>('.stc-mod')?.dataset.stc ?? svg.dataset.stcDial!, zoneOfFace(svg.dataset.stcDial!), now);
    // STEP: the second hand jumps to each second and rests (a slave clock on its pulse); SMOOTH: it sweeps.
    const second = smooth(svg.dataset.stcDial!) ? wallTime.seconds + wallTime.milliseconds / 1000 : wallTime.seconds;
    const at = drive(svg, (wallTime.hours % 12) * 3600 + wallTime.minutes * 60 + second, second, performance.now());
    // the programmed jitter (mishaps.ts), while locked: the stepped second hand rings
    if (moves.get(svg)?.start === 0 && !smooth(svg.dataset.stcDial!)) at.second += ring(wallTime.milliseconds);
    // a fault (a hit on the top screw, WIND too often): where each hand stands, from where they stood when it began
    const id = clockId(svg), fault = faultOf(id, now);
    let stuck = stuckOf.get(svg);
    if (fault && stuck?.at !== fault.at) stuckOf.set(svg, (stuck = { at: fault.at, hands: { ...(moves.get(svg)?.shown ?? at) } }));
    const turn = (hand: 'h' | 'm' | 's', degrees: number) => {
      // a clock whose hands are stacked in layers (the desk clock: data-stc-hand-scope) turns every copy of each hand
      const all = (svg.closest('[data-stc-hand-scope]') ?? svg).querySelectorAll<SVGGElement>(`[data-stc-hand="${hand}"]`), firstHand = all[0];
      if (!firstHand) return;
      const arm = fault && stuck ? faultArm(id, fault, hand, now, degrees, stuck.hands[HAND_FIELD[hand]], +(firstHand.dataset.len ?? 0), +(firstHand.dataset.tail ?? 0), +(firstHand.dataset.rim ?? 0)) : null;
      const transform = arm ? `translate(${arm.across.toFixed(2)} ${arm.down.toFixed(2)}) rotate(${arm.turn.toFixed(2)})` : `rotate(${degrees.toFixed(2)})`;
      all.forEach((handCopy) => handCopy.setAttribute('transform', transform));
    };
    turn('h', at.hour);
    turn('m', at.minute);
    turn('s', at.second);
    if (svg.closest('.stc-mod')) paintBlink(svg.closest('.stc-mod')!, fault, now);
    // the status line under the clock (no series legend on the dial: user, 2026-12-17 "cut this away"); the LTC (Linear Timecode) SYNC
    // readout and its lamp, lit for the first half of each second
    const move = moves.get(svg);
    const module = svg.closest('.stc-mod');
    const statusElement = module?.querySelector('[data-stc-status]');
    const said = fault ? statusOf(fault, now) : move?.status;
    if (statusElement && said !== undefined && statusElement.textContent !== said) statusElement.textContent = said;
    const sync = module?.querySelector('[data-stc-sync]');
    const pad = (value: number) => String(value).padStart(2, '0');
    const syncText = `LTC SYNC: ${pad(wallTime.hours)}:${pad(wallTime.minutes)}:${pad(wallTime.seconds)}`;
    if (sync && sync.textContent !== syncText) sync.textContent = syncText;
    module?.querySelector('.stc-sync-lamp')?.classList.toggle('lit', wallTime.milliseconds < 500);
    const zoneElement = svg.querySelector('.stc-zone');
    if (zoneElement && zoneElement.textContent !== wallTime.name) zoneElement.textContent = wallTime.name;
    // (the brand is on the dial; the desk clock's dial is a layer of its own behind its hands: desk.ts)
    const name = brand();
    // the logos for the Ward-Beck and McCurdy looks; a look of another maker keeps its word on the dial
    const word = !LOGO_BRANDS.has(name.toUpperCase());
    (module ?? svg).querySelectorAll('.stc-brand').forEach((brandElement) => { const text = word ? name : ''; if (brandElement.textContent !== text) brandElement.textContent = text; });
    (module ?? svg).querySelectorAll<SVGGElement>('.stc-logos').forEach((logos) => { const display = word ? 'none' : ''; if (logos.style.display !== display) logos.style.display = display; });
  });
}

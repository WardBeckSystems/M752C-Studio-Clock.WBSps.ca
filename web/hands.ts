/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The dial of a hand clock: the minute ticks, 1-12 in black, 13-24 in red within them, and the hands, which sweep
 * smoothly (user, 2026-12-17: "SMOOTH HANDS"). The analog face (M752C-A) and the desk clock (M752C-D) draw it, each at
 * its own size. The hands are pointed, as the Leitch clocks' (user, 2026-12-17), and the second hand steps on each second
 * (STEP, the default) or sweeps (SMOOTH): a touch on the dial switches it.
 *
 * The hands are driven as a Leitch slave clock's (user, 2026-12-17, his mock-up of the two mechanisms: "this is how the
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

import { masterOffsetMilliseconds } from './clk1';
import { WBS_LOGO, MCCURDY_LOGO } from './logos';
import { clockWall } from './rear';
import { wall } from './zone';
import { windPress, faultOf, faultArm, statusOf, paintBlink, ring } from './mishaps';

/** The sizes of one dial: the radius of the face, of the numbers, of the hands. */
export interface Dial { face: number; tick: number; n12: number; f12: number; n24: number; f24: number; hour: number; min: number; sec: number; w: number }

/**
 * The number of each dial's gradients, by the dial's sizes. Why: two dials on one page must not share an id, and one dial
 * drawn again keeps its ids: with a new id at each draw, the rack's patch saw a new module each time and built it again
 * (XTM#178, 2026-12-18: the analog and desk clocks were rebuilt at each draw, losing focus and an open board).
 */
const glowOf = new Map<string, number>();
/** Gives the dial (ticks and numbers) of radius `d.face`, centre 0,0: the off-white face lit from its rim (the cold
 *  light behind the dial, a faint blue), the ticks, the numbers, the brand and the motor legend. */
export function dialHtml(d: Dial): string {
  const key = JSON.stringify(d);
  const glowN = glowOf.get(key) ?? glowOf.set(key, glowOf.size + 1).get(key)!;
  const g = `stcRim${glowN}`;
  const face = `stcFace${glowN}`;
  const rim = `<defs><radialGradient id="${face}" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#f7f7f5"/><stop offset="82%" stop-color="#e8e8e4"/><stop offset="100%" stop-color="#d5d6d1"/></radialGradient><radialGradient id="${g}" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="78%" stop-color="#d8f0ff" stop-opacity="0.14"/><stop offset="100%" stop-color="#9fd4f5" stop-opacity="0.34"/></radialGradient></defs><circle r="${d.face}" fill="url(#${face})"/><circle r="${d.face}" fill="url(#${g})" class="stc-rim"/>`;
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180, five = i % 5 === 0, r1 = five ? d.tick - d.face * 0.11 : d.tick - d.face * 0.05;
    return `<line x1="${(r1 * Math.sin(a)).toFixed(2)}" y1="${(-r1 * Math.cos(a)).toFixed(2)}" x2="${(d.tick * Math.sin(a)).toFixed(2)}" y2="${(-d.tick * Math.cos(a)).toFixed(2)}" stroke-width="${(five ? d.w * 1.6 : d.w * 0.7).toFixed(2)}"/>`;
  }).join('');
  const nums = (r: number, f: number, cls: string, add: number) => Array.from({ length: 12 }, (_, i) => {
    const n = i + 1, a = (n * 30 * Math.PI) / 180;
    return `<text class="${cls}" x="${(r * Math.sin(a)).toFixed(1)}" y="${(-r * Math.cos(a)).toFixed(1)}" font-size="${f}">${n + add}</text>`;
  }).join('');
  // the four screws round the centre, as on the Leitch dials (user, 2026-12-17: "i even want the 4 screws in the middle");
  // Robertson, a square socket (user, 2026-12-19: "these screws should be robertson")
  const sc = (x: number, y: number) => `<g class="stc-screw" transform="translate(${(x * d.face).toFixed(1)} ${(y * d.face).toFixed(1)}) scale(${(d.face / 93).toFixed(3)})"><circle r="2.4" fill="#9a9da2"/><circle r="2" fill="#dfe1e4" stroke="#6c7075" stroke-width="0.3"/><rect x="-0.75" y="-0.75" width="1.5" height="1.5" fill="#45484c" transform="rotate(20)"/></g>`;
  const screws = sc(-0.245, -0.28) + sc(0.245, -0.28) + sc(-0.245, 0.226) + sc(0.245, 0.226);
  // the brand under the centre, as LEITCH is printed on its dials: the WBS and McCurdy Radio logos side by side
  // (user, 2026-12-19: "the WBS logos and the Mccurdy Radio logos should be on the clocks"), or the look's own word
  // (LEITCH, MXL, APK: paintHands shows the one or the other)
  const lh = d.face * 0.11, ww = lh * (83 / 28), mw = lh * (860 / 410), gap = lh * 0.35, x0 = -(ww + gap + mw) / 2, ly = d.face * 0.34 - lh / 2;
  const logos = `<g class="stc-logos" aria-label="Ward-Beck Systems · McCurdy Radio"><svg x="${x0.toFixed(1)}" y="${ly.toFixed(1)}" width="${ww.toFixed(1)}" height="${lh.toFixed(1)}" viewBox="${WBS_LOGO.viewBox}">${WBS_LOGO.body}</svg><svg x="${(x0 + ww + gap).toFixed(1)}" y="${ly.toFixed(1)}" width="${mw.toFixed(1)}" height="${lh.toFixed(1)}" viewBox="${MCCURDY_LOGO.viewBox}">${MCCURDY_LOGO.body(`stcMc${glowN}`)}</svg></g>`;
  return `${rim}${screws}<g class="stc-ticks">${ticks}</g>${nums(d.n12, d.f12, 'stc-n12', 0)}${nums(d.n24, d.f24, 'stc-n24', 12)}<text class="stc-brand" y="${(d.face * 0.3).toFixed(1)}" font-size="${(d.face * 0.12).toFixed(1)}"></text>${logos}`;
}

/**
 * Gives a pointed hand, up: a long narrow taper from its base at the centre to its tip, a short tail behind (user,
 * 2026-12-17, the pictures of the Leitch clocks: "LEITCH pointy").
 */
function pointy(len: number, base: number, tail: number): string {
  return `${(-base).toFixed(2)},0 0,${(-len).toFixed(1)} ${base.toFixed(2)},0 ${(base * 0.75).toFixed(2)},${tail.toFixed(1)} ${(-base * 0.75).toFixed(2)},${tail.toFixed(1)}`;
}
/** Gives the three hands, pointing up (paintHands turns them): black hour and minute, the red second with its
 *  counterweight, a red cap on the black centre. */
export function handsHtml(d: Dial): string {
  return `${handHtml(d, 'h')}
    ${handHtml(d, 'm')}
    ${handHtml(d, 's')}
    ${pinHtml(d)}`;
}
/** One hand of dial `d`: the hour (h), minute (m) or second (s) hand. Why: the desk clock stacks them apart (desk.ts). */
export function handHtml(d: Dial, k: 'h' | 'm' | 's'): string {
  const t = d.sec * 0.3, cw = d.w * 1.3;
  // (data-len / data-tail / data-rim: the hand's tip and tail from the pin and the inside of the dial, for a hand that
  // falls off: mishaps.ts)
  const fall = (len: number, tail: number) => `data-len="${len}" data-tail="${tail.toFixed(1)}" data-rim="${(d.face * 0.95).toFixed(1)}"`;
  if (k === 'h') return `<g class="stc-hand stc-hour" data-stc-hand="h" ${fall(d.hour, d.hour * 0.22)}><polygon points="${pointy(d.hour, d.w * 3.4, d.hour * 0.22)}"/></g>`;
  if (k === 'm') return `<g class="stc-hand stc-min" data-stc-hand="m" ${fall(d.min, d.min * 0.16)}><polygon points="${pointy(d.min, d.w * 2.7, d.min * 0.16)}"/></g>`;
  return `<g class="stc-hand stc-sec" data-stc-hand="s" ${fall(d.sec, t)}><polygon points="${pointy(d.sec, d.w * 1.9, t)}"/><rect x="${(-cw).toFixed(2)}" y="${(t * 0.35).toFixed(2)}" width="${(cw * 2).toFixed(2)}" height="${(t * 0.65).toFixed(2)}" rx="${(cw * 0.6).toFixed(2)}"/></g>`;
}
/** The pin the hands turn on and its red cap. */
export function pinHtml(d: Dial): string {
  return `<circle class="stc-pin" r="${(d.w * 2.6).toFixed(2)}"/><circle class="stc-cap" r="${(d.w * 1).toFixed(2)}"/>`;
}

/** The two movements. */
export type Motor = 1 | 3;
/** The key of the motor of dial `face` (data-stc-motor). */
const motorKey = (face: string) => `xtm.clock.${face}.motor`;
/** Gives the motor of dial `face`: the kept pick, else `dflt`. */
export function motorOf(face: string, dflt: Motor): Motor {
  try { const v = localStorage.getItem(motorKey(face)); return v === '1' ? 1 : v === '3' ? 3 : dflt; } catch { return dflt; }
}
/** Switches dial `face` between 1 and 3 motors, keeps it, and makes it catch up again. Why: a touch on the legend. */
export function toggleMotor(svg: SVGSVGElement): void {
  const face = svg.dataset.stcMotor!, now = motorOf(face, dfltOf(svg));
  try { localStorage.setItem(motorKey(face), now === 3 ? '1' : '3'); } catch { /* storage blocked */ }
  const m = moves.get(svg);
  if (m) moves.set(svg, { ...m, start: -1 }); // a power-up from where the hands stand
}
/** Winds the hands again: the motors catch up from where the hands stand, as at power-up. Why: the WIND key (user,
 * 2026-12-19: "there should be a wind button"). */
export function wind(svg: SVGSVGElement): void {
  // pressed too often, the motors jam (mishaps.ts); jammed, WIND does nothing
  if (windPress(clockId(svg))) return;
  const m = moves.get(svg);
  if (m) moves.set(svg, { ...m, start: -1, unsettled: 0 });
}
/** The motor that dial `svg` has now (its kept pick, else its default). Why: the DIP switch shows it. */
export function motorNow(svg: SVGSVGElement): Motor {
  return motorOf(svg.dataset.stcMotor ?? '', dfltOf(svg));
}
const dfltOf = (svg: SVGSVGElement): Motor => (svg.dataset.stcMotorDefault === '1' ? 1 : 3);

/** Angles of the three hands, in degrees (they may run past 360 while catching up). */
interface Hands { h: number; m: number; s: number }
/**
 * One dial's movement: the catch-up's start (performance ms; 0 locked, -1 asked for), where it began, the time it last
 * showed (seconds of 12 h) and when (performance ms), the 1-motor's deficit (degrees of the second hand, fixed at the
 * start), when the hands last left the lock for a jump (0: at rest) and when they last locked.
 */
interface Move { start: number; from: Hands; last: number; lastMs: number; shown: Hands; motor: Motor; status: string; def: number; unsettled: number; lockedAt: number }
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
const PARKED: Hands = { h: 220, m: 540, s: 1080 };

/** Gives the hand angles of a time in seconds of 12 h. Why: the second hand's angle is the seconds' (it may step). */
const anglesOf = (t: number, sec: number): Hands => ({ h: (t / HALF_DAY) * 360, m: ((t / 60) % 60) * 6, s: sec * 6 });

/** The 1-motor's ease: steady to 97 % at 85 % of the time, then a slow settle (the train taking up its slack). */
function windEase(p: number): number {
  if (p >= 1) return 1;
  if (p < 0.85) return (0.97 * p) / 0.85;
  const q = (p - 0.85) / 0.15;
  return 0.97 + 0.03 * (1 - (1 - q) * (1 - q));
}

/**
 * Gives where the hands of `svg` stand at `ms` (performance time) for the target time `t` (seconds of 12 h, the second
 * hand at `sec`), moving it on: a first show or a jump starts a catch-up; a catch-up runs; else the hands are the time.
 */
function drive(svg: SVGSVGElement, t: number, sec: number, ms: number): Hands {
  const target = anglesOf(t, sec), motor = motorOf(svg.dataset.stcMotor ?? '', dfltOf(svg));
  let m = moves.get(svg);
  // A jump: the time is more than 2 s from where it should have run to since the last frame (by the frames' own clock,
  // so frames that stop, a tab hidden or a view parked, are no jump), the shorter way round 12.
  let jumped = false;
  if (m && m.start === 0) {
    const off = Math.abs(t - (m.last + Math.max(0, ms - m.lastMs) / 1000)) % HALF_DAY;
    jumped = Math.min(off, HALF_DAY - off) > 2;
  }
  // the watchdog: jumps that came while the hands were not yet at rest for long are followed locked
  if (jumped && m!.unsettled && (ms - m!.unsettled) / 1000 > WATCHDOG) { jumped = false; m!.lockedAt = ms; }
  if (!m || jumped || m.start === -1 || m.motor !== motor) {
    const from = !m ? (motor === 3 ? PARKED : { h: target.h - 1, m: target.m - 12, s: target.s - 720 }) : m.shown;
    // a jump keeps the time the hands left the lock; a power-up or a motor key is a fresh start
    const unsettled = jumped && m!.unsettled ? m!.unsettled : ms;
    // the 1-motor's deficit: the degrees of the second hand behind, forward only (fixed: the time runs on under it)
    const def = (((target.s - from.s) % 21_600) + 21_600) % 21_600 || 0;
    m = { start: ms, from, last: t, lastMs: ms, shown: from, motor, status: '', def, unsettled, lockedAt: 0 };
    moves.set(svg, m);
  }
  m.last = t;
  m.lastMs = ms;
  // the status lines of the user's mock-up (2026-12-17, gemini-code-1797553200043.html)
  let at: Hands = target, status = motor === 3 ? '3-MOTOR: LOCKED TO TIMECODE' : '1-MOTOR GEARED: LOCKED TO TIMECODE';
  const e = (ms - m.start) / 1000;
  // the watchdog: hands not at rest WATCHDOG s after they left the lock (jump after jump, or a start the frames' clock
  // never reaches) lock on the time now
  if (m.start > 0 && !(e >= 0 && (ms - m.unsettled) / 1000 < WATCHDOG)) { m.start = 0; m.lockedAt = ms; }
  if (m.start > 0 && motor === 3) {
    if (e < HOME) {
      // each hand back to its home at 12, the shortest way down from where it stands
      const p = e / HOME, back = (a: number) => (((a % 360) + 360) % 360 || 360) * (1 - p);
      at = { h: back(m.from.h), m: back(m.from.m), s: back(m.from.s) };
      status = '3-MOTOR: HOMING TO 12:00 TDC...';
    } else if (e < HOME + SLEW) {
      const p = (e - HOME) / SLEW, k = 1 - (1 - p) * (1 - p);
      at = { h: target.h * k, m: target.m * k, s: target.s * k };
      status = '3-MOTOR: SLEWING TO TIMECODE...';
    } else { m.start = 0; m.lockedAt = ms; }
  } else if (m.start > 0 && motor === 1) {
    if (e < WIND) {
      // the train winds forward: its deficit, in the train's ratio, from where it stood
      const lag = m.def * (1 - windEase(e / WIND));
      at = { h: target.h - lag / 720, m: target.m - lag / 60, s: target.s - lag };
      status = '1-MOTOR GEARED: WINDING TO TIME...';
    } else { m.start = 0; m.lockedAt = ms; }
  }
  // at rest: quiet for REARM after the last lock, the next jump catches up again as the motors do
  if (m.start === 0 && m.unsettled && m.lockedAt && (ms - m.lockedAt) / 1000 > REARM) m.unsettled = 0;
  m.shown = at;
  m.status = status;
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
  // the analog clocks are slaves of the CLK-1 master (clk1.ts): its HOLD, 2X and 5X move them
  const now = wallNow + masterOffsetMilliseconds(wallNow);
  root.querySelectorAll<SVGSVGElement>('svg[data-stc-dial]').forEach((svg) => {
    const w = clockWall(svg.closest<HTMLElement>('.stc-mod')?.dataset.stc ?? svg.dataset.stcDial!, zoneOfFace(svg.dataset.stcDial!), now);
    // STEP: the second hand jumps to each second and rests (a slave clock on its pulse); SMOOTH: it sweeps.
    const sec = smooth(svg.dataset.stcDial!) ? w.seconds + w.milliseconds / 1000 : w.seconds;
    const at = drive(svg, (w.hours % 12) * 3600 + w.minutes * 60 + sec, sec, performance.now());
    // the programmed jitter (mishaps.ts), while locked: the stepped second hand rings
    if (moves.get(svg)?.start === 0 && !smooth(svg.dataset.stcDial!)) at.s += ring(w.milliseconds);
    // a fault (a hit on the top screw, WIND too often): where each hand stands, from where they stood when it began
    const id = clockId(svg), f = faultOf(id, now);
    let stuck = stuckOf.get(svg);
    if (f && stuck?.at !== f.at) stuckOf.set(svg, (stuck = { at: f.at, hands: { ...(moves.get(svg)?.shown ?? at) } }));
    const turn = (k: 'h' | 'm' | 's', deg: number) => {
      // a clock whose hands are stacked in layers (the desk clock: data-stc-hand-scope) turns every copy of each hand
      const all = (svg.closest('[data-stc-hand-scope]') ?? svg).querySelectorAll<SVGGElement>(`[data-stc-hand="${k}"]`), g = all[0];
      if (!g) return;
      const a = f && stuck ? faultArm(id, f, k, now, deg, stuck.hands[k], +(g.dataset.len ?? 0), +(g.dataset.tail ?? 0), +(g.dataset.rim ?? 0)) : null;
      const tf = a ? `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) rotate(${a.r.toFixed(2)})` : `rotate(${deg.toFixed(2)})`;
      all.forEach((x) => x.setAttribute('transform', tf));
    };
    turn('h', at.h);
    turn('m', at.m);
    turn('s', at.s);
    if (svg.closest('.stc-mod')) paintBlink(svg.closest('.stc-mod')!, f, now);
    // the status line under the clock (no series legend on the dial: user, 2026-12-17 "cut this away"); the LTC SYNC
    // readout and its lamp, lit for the first half of each second
    const mv = moves.get(svg);
    const mod = svg.closest('.stc-mod');
    const st = mod?.querySelector('[data-stc-status]');
    const said = f ? statusOf(f, now) : mv?.status;
    if (st && said !== undefined && st.textContent !== said) st.textContent = said;
    const sync = mod?.querySelector('[data-stc-sync]');
    const pad = (n: number) => String(n).padStart(2, '0');
    const txt = `LTC SYNC: ${pad(w.hours)}:${pad(w.minutes)}:${pad(w.seconds)}`;
    if (sync && sync.textContent !== txt) sync.textContent = txt;
    mod?.querySelector('.stc-sync-lamp')?.classList.toggle('lit', w.milliseconds < 500);
    const z = svg.querySelector('.stc-zone');
    if (z && z.textContent !== w.name) z.textContent = w.name;
    // (the brand is on the dial; the desk clock's dial is a layer of its own behind its hands: desk.ts)
    const name = brand();
    // the logos for the Ward-Beck and McCurdy looks; a look of another maker keeps its word on the dial
    const word = !LOGO_BRANDS.has(name.toUpperCase());
    (mod ?? svg).querySelectorAll('.stc-brand').forEach((b) => { const t = word ? name : ''; if (b.textContent !== t) b.textContent = t; });
    (mod ?? svg).querySelectorAll<SVGGElement>('.stc-logos').forEach((g) => { const v = word ? 'none' : ''; if (g.style.display !== v) g.style.display = v; });
  });
}

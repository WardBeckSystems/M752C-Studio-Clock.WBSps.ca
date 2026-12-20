/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-K, the McCurdy MASTER CLOCK CLK-1 (user, 2026-12-19: "mccurdy.ca vintage clock", with the data sheet): a
 * 12-inch pulse clock with the master clock's electronics inside and a small control apron below it. 2 wide.
 *
 * The face as on the sheet: a grey round case, a white dial, bold upright numerals, a bar at each minute (heavy at the
 * hours), broad black hour and minute hands, a thin black second hand that STEPS once a second (the master sends one
 * alternating 12-volt pulse a second), "WESTERN GERMANY" at six. The maker's mark on the dial is McCurdy's.
 *
 * The apron (the sheet's OPERATIONAL CONTROLS):
 *   AC     a lamp: power present and the batteries charging (lit unless OFF)
 *   Ø      each push resets the counter circuit (the clock steps on the second again, fine tuning); it also ends 5X
 *   HOLD   all clocks stop at the next second; a lamp in the key confirms the hold (push again to run)
 *   2X     all clocks at twice speed while it is held, normal when it is let go
 *   5X     HOLD and 2X down together: five times speed, until Ø
 *   OFF    a switch: the system shut off (the clocks stop, the battery is kept)
 * With these the operator sets the clocks: HOLD when they are ahead, 2X or 5X when they are behind.
 *
 * Kept in this browser (localStorage): how far the clocks are from the time of day, and the switches.
 *
 * Why a separate file: one face, one file. index.ts puts it in the `LEITCH CLOCKS` buckets after the parliamentary clock.
 */

import { MCCURDY_LOGO } from './logos';

const STORAGE_KEY = 'wbs-m752c-k';
/** The centre of the dial in the SVG (Scalable Vector Graphics) (viewBox 0 0 600 740). */
const CENTRE = 300;

/** The state of the master clock. `shown` is the time the clocks show (seconds of the day) at `stamp` (milliseconds). */
interface MasterState { shown: number; stamp: number; hold: boolean; fiveTimes: boolean; off: boolean }
/** Whether 2X is held down now (a push key: never kept). */
let twiceHeld = false;

/** Seconds of the day of the local time at `now` (milliseconds). */
const timeOfDay = (now: number) => { const date = new Date(now); return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds() + date.getMilliseconds() / 1000; };

const state: MasterState = (() => {
  const now = Date.now();
  const fresh: MasterState = { shown: timeOfDay(now), stamp: now, hold: false, fiveTimes: false, off: false };
  try {
    const kept = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') as (MasterState & { offset?: number }) | null;
    if (!kept) return fresh;
    // the clocks ran on (or stood) while the page was closed: never resume a runaway 5X fast-wind across reloads
    const stood = kept.hold || kept.off;
    const rate = stood ? 0 : 1;
    return { ...fresh, ...kept, fiveTimes: false, shown: (kept.shown + ((now - kept.stamp) / 1000) * rate) % 86400, stamp: now };
  } catch { return fresh; }
})();
const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ } };

/** The speed of the clocks now: 0 (held or off), 1, 2 (2X held) or 5 (5X). */
const speed = () => (state.off ? 0 : state.fiveTimes ? 5 : state.hold ? 0 : twiceHeld ? 2 : 1);

/** Brings `shown` up to `now` at the speed until now. Why: each key changes the speed from that moment. */
function advance(now: number): void {
  state.shown = (state.shown + ((now - state.stamp) / 1000) * speed()) % 86400;
  state.stamp = now;
}

/**
 * How far the clocks the master drives are from the time of day, in milliseconds (− behind, + ahead), at `now`. The Leitch
 * analog clocks (hands.ts paintHands: the studio, desk and wall clocks) are its slaves, as the Leitch precision impulse
 * clocks were on an impulse master (user, 2026-12-19: "this needs to be on the thing with Leitch", with the Leitch
 * impulse clock's advertisement): HOLD, 2X and 5X move them all.
 */
export function masterOffsetMilliseconds(now = Date.now()): number {
  advance(now);
  let offset = state.shown - timeOfDay(now);
  // the nearest way round the day (a master an hour behind at midnight is not 23 hours ahead)
  if (offset > 43200) offset -= 86400;
  if (offset < -43200) offset += 86400;
  return offset * 1000;
}

/** The line under the master: how its slaves (the Leitch analog clocks) stand against the time of day. */
function slaveWords(): string {
  const seconds = Math.round(masterOffsetMilliseconds() / 1000);
  const amount = Math.abs(seconds), words = amount >= 3600 ? `${Math.floor(amount / 3600)} h ${Math.floor((amount % 3600) / 60)} min` : amount >= 60 ? `${Math.floor(amount / 60)} min ${amount % 60} s` : `${amount} s`;
  return `DRIVES THE LEITCH CLOCKS · ${seconds === 0 ? 'ON TIME' : `${words} ${seconds < 0 ? 'BEHIND' : 'AHEAD'}`}`;
}

/** Gives the HTML (HyperText Markup Language) of the M752C-K module. */
export function clk1Html(): string {
  const bars = Array.from({ length: 60 }, (_, index) => {
    const hour = index % 5 === 0;
    return `<rect x="${hour ? 295 : 297.5}" y="${hour ? 58 : 60}" width="${hour ? 10 : 5}" height="${hour ? 26 : 18}" transform="rotate(${index * 6} ${CENTRE} ${CENTRE})"/>`;
  }).join('');
  const numerals = Array.from({ length: 12 }, (_, index) => {
    const number = index || 12, angle = (index * Math.PI) / 6, radius = 186;
    const horizontal = CENTRE + Math.sin(angle) * radius, vertical = CENTRE - Math.cos(angle) * radius;
    return `<text x="${horizontal.toFixed(1)}" y="${vertical.toFixed(1)}">${number}</text>`;
  }).join('');
  const key = (name: string, label: string, tip: string, lamp = false) =>
    `<g class="stc-clk-key" data-clk-key="${name}" role="button" tabindex="0" aria-label="${label}"><title>${tip}</title><rect x="-22" y="-24" width="44" height="48" rx="3" class="stc-clk-cap"/>${lamp ? '<circle cy="-8" r="5.5" class="stc-clk-lamp"/>' : ''}</g>`;
  return `<section class="wbs-mod stc-mod stc-clk" data-rack-units="2" style="--rack-units:2" data-stc="m752c-k" aria-label="M752C-K McCurdy master clock CLK-1" title="M752C-K: the McCurdy master clock CLK-1. HOLD stops the clocks, 2X (held) runs them twice as fast, HOLD + 2X five times, Ø back to normal">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="CLK-1">M752C-K</span></div>
    <div class="stc-face"><svg viewBox="0 0 600 740" role="img" aria-label="McCurdy CLK-1 master clock" data-clk-dial>
      <defs>
        <radialGradient id="stcClkCase" cx="45%" cy="40%" r="62%"><stop offset="0%" stop-color="#b9bec3"/><stop offset="70%" stop-color="#8d9399"/><stop offset="100%" stop-color="#5d6268"/></radialGradient>
        <radialGradient id="stcClkDial" cx="45%" cy="40%" r="65%"><stop offset="0%" stop-color="#ffffff"/><stop offset="80%" stop-color="#f3f3ef"/><stop offset="100%" stop-color="#dcdcd6"/></radialGradient>
        <linearGradient id="stcClkApron" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b4048"/><stop offset="100%" stop-color="#1c1f24"/></linearGradient>
        <symbol id="stcClkLogo" viewBox="${MCCURDY_LOGO.viewBox}">${MCCURDY_LOGO.body('stcClkLogoFill')}</symbol>
      </defs>
      <path d="M118 540 L482 540 L452 690 Q448 702 434 702 L166 702 Q152 702 148 690 Z" fill="url(#stcClkApron)" stroke="#111" stroke-width="2"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="292" fill="url(#stcClkCase)" stroke="#4a4f55" stroke-width="3"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="270" fill="#6f747a"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="262" fill="url(#stcClkDial)"/>
      <g class="stc-clk-bars" fill="#141414">${bars}</g>
      <g class="stc-clk-numerals" fill="#141414" font-family="'Futura', 'Century Gothic', 'Avenir Next', 'Helvetica Neue', Arial, sans-serif" font-weight="700" font-size="62" text-anchor="middle" dominant-baseline="central">${numerals}</g>
      <use href="#stcClkLogo" x="262" y="370" width="76" height="36"/>
      <text x="${CENTRE}" y="432" class="stc-clk-made">WESTERN GERMANY</text>
      <g data-clk-hand="hour"><path d="M288 330 L292 168 Q300 150 308 168 L312 330 Z" fill="#111"/></g>
      <g data-clk-hand="minute"><path d="M291 336 L294 92 Q300 78 306 92 L309 336 Z" fill="#111"/></g>
      <g data-clk-hand="second"><rect x="297.6" y="74" width="4.8" height="300" fill="#141414"/><circle cx="${CENTRE}" cy="352" r="11" fill="#141414"/></g>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="15" fill="#111"/><circle cx="${CENTRE}" cy="${CENTRE}" r="4" fill="#777"/>
      <ellipse cx="230" cy="170" rx="150" ry="70" transform="rotate(-30 230 170)" fill="#fff" opacity="0.10"/>
      <g class="stc-clk-apron">
        <text x="162" y="642" class="stc-clk-silk">AC</text><circle cx="168" cy="612" r="6" class="stc-clk-ac"/>
        <g transform="translate(222 624)">${key('phase', 'Ø', 'Ø: resets the counter (the clocks step on the second again); ends 5X')}</g>
        <g transform="translate(300 624)">${key('hold', 'HOLD', 'HOLD: all clocks stop at the next second (the lamp confirms); push again to run', true)}</g>
        <g transform="translate(378 624)">${key('twice', '2X', '2X: twice speed while held. With HOLD down: five times speed, until Ø')}</g>
        <g class="stc-clk-off" data-clk-key="off" role="switch" tabindex="0" aria-label="OFF"><title>OFF: shuts the system off without running the battery down</title><rect x="430" y="600" width="10" height="26" rx="2" fill="#0c0d0f"/><rect class="stc-clk-lever" x="431.5" y="602" width="7" height="12" rx="1.5" fill="#d9dbde"/></g>
        <text x="222" y="668" class="stc-clk-silk">Ø</text><text x="300" y="668" class="stc-clk-silk">HOLD</text><text x="378" y="668" class="stc-clk-silk">2X</text><text x="436" y="646" class="stc-clk-silk">OFF</text>
        <text x="${CENTRE}" y="692" class="stc-clk-silk stc-clk-maker">McCURDY · MODEL CLK-1</text>
      </g>
    </svg></div>
    <div class="stc-clk-says" data-clk-slaves></div>
    <div class="wbs-mod-does">Master Clock CLK-1</div>
  </section>`;
}

/** A push or a release on the apron. Gives true when it was the master clock's. Why: index.ts passes every touch here first. */
export function clk1Touch(target: Element): boolean {
  const key = target.closest<SVGElement>('[data-clk-key]');
  if (!key || !key.closest('.stc-clk')) return false;
  const now = Date.now();
  advance(now);
  switch (key.dataset.clkKey) {
    // a new count from this moment: the clock steps on the whole second from now on, and 5X ends
    case 'phase': state.shown = Math.floor(state.shown); state.fiveTimes = false; break;
    // HOLD with 2X held: five times speed
    case 'hold': if (twiceHeld && !state.hold) { state.fiveTimes = true; state.hold = false; } else state.hold = !state.hold; break;
    case 'off': state.off = !state.off; break;
    default: return true;
  }
  save();
  return true;
}

/** 2X is a push key: twice speed while it is held. Listens on the document once (the rack is drawn again often). */
let wired = false;
function wireTwice(): void {
  if (wired || typeof document === 'undefined') return;
  wired = true;
  const release = () => { if (!twiceHeld) return; advance(Date.now()); twiceHeld = false; save(); };
  document.addEventListener('pointerdown', (event) => {
    const key = (event.target as Element | null)?.closest?.('[data-clk-key="twice"]');
    if (!key) return;
    advance(Date.now());
    twiceHeld = true;
    // HOLD down and then 2X: five times speed
    if (state.hold) { state.fiveTimes = true; state.hold = false; }
    save();
  });
  document.addEventListener('pointerup', release);
  document.addEventListener('pointercancel', release);
  addEventListener('blur', release);
}

/** What each master clock shows now. Why: a frame draws only what changed. */
const drawn = new WeakMap<Element, string>();
/** Draws the hands, the lamps and the switch of the master clock in `root`. Why: index.ts calls it each frame. */
export function paintClk1(root: Element, now = Date.now()): void {
  wireTwice();
  const modules = root.querySelectorAll<HTMLElement>('.stc-clk');
  if (!modules.length) return;
  advance(now);
  // a pulse clock: the hands move on whole seconds only
  const seconds = Math.floor(state.shown);
  const look = `${seconds}|${Math.round(masterOffsetMilliseconds(now) / 1000)}|${state.hold}|${state.fiveTimes}|${state.off}|${twiceHeld}`;
  modules.forEach((module) => {
    if (drawn.get(module) === look) return;
    drawn.set(module, look);
    const second = seconds % 60, minute = (seconds / 60) % 60, hour = (seconds / 3600) % 12;
    const turn = (name: string, degrees: number) => module.querySelector(`[data-clk-hand="${name}"]`)?.setAttribute('transform', `rotate(${degrees.toFixed(2)} ${CENTRE} ${CENTRE})`);
    turn('hour', hour * 30); turn('minute', Math.floor(minute) * 6); turn('second', second * 6);
    module.classList.toggle('stc-clk-held', state.hold);
    module.classList.toggle('stc-clk-twice', twiceHeld);
    module.classList.toggle('stc-clk-five', state.fiveTimes);
    module.classList.toggle('stc-clk-is-off', state.off);
    module.querySelector('[data-clk-slaves]')?.replaceChildren(slaveWords());
    const pad = (value: number) => String(value).padStart(2, '0');
    module.querySelector('[data-clk-dial]')?.setAttribute('aria-label', `McCurdy CLK-1 master clock: ${pad(Math.floor(seconds / 3600) % 24)}:${pad(Math.floor(minute))}:${pad(second)}${state.off ? ', off' : state.hold ? ', held' : state.fiveTimes ? ', five times speed' : twiceHeld ? ', twice speed' : ''}`);
  });
}

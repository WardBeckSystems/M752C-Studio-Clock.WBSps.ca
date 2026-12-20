#!/usr/bin/env node
/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * check-hands.mjs: the hands of the analog (3-motor) and desk (1-motor) clocks always come to rest on the time.
 *
 *   power-up    the 3-motor homes and slews and locks in 4.2 s, the 1-motor winds and locks in 8.5 s
 *   flap        a clock patched to UTC timecode while the Tap misses one poll in every 3 s (the LTC state gone for
 *               100 ms, the hands' time then this computer's zone, hours away): the hands stay locked (holdover)
 *   away        no frames for a minute (the tab hidden, the view parked): back, the hands are locked at once
 *   watchdog    the time jumps an hour every 4.5 s for a minute (each jump, before the fix, a new homing: the hands
 *               were never at rest): within 15 s of the first jump the hands are locked and stay on the time
 *   twice       a second reset (the motor key) during the first: locked within one catch-up of the last touch
 *   wrap        12:00 and midnight go by without a catch-up
 *
 * Why: the user, 2026-12-18: "the leitch clock reset sometimes gets stuck aligning its hands". Runs web/hands.ts and
 * web/rear.ts in jsdom with a fake clock (Date and performance), frame by frame, the LTC module of the XTM stubbed (no Tap).
 *
 * Usage: node Studio-Clock.WBSps.ca/test/check-hands.mjs   (from the XTM)   Exit 1 on any fault.
 */
process.env.TZ = 'America/Toronto';
import { build } from 'rolldown';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true, url: 'http://localhost/' });
for (const k of ['window', 'document', 'Node', 'HTMLElement', 'Element', 'SVGElement', 'localStorage', 'getComputedStyle']) globalThis[k] = dom.window[k];
globalThis.fetch = () => { throw new Error('no network in this test'); };

// the fake clocks: wall time (ms) and performance time (ms), moved on by the test
let wallMs = 0, perfMs = 1000;
globalThis.performance = { now: () => perfMs };
// the LTC state of the Tap, as the test sets it
globalThis.__ltc = { state: null, onChange() {}, watch() {} };

const ENTRY = '\0entry', LTC = '\0ltc';
const stub = {
  name: 'stub',
  resolveId(id) { if (id === ENTRY) return ENTRY; if (/LTC\.WBSps\.ca\/web\/ltc$/.test(id)) return LTC; return null; },
  load(id) {
    if (id === ENTRY) return `export * from ${JSON.stringify(join(WEB, 'hands.ts'))}; export { analogHtml } from ${JSON.stringify(join(WEB, 'analog.ts'))}; export { deskHtml } from ${JSON.stringify(join(WEB, 'desk.ts'))}; export { clockWall } from ${JSON.stringify(join(WEB, 'rear.ts'))};`;
    if (id === LTC) return 'export const ltc = globalThis.__ltc;';
    return null;
  },
};
const out = await build({ input: ENTRY, plugins: [stub], write: false, output: { format: 'esm' }, logLevel: 'silent' });
const H = await import(`data:text/javascript;base64,${Buffer.from(out.output[0].code).toString('base64')}`);

let bad = 0;
const check = (ok, what) => { if (!ok) { console.log(`FAIL ${what}`); bad++; } else console.log(`ok   ${what}`); };

const UTC_GEN = { rates: [{ name: '25 FPS', gens: [{ active: true, flow_id: 'wbs-ltc-utc', label: 'LTC UTC', shift_s: 0, ref: 'utc' }] }] };
/** A fresh page: the analog and the desk clock, fresh storage, the time at `iso`. */
function page(iso, { patched = false } = {}) {
  localStorage.clear();
  globalThis.__ltc.state = patched ? UTC_GEN : null;
  if (patched) for (const id of ['m752c-a', 'm752c-d']) localStorage.setItem(`stc-leads:${id}`, JSON.stringify({ src: 'wbs-ltc-utc', black: true, dips: [false, false, false, false, false, false] }));
  wallMs = Date.parse(iso);
  document.body.innerHTML = H.analogHtml() + H.deskHtml(); // new svgs: a new power-up
  return document.body;
}
const zoneOf = (id) => { try { return localStorage.getItem(`xtm.clock.${id}.zone`) || 'local'; } catch { return 'local'; } };
const frame = (root, dt = 1000 / 60) => { wallMs += dt; perfMs += dt; H.paintHands(root, zoneOf, wallMs); };
const status = (root, face) => root.querySelector(`.stc-${face} [data-stc-status]`).textContent;
const locked = (root, face) => status(root, face).includes('LOCKED');
/** The hand angles drawn, and the angles of the time (mod 360). */
const drawn = (root, face, k) => +root.querySelector(`.stc-${face} [data-stc-hand="${k}"]`).getAttribute('transform').match(/-?[\d.]+/)[0];
/** True when the face's hands show the time `w` (its h m s), within 0.5°; the second hand within 1.5°: after each step
 *  it rings, up to 1.4° (mishaps.ts ring, the programmed jitter the user asked for, 2026-12-19). */
function onTime(root, face) {
  const svg = root.querySelector(`.stc-${face} svg[data-stc-dial]`);
  const z = zoneOf(svg.dataset.stcDial);
  const w = H.clockWall(face === 'analog' ? 'm752c-a' : 'm752c-d', z, wallMs);
  const t = (w.hours % 12) * 3600 + w.minutes * 60 + w.seconds;
  const want = { h: (t / 43200) * 360, m: ((t / 60) % 60) * 6, s: w.seconds * 6 };
  const d = (a, b) => { const x = (((a - b) % 360) + 360) % 360; return Math.min(x, 360 - x); };
  return ['h', 'm', 's'].every((k) => d(drawn(root, face, k), want[k]) < (k === 's' ? 1.5 : 0.5));
}
/** Runs `secs` of frames at 60 fps; `each` sees each frame. */
const run = (root, secs, each) => { for (let i = 0; i < secs * 60; i++) { frame(root); each?.(i / 60); } };

// power-up
{
  const r = page('2026-12-18T15:00:00Z');
  frame(r);
  check(status(r, 'analog').includes('HOMING'), 'power-up: the 3-motor homes first');
  check(status(r, 'desk').includes('WINDING'), 'power-up: the 1-motor winds');
  run(r, 4.4);
  check(locked(r, 'analog') && onTime(r, 'analog'), `power-up: the 3-motor locked on the time after 4.4 s (${status(r, 'analog')})`);
  run(r, 4.5);
  check(locked(r, 'desk') && onTime(r, 'desk'), `power-up: the 1-motor locked on the time after 8.9 s (${status(r, 'desk')})`);
}

// flap: patched to UTC (Toronto is 5 h away); every 3 s one missed poll (100 ms without LTC state)
{
  const r = page('2026-12-18T15:00:00Z', { patched: true });
  run(r, 10);
  let unlocked = 0;
  run(r, 60, (s) => {
    globalThis.__ltc.state = s % 3 < 0.1 ? null : UTC_GEN;
    if (!locked(r, 'analog') || !locked(r, 'desk')) unlocked++;
  });
  check(unlocked === 0, `flap: a missed poll is no jump: the hands stay locked (${unlocked} frames of 3600 not locked)`);
  check(onTime(r, 'analog'), 'flap: the analog clock shows the timecode\'s time');
}

// away: a minute without frames
{
  const r = page('2026-12-18T15:00:00Z');
  run(r, 10);
  wallMs += 60_000; perfMs += 60_000;
  frame(r);
  check(locked(r, 'analog') && locked(r, 'desk') && onTime(r, 'analog') && onTime(r, 'desk'), `away: back after a minute, locked on the time at once (${status(r, 'analog')} / ${status(r, 'desk')})`);
}

// watchdog: the zone of the dial steps (an hour) every 4.5 s for a minute
{
  const r = page('2026-12-18T15:00:00Z');
  run(r, 10);
  const zones = ['America/Toronto', 'America/Chicago'];
  let n = 0, lateUnlocked = 0, lateOff = 0;
  run(r, 60, (s) => {
    // the frame just drawn is checked first, then the zone steps for the next frame
    if (s > 4.5 + 15.1) { if (!locked(r, 'analog') || !locked(r, 'desk')) lateUnlocked++; if (!onTime(r, 'analog') || !onTime(r, 'desk')) lateOff++; }
    if (Math.floor(s / 4.5) !== n) { n = Math.floor(s / 4.5); localStorage.setItem('xtm.clock.m752c-a.zone', zones[n % 2]); }
  });
  check(lateUnlocked === 0 && lateOff === 0, `watchdog: 15 s after the first jump the hands are locked and on the time (${lateUnlocked} frames not locked, ${lateOff} off the time)`);
  // quiet again: a later jump catches up again as the motors do
  run(r, 12);
  localStorage.setItem('xtm.clock.m752c-a.zone', 'UTC');
  frame(r);
  check(status(r, 'analog').includes('HOMING'), `watchdog: quiet for 10 s, the next jump homes again (${status(r, 'analog')})`);
  run(r, 5);
  check(locked(r, 'analog') && onTime(r, 'analog'), 'watchdog: and locks');
}

// twice: the motor key touched twice during the first homing
{
  const r = page('2026-12-18T15:00:00Z');
  run(r, 1);
  const a = r.querySelector('.stc-analog svg[data-stc-dial]');
  H.toggleMotor(a); run(r, 0.5); H.toggleMotor(a); run(r, 0.1);
  check(status(r, 'analog').includes('HOMING'), `twice: the second touch starts the 3-motor again (${status(r, 'analog')})`);
  run(r, 4.4);
  check(locked(r, 'analog') && onTime(r, 'analog'), `twice: locked 4.5 s after the last touch (${status(r, 'analog')})`);
}

// wrap: 12:00 and midnight (Toronto) go by locked
{
  for (const iso of ['2026-12-18T16:59:50Z', '2026-12-19T04:59:50Z']) {
    const r = page(new Date(Date.parse(iso) - 10_000).toISOString());
    run(r, 10);
    let unlocked = 0;
    run(r, 20, () => { if (!locked(r, 'analog') || !locked(r, 'desk')) unlocked++; });
    check(unlocked === 0 && onTime(r, 'analog'), `wrap: ${iso} goes by locked (${unlocked} frames not locked)`);
  }
}

if (bad) { console.log(`${bad} fault(s)`); process.exit(1); }
console.log('check-hands: all good');
// Timers left in jsdom by the clock code keep node alive: without an exit the process never ends and the
// deploy's module tests wait for it until their time runs out.
process.exit(0);

#!/usr/bin/env node
/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * check-hands.mjs: the hands of the analog (3-motor) and desk (1-motor) clocks always come to rest on the time.
 *
 *   power-up    the 3-motor homes and slews and locks in 4.2 seconds, the 1-motor winds and locks in 8.5 seconds
 *   flap        a clock patched to UTC (Coordinated Universal Time) timecode while the Tap misses one poll in every 3 seconds (the
 *               LTC (Linear Timecode) state gone for 100 milliseconds, the hands' time then this computer's zone, hours away): the hands stay locked (holdover)
 *   away        no frames for a minute (the tab hidden, the view parked): back, the hands are locked at once
 *   watchdog    the time jumps an hour every 4.5 seconds for a minute (each jump, before the fix, a new homing: the hands
 *               were never at rest): within 15 seconds of the first jump the hands are locked and stay on the time
 *   twice       a second reset (the motor key) during the first: locked within one catch-up of the last touch
 *   wrap        12:00 and midnight go by without a catch-up
 *
 * Why: the user, 2026-12-18: "the leitch clock reset sometimes gets stuck aligning its hands". Runs web/hands.ts and
 * web/rear.ts in jsdom with a fake clock (Date and performance), frame by frame, the LTC module of the XTM (Ward-Beck XTM console) stubbed (no Tap).
 *
 * Usage: node SUB MODULE - Studio-Clock.WBSps.ca/test/check-hands.mjs   (from the XTM)   Exit 1 on any fault.
 */
process.env.TZ = 'America/Toronto';
import { build } from 'rolldown';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const dom = new JSDOM('<!doctype html><body></body>', { pretendToBeVisual: true, url: 'http://localhost/' });
for (const globalName of ['window', 'document', 'Node', 'HTMLElement', 'Element', 'SVGElement', 'localStorage', 'getComputedStyle']) globalThis[globalName] = dom.window[globalName];
globalThis.fetch = () => { throw new Error('no network in this test'); };

// the fake clocks: wall time (milliseconds) and performance time (milliseconds), moved on by the test
let wallMilliseconds = 0, performanceMilliseconds = 1000;
globalThis.performance = { now: () => performanceMilliseconds };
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
const clockModule = await import(`data:text/javascript;base64,${Buffer.from(out.output[0].code).toString('base64')}`);

let bad = 0;
const check = (ok, what) => { if (!ok) { console.log(`FAIL ${what}`); bad++; } else console.log(`ok   ${what}`); };

const UTC_GENERATOR_STATE = { rates: [{ name: '25 FPS', gens: [{ active: true, flow_id: 'wbs-ltc-utc', label: 'LTC UTC', shift_s: 0, ref: 'utc' }] }] };
/** A fresh page: the analog and the desk clock, fresh storage, the time at `iso`. */
function page(iso, { patched = false } = {}) {
  localStorage.clear();
  globalThis.__ltc.state = patched ? UTC_GENERATOR_STATE : null;
  if (patched) for (const id of ['m752c-a', 'm752c-d']) localStorage.setItem(`stc-leads:${id}`, JSON.stringify({ src: 'wbs-ltc-utc', black: true, dips: [false, false, false, false, false, false] }));
  wallMilliseconds = Date.parse(iso);
  document.body.innerHTML = clockModule.analogHtml() + clockModule.deskHtml(); // new svgs: a new power-up
  return document.body;
}
const zoneOf = (id) => { try { return localStorage.getItem(`xtm.clock.${id}.zone`) || 'local'; } catch { return 'local'; } };
const frame = (root, stepMilliseconds = 1000 / 60) => { wallMilliseconds += stepMilliseconds; performanceMilliseconds += stepMilliseconds; clockModule.paintHands(root, zoneOf, wallMilliseconds); };
const status = (root, face) => root.querySelector(`.stc-${face} [data-stc-status]`).textContent;
const locked = (root, face) => status(root, face).includes('LOCKED');
/** The hand angles drawn, and the angles of the time (modulo 360). */
const drawn = (root, face, hand) => +root.querySelector(`.stc-${face} [data-stc-hand="${hand}"]`).getAttribute('transform').match(/-?[\d.]+/)[0];
/** True when the face's hands show the time `wallTime` (its hours, minutes, seconds), within 0.5°; the second hand within 1.5°: after each step
 *  it rings, up to 1.4° (mishaps.ts ring, the programmed jitter the user asked for, 2026-12-19). */
function onTime(root, face) {
  const svg = root.querySelector(`.stc-${face} svg[data-stc-dial]`);
  const zone = zoneOf(svg.dataset.stcDial);
  const wallTime = clockModule.clockWall(face === 'analog' ? 'm752c-a' : 'm752c-d', zone, wallMilliseconds);
  const secondsOfHalfDay = (wallTime.hours % 12) * 3600 + wallTime.minutes * 60 + wallTime.seconds;
  const want = { h: (secondsOfHalfDay / 43200) * 360, m: ((secondsOfHalfDay / 60) % 60) * 6, s: wallTime.seconds * 6 };
  const angleApart = (first, second) => { const difference = (((first - second) % 360) + 360) % 360; return Math.min(difference, 360 - difference); };
  return ['h', 'm', 's'].every((hand) => angleApart(drawn(root, face, hand), want[hand]) < (hand === 's' ? 1.5 : 0.5));
}
/** Runs `seconds` of frames at 60 frames a second; `each` sees each frame. */
const run = (root, seconds, each) => { for (let frameIndex = 0; frameIndex < seconds * 60; frameIndex++) { frame(root); each?.(frameIndex / 60); } };

// power-up
{
  const root = page('2026-12-18T15:00:00Z');
  frame(root);
  check(status(root, 'analog').includes('HOMING'), 'power-up: the 3-motor homes first');
  check(status(root, 'desk').includes('WINDING'), 'power-up: the 1-motor winds');
  run(root, 4.4);
  check(locked(root, 'analog') && onTime(root, 'analog'), `power-up: the 3-motor locked on the time after 4.4 s (${status(root, 'analog')})`);
  run(root, 4.5);
  check(locked(root, 'desk') && onTime(root, 'desk'), `power-up: the 1-motor locked on the time after 8.9 s (${status(root, 'desk')})`);
}

// flap: patched to UTC (Toronto is 5 hours away); every 3 seconds one missed poll (100 milliseconds without LTC state)
{
  const root = page('2026-12-18T15:00:00Z', { patched: true });
  run(root, 10);
  let unlocked = 0;
  run(root, 60, (secondsIn) => {
    globalThis.__ltc.state = secondsIn % 3 < 0.1 ? null : UTC_GENERATOR_STATE;
    if (!locked(root, 'analog') || !locked(root, 'desk')) unlocked++;
  });
  check(unlocked === 0, `flap: a missed poll is no jump: the hands stay locked (${unlocked} frames of 3600 not locked)`);
  check(onTime(root, 'analog'), 'flap: the analog clock shows the timecode\'s time');
}

// away: a minute without frames
{
  const root = page('2026-12-18T15:00:00Z');
  run(root, 10);
  wallMilliseconds += 60_000; performanceMilliseconds += 60_000;
  frame(root);
  check(locked(root, 'analog') && locked(root, 'desk') && onTime(root, 'analog') && onTime(root, 'desk'), `away: back after a minute, locked on the time at once (${status(root, 'analog')} / ${status(root, 'desk')})`);
}

// watchdog: the zone of the dial steps (an hour) every 4.5 s for a minute
{
  const root = page('2026-12-18T15:00:00Z');
  run(root, 10);
  const zones = ['America/Toronto', 'America/Chicago'];
  let zoneStep = 0, lateUnlocked = 0, lateOff = 0;
  run(root, 60, (secondsIn) => {
    // the frame just drawn is checked first, then the zone steps for the next frame
    if (secondsIn > 4.5 + 15.1) { if (!locked(root, 'analog') || !locked(root, 'desk')) lateUnlocked++; if (!onTime(root, 'analog') || !onTime(root, 'desk')) lateOff++; }
    if (Math.floor(secondsIn / 4.5) !== zoneStep) { zoneStep = Math.floor(secondsIn / 4.5); localStorage.setItem('xtm.clock.m752c-a.zone', zones[zoneStep % 2]); }
  });
  check(lateUnlocked === 0 && lateOff === 0, `watchdog: 15 s after the first jump the hands are locked and on the time (${lateUnlocked} frames not locked, ${lateOff} off the time)`);
  // quiet again: a later jump catches up again as the motors do
  run(root, 12);
  localStorage.setItem('xtm.clock.m752c-a.zone', 'UTC');
  frame(root);
  check(status(root, 'analog').includes('HOMING'), `watchdog: quiet for 10 s, the next jump homes again (${status(root, 'analog')})`);
  run(root, 5);
  check(locked(root, 'analog') && onTime(root, 'analog'), 'watchdog: and locks');
}

// twice: the motor key touched twice during the first homing
{
  const root = page('2026-12-18T15:00:00Z');
  run(root, 1);
  const analogDial = root.querySelector('.stc-analog svg[data-stc-dial]');
  clockModule.toggleMotor(analogDial); run(root, 0.5); clockModule.toggleMotor(analogDial); run(root, 0.1);
  check(status(root, 'analog').includes('HOMING'), `twice: the second touch starts the 3-motor again (${status(root, 'analog')})`);
  run(root, 4.4);
  check(locked(root, 'analog') && onTime(root, 'analog'), `twice: locked 4.5 s after the last touch (${status(root, 'analog')})`);
}

// wrap: 12:00 and midnight (Toronto) go by locked
{
  for (const iso of ['2026-12-18T16:59:50Z', '2026-12-19T04:59:50Z']) {
    const root = page(new Date(Date.parse(iso) - 10_000).toISOString());
    run(root, 10);
    let unlocked = 0;
    run(root, 20, () => { if (!locked(root, 'analog') || !locked(root, 'desk')) unlocked++; });
    check(unlocked === 0 && onTime(root, 'analog'), `wrap: ${iso} goes by locked (${unlocked} frames not locked)`);
  }
}

if (bad) { console.log(`${bad} fault(s)`); process.exit(1); }
console.log('check-hands: all good');
// Timers left in jsdom by the clock code keep node alive: without an exit the process never ends and the
// deploy's module tests wait for it until their time runs out.
process.exit(0);

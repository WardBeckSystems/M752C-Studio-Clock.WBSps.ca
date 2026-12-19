/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-D, the desk clock, 2 wide (user, 2026-12-18: first "3 modules wide", then 2 wide so the UDT-5701 fits the bucket of ten): an open
 * module, and in its open space a little desk clock in its black case (user, 2026-12-17: "a cute little clock … it has
 * to have this depth"). The case is six faces in CSS 3D like the M752C-B's box, and it never stops moving: it drifts
 * slowly round in space, its turn changing with time (user, 2026-12-18: "this one should also move around in 4 d
 * space"). Grab it to turn it yourself; let go and it drifts on from there; double-click sets it back. Its dial is the
 * analog clock's, on the same zone.
 *
 * Why a separate file: one face, one file. index.ts puts it between the LED and the analog clocks.
 */

import { dialHtml, handsHtml, type Dial } from './hands';
import { ANALOG_ID } from './analog';

/** The sizes of the little dial. */
const SMALL: Dial = { face: 30, tick: 29, n12: 21.5, f12: 6.6, n24: 14.5, f24: 3.6, hour: 13, min: 21, sec: 24, w: 0.7 };

/** Gives the HTML of the M752C-D module. */
export function deskHtml(): string {
  // the front: the case's slanted face (the case is a wedge, not a cube: user, 2026-12-19, with a photo of an ADC-5105)
  // and the dial in its recess (the dial's hands are drawn by the analog clock's painter)
  const front = `<svg viewBox="0 0 100 97.5" preserveAspectRatio="none" role="img" aria-label="Desk clock" data-stc-dial="${ANALOG_ID}" data-stc-motor="m752c-d" data-stc-motor-default="1">
      <defs>
        <linearGradient id="stcCaseFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a2b2e"/><stop offset="100%" stop-color="#0c0c0d"/></linearGradient>
        <radialGradient id="stcGlass" cx="40%" cy="30%" r="75%"><stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#f1f1ee"/><stop offset="100%" stop-color="#d6d6d2"/></radialGradient>
      </defs>
      <rect x="0.5" y="0.5" width="99" height="96.5" rx="1.5" fill="url(#stcCaseFront)" stroke="#55585d" stroke-width="0.7"/>
      <g transform="translate(50 51)">
        <circle r="33.5" class="stc-recess"/>
        <circle r="${SMALL.face}" fill="url(#stcGlass)"/>
        ${dialHtml(SMALL)}
        ${handsHtml(SMALL)}
      </g>
    </svg>`;
  return `<section class="wbs-mod stc-mod stc-desk" data-rack-units="2" style="--rack-units:2" data-stc="m752c-d" aria-label="M752C-D desk clock" title="M752C-D: the desk clock, in an open module (the analog clock's time)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="ADC-5112">M752C-D</span></div>
    <div class="stc-well stc-desk-well"><div class="stc-desk-scene" title="Drag to turn the clock; double-click sets it back">
      <div class="stc-box-floor"></div>
      <div class="stc-desk-3d">
        <div class="stc-box-face stc-desk-front">${front}</div>
        <div class="stc-box-face stc-desk-top"></div>
        <div class="stc-box-face stc-desk-left"></div>
        <div class="stc-box-face stc-desk-right"></div>
        <div class="stc-box-face stc-desk-bottom"></div>
        <div class="stc-box-face stc-desk-back"><span class="stc-box-plate"><b>MR</b><small>ADC-5112 · 120 V 60 Hz</small></span></div>
      </div>
    </div></div>
    <div class="stc-status" data-stc-status></div>
    <div class="wbs-mod-does">Desk Clock</div>
  </section>`;
}

/** How the case is turned now, degrees, and how it was when let go. Why module-wide: a new drawing keeps the turn. */
const HOME = { rx: -14, ry: 24 };
const turn = { ...HOME };
/** The drift's own clock, s: stopped while the case is held, so it drifts on from where it was let go. */
let drift = 0, last = 0, held = false;

/**
 * Turns every desk case in `root` for time `now` (ms): a slow figure in space, about its upright ±32°, tipping ±12°,
 * rolling ±4°, each on its own period so the path never quite repeats. Why: index.ts calls it each frame.
 */
export function driftDesk(root: Element, now = performance.now()): void {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  if (!held && !matchMedia('(prefers-reduced-motion: reduce)').matches) drift += dt;
  const ry = turn.ry + 32 * Math.sin(drift / 7.3), rx = turn.rx + 12 * Math.sin(drift / 4.1 + 1), rz = 4 * Math.sin(drift / 5.7 + 2);
  root.querySelectorAll<HTMLElement>('.stc-desk-3d').forEach((b) => {
    b.style.setProperty('--rx', `${rx.toFixed(2)}deg`); b.style.setProperty('--ry', `${ry.toFixed(2)}deg`); b.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
  });
}

/** Grab the case to turn it (0.4° a pixel); a double-click sets it back. Why here: index.ts calls it once on its element. */
export function wireDesk(el: HTMLElement): void {
  let from: { x: number; y: number; rx: number; ry: number; id: number } | null = null;
  el.addEventListener('pointerdown', (e) => {
    const scene = (e.target as Element).closest<HTMLElement>('.stc-desk-scene');
    if (!scene || e.button !== 0) return;
    held = true;
    from = { x: e.clientX, y: e.clientY, rx: turn.rx, ry: turn.ry, id: e.pointerId };
    scene.setPointerCapture(e.pointerId); scene.classList.add('grab'); e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    if (!from || e.pointerId !== from.id) return;
    turn.ry = from.ry + (e.clientX - from.x) * 0.4;
    turn.rx = from.rx - (e.clientY - from.y) * 0.4;
  });
  const end = (e: PointerEvent) => { if (from && e.pointerId === from.id) { from = null; held = false; el.querySelectorAll('.stc-desk-scene.grab').forEach((s) => s.classList.remove('grab')); } };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('dblclick', (e) => { if ((e.target as Element).closest('.stc-desk-scene')) { Object.assign(turn, HOME); drift = 0; } });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-B, the "hamburger" (user, 2026-12-17: "add this `LEITCH` hamburger … tilted across 6 modules", the photo of the
 * beige Leitch desk-top digital clock): an open module 6 wide, the box standing in it turned as in the photo, its top
 * and left side showing. A beige case, a black window, the `LEITCH` (Leitch Technology) badge, red seven-segment `HH.MM.SS` on dim red
 * panels, a dot between the pairs.
 *
 * The box is three faces in CSS (Cascading Style Sheets) 3D (front, top, left side), so the tilt is a real perspective. It shows the LED clock's
 * zone (zone.ts).
 *
 * Why a separate file: one face, one file. index.ts puts it in the bucket after the readers (bucket 2: the first bucket
 * is full at nine).
 */

import { clockWall } from './rear';
import { digit, SEGMENTS_OF_DIGIT, LED_ID } from './led';
import { wall, zoneOf } from './zone';

/** The centres of the three red windows on the front (the user's SVG (Scalable Vector Graphics), viewBox 0 0 600 210), the two digits of each
 *  window either side of its centre. */
const WINDOW_CENTRES = [118, 300, 482];

/** Gives the HTML (HyperText Markup Language) of the M752C-B module. */
export function boxHtml(): string {
  // the user's drawing of the front (2026-12-17): the beige bezel, the black face with its glare, the `LEITCH` badge, the
  // three red windows, the dots (low between hours and minutes, high between minutes and seconds); the digits are live
  const digits = WINDOW_CENTRES.map((centre, windowIndex) => [-1, 1].map((side, sideIndex) =>
    `<g transform="translate(${centre + side * 24} 115) skewX(-8) scale(2.3)">${digit(-6, windowIndex * 2 + sideIndex)}</g>`).join('')).join('');
  const front = `<svg viewBox="0 0 600 210" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="stcBoxBezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e3e1da"/><stop offset="50%" stop-color="#cfcdc5"/><stop offset="100%" stop-color="#b6b4ac"/></linearGradient>
        <linearGradient id="stcBoxFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a1c1e"/><stop offset="15%" stop-color="#0d0e10"/><stop offset="100%" stop-color="#070809"/></linearGradient>
        <linearGradient id="stcBoxWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4d0d10"/><stop offset="45%" stop-color="#3c090c"/><stop offset="100%" stop-color="#2c0608"/></linearGradient>
      </defs>
      <rect x="10" y="10" width="580" height="190" rx="10" fill="url(#stcBoxBezel)" stroke="#8c8a82" stroke-width="2"/>
      <rect x="16" y="16" width="568" height="178" rx="6" fill="none" stroke="#f0efe9" stroke-width="1" opacity="0.6"/>
      <rect x="26" y="26" width="548" height="158" rx="5" fill="url(#stcBoxFace)" stroke="#2c2f33" stroke-width="1.5"/>
      <polygon points="26,26 240,26 110,184 26,184" fill="#ffffff" opacity="0.025"/>
      <g transform="translate(50 42)"><rect width="66" height="16" rx="1" fill="none" stroke="#d8dad6" stroke-width="1.5"/><text x="33" y="12.2" class="stc-box-brand">LEITCH</text><text x="33" y="24" class="stc-box-brand" style="font-size:5.4px;letter-spacing:0.3px">CLOCKS AND TECHNOLOGIES</text></g>
      ${WINDOW_CENTRES.map((centre) => `<rect x="${centre - 72}" y="72" width="144" height="86" rx="2" fill="url(#stcBoxWin)" stroke="#1f0506" stroke-width="1"/>`).join('')}
      <g class="stc-box-digits">${digits}<circle cx="209" cy="140" r="5"/><circle cx="391" cy="96" r="4.5"/></g>
      <g class="stc-box-dots-hot"><circle cx="209" cy="140" r="2.6"/><circle cx="391" cy="96" r="2.3"/></g>
    </svg>`;
  return `<section class="wbs-mod stc-mod stc-box" data-rack-units="6" style="--rack-units:6" data-stc="m752c-b" aria-label="M752C-B desk-top digital clock" title="M752C-B: the desk-top digital clock, in an open module (the LED clock's time and zone)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="CSD-5300N">M752C-B</span></div>
    <div class="stc-well stc-box-well"><div class="stc-box-scene" role="img" aria-label="Desk-top digital clock: drag to turn it, double-click to set it back" title="Drag to turn the clock; double-click sets it back">
      <div class="stc-box-floor"></div>
      <div class="stc-box-3d" style="--rx:${turn.tilt}deg;--ry:${turn.spin}deg">
        <div class="stc-box-face stc-box-front">${front}</div>
        <div class="stc-box-face stc-box-top"></div>
        <div class="stc-box-face stc-box-left"></div>
        <div class="stc-box-face stc-box-right"></div>
        <div class="stc-box-face stc-box-bottom"><i></i><i></i><i></i><i></i></div>
        <div class="stc-box-face stc-box-back"><span class="stc-box-plate"><b>LEITCH</b><small>CLOCKS AND TECHNOLOGIES</small><small>CSD-5300N · 120 V 60 Hz</small></span><i class="stc-box-jack"></i><i class="stc-box-cord"></i></div>
      </div>
    </div></div>
    <div class="wbs-mod-does">Desk-top Digital Clock</div>
  </section>`;
}

/** How the box is turned, degrees (user, 2026-12-17: "i should be able to grab this and rotate the front in 3d space").
 *  Why module-wide: a new drawing of the bucket keeps the turn. */
/** `tilt`: the turn about the horizontal axis (up and down); `spin`: about the upright (across). */
const HOME = { tilt: -16, spin: 22 };
const turn = { ...HOME };
const setTurn = (root: Element) => root.querySelectorAll<HTMLElement>('.stc-box-3d').forEach((boxElement) => { boxElement.style.setProperty('--rx', `${turn.tilt}deg`); boxElement.style.setProperty('--ry', `${turn.spin}deg`); });

/**
 * Grab the box and turn it in 3D: across turns it about its upright, up and down tips it, 0.4° a pixel, all the way
 * round both ways; a double-click sets it back as in the photo. Why here: index.ts calls it once on its element.
 */
export function wireBox(element: HTMLElement): void {
  let from: { pointerHorizontal: number; pointerVertical: number; tilt: number; spin: number; pointerId: number } | null = null;
  element.addEventListener('pointerdown', (pointerEvent) => {
    const scene = (pointerEvent.target as Element).closest<HTMLElement>('.stc-box-scene');
    if (!scene || pointerEvent.button !== 0) return;
    from = { pointerHorizontal: pointerEvent.clientX, pointerVertical: pointerEvent.clientY, tilt: turn.tilt, spin: turn.spin, pointerId: pointerEvent.pointerId };
    scene.setPointerCapture(pointerEvent.pointerId); scene.classList.add('grab'); pointerEvent.preventDefault();
  });
  element.addEventListener('pointermove', (pointerEvent) => {
    if (!from || pointerEvent.pointerId !== from.pointerId) return;
    turn.spin = from.spin + (pointerEvent.clientX - from.pointerHorizontal) * 0.4;
    turn.tilt = from.tilt - (pointerEvent.clientY - from.pointerVertical) * 0.4;
    setTurn(element);
  });
  const end = (pointerEvent: PointerEvent) => { if (from && pointerEvent.pointerId === from.pointerId) { from = null; element.querySelectorAll('.stc-box-scene.grab').forEach((scene) => scene.classList.remove('grab')); } };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
  element.addEventListener('dblclick', (mouseEvent) => { if ((mouseEvent.target as Element).closest('.stc-box-scene')) { Object.assign(turn, HOME); setTurn(element); } });
}

/** The digits each box shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the digits of every box in `root`, in the LED clock's zone. Why: index.ts calls it each frame. */
export function paintBox(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-box').forEach((box) => {
    const wallTime = clockWall(box.closest<HTMLElement>('.stc-mod')?.dataset.stc ?? 'm752c-b', zoneOf(LED_ID), now);
    const digits = [wallTime.hours, wallTime.minutes, wallTime.seconds].map((part) => String(part).padStart(2, '0')).join('');
    if (shown.get(box) === digits) return;
    shown.set(box, digits);
    box.querySelectorAll<SVGGElement>('[data-stc-dig]').forEach((digitGroup) => {
      const on = SEGMENTS_OF_DIGIT[+digits[+digitGroup.dataset.stcDig!]!]!;
      digitGroup.querySelectorAll<SVGRectElement>('rect').forEach((segment) => segment.setAttribute('class', on.includes(segment.dataset.seg!) ? 'stc-on' : ''));
    });
  });
}

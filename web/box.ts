/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-B, the "hamburger" (user, 2026-12-17: "add this LEITCH hamburger … tilted across 6 modules", the photo of the
 * beige Leitch desk-top digital clock): an open module 6 wide, the box standing in it turned as in the photo, its top
 * and left side showing. A beige case, a black window, the LEITCH badge, red seven-segment HH.MM.SS on dim red
 * panels, a dot between the pairs.
 *
 * The box is three faces in CSS 3D (front, top, left side), so the tilt is a real perspective. It shows the LED clock's
 * zone (zone.ts).
 *
 * Why a separate file: one face, one file. index.ts puts it in the bucket after the readers (bucket 2: the first bucket
 * is full at nine).
 */

import { digit, SEGS, LED_ID } from './led';
import { wall, zoneOf } from './zone';

/** The centres of the three red windows on the front (the user's SVG, viewBox 0 0 600 210), the two digits of each
 *  window either side of its centre. */
const WIN_X = [118, 300, 482];

/** Gives the HTML of the M752C-B module. */
export function boxHtml(): string {
  // the user's drawing of the front (2026-12-17): the beige bezel, the black face with its glare, the LEITCH badge, the
  // three red windows, the dots (low between hours and minutes, high between minutes and seconds); the digits are live
  const digits = WIN_X.map((x, p) => [-1, 1].map((side, k) =>
    `<g transform="translate(${x + side * 24} 115) skewX(-8) scale(2.3)">${digit(-6, p * 2 + k)}</g>`).join('')).join('');
  const front = `<svg viewBox="0 0 600 210" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="stcBoxBezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e3e1da"/><stop offset="50%" stop-color="#cfcdc5"/><stop offset="100%" stop-color="#b6b4ac"/></linearGradient>
        <linearGradient id="stcBoxFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1a1c1e"/><stop offset="15%" stop-color="#0d0e10"/><stop offset="100%" stop-color="#070809"/></linearGradient>
        <linearGradient id="stcBoxWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4d0d10"/><stop offset="45%" stop-color="#3c090c"/><stop offset="100%" stop-color="#2c0608"/></linearGradient>
        <filter id="stcBoxGlow" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="b1"/><feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="b2"/><feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="10" y="10" width="580" height="190" rx="10" fill="url(#stcBoxBezel)" stroke="#8c8a82" stroke-width="2"/>
      <rect x="16" y="16" width="568" height="178" rx="6" fill="none" stroke="#f0efe9" stroke-width="1" opacity="0.6"/>
      <rect x="26" y="26" width="548" height="158" rx="5" fill="url(#stcBoxFace)" stroke="#2c2f33" stroke-width="1.5"/>
      <polygon points="26,26 240,26 110,184 26,184" fill="#ffffff" opacity="0.025"/>
      <g transform="translate(50 42)"><rect width="66" height="16" rx="1" fill="none" stroke="#d8dad6" stroke-width="1.5"/><text x="33" y="12.2" class="stc-box-brand">LEITCH</text></g>
      ${WIN_X.map((x) => `<rect x="${x - 72}" y="72" width="144" height="86" rx="2" fill="url(#stcBoxWin)" stroke="#1f0506" stroke-width="1"/>`).join('')}
      <g class="stc-box-digits" filter="url(#stcBoxGlow)">${digits}<circle cx="209" cy="140" r="5"/><circle cx="391" cy="96" r="4.5"/></g>
      <g class="stc-box-dots-hot"><circle cx="209" cy="140" r="2.6"/><circle cx="391" cy="96" r="2.3"/></g>
    </svg>`;
  return `<section class="wbs-mod stc-mod stc-box" data-rack-units="6" style="--rack-units:6" data-stc="m752c-b" aria-label="M752C-B desk-top digital clock" title="M752C-B: the desk-top digital clock, in an open module (the LED clock's time and zone)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="CSD-5300N">M752C-B</span></div>
    <div class="stc-well stc-box-well"><div class="stc-box-scene" role="img" aria-label="Desk-top digital clock">
      <div class="stc-box-floor"></div>
      <div class="stc-box-3d">
        <div class="stc-box-face stc-box-front">${front}</div>
        <div class="stc-box-face stc-box-top"></div>
        <div class="stc-box-face stc-box-left"></div>
      </div>
    </div></div>
    <div class="wbs-mod-does">Desk-top Digital Clock</div>
  </section>`;
}

/** The digits each box shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the digits of every box in `root`, in the LED clock's zone. Why: index.ts calls it each frame. */
export function paintBox(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-box').forEach((box) => {
    const w = wall(zoneOf(LED_ID), now);
    const d = [w.h, w.m, w.s].map((v) => String(v).padStart(2, '0')).join('');
    if (shown.get(box) === d) return;
    shown.set(box, d);
    box.querySelectorAll<SVGGElement>('[data-stc-dig]').forEach((g) => {
      const on = SEGS[+d[+g.dataset.stcDig!]!]!;
      g.querySelectorAll<SVGRectElement>('rect').forEach((r) => r.setAttribute('class', on.includes(r.dataset.seg!) ? 'stc-on' : ''));
    });
  });
}

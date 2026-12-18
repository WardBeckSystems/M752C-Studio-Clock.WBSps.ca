/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-U, the 12-inch digital clock (user, 2026-12-17: "Leitch digital 12inch udc-5212 clock", their drawing): 3 wide,
 * in bucket 3. A white dial numbered 0 … 55 in seconds, a ring of 60 LEDs (a long one each 5 s) lit from 0 up to the
 * second, a red window with the 12-hour H:MM:SS (the hour's ten a ghost under 10), AM / PM. The LED clock's zone.
 *
 * Why a separate file: one face, one file.
 */

import { LED_ID } from './led';
import { wall, zoneOf } from './zone';

/** The seven segments of the drawing (a digit 24 × 42). */
const SEG: Record<string, string> = {
  a: '4,0 20,0 17,4 7,4', b: '21,2 24,5 22,19 18,17 19,6', c: '20,23 22,25 20,39 16,36 17,25', d: '3,42 19,42 16,38 6,38',
  e: '0,25 4,23 3,36 0,39', f: '2,5 5,2 6,17 2,19', g: '4,21 7,19 18,19 20,21 17,23 6,23',
};
const ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** The x of the six digits in the window, and of the two colons (the drawing). */
const DX = [0, 34, 82, 116, 164, 198];
const COLON = [70, 152];

const digitSvg = (x: number, n: number) =>
  `<g transform="translate(${x} 0)" data-udc-dig="${n}">${Object.entries(SEG).map(([k, p]) => `<polygon data-seg="${k}" points="${p}"/>`).join('')}</g>`;

/** Gives the HTML of the M752C-U module. */
export function udcHtml(): string {
  const ring = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    const outer = big ? '<rect x="-3.5" y="-228" width="7" height="22" rx="1.5"/>' : '<rect x="-2.5" y="-223" width="5" height="10" rx="1"/>';
    const core = big ? '<rect class="core" x="-2" y="-225" width="4" height="16" rx="1"/>' : '<rect class="core" x="-1.4" y="-221" width="2.8" height="6"/>';
    return `<g transform="rotate(${i * 6})" data-udc-led="${i}">${outer}${core}</g>`;
  }).join('');
  const NUM: [string, number, number][] = [['0', 300, 128], ['5', 394, 150], ['10', 458, 218], ['15', 476, 310], ['20', 452, 405], ['25', 392, 468], ['30', 300, 492], ['35', 208, 468], ['40', 148, 405], ['45', 122, 310], ['50', 142, 218], ['55', 208, 150]];
  return `<section class="wbs-mod stc-mod stc-udc" data-rack-units="3" style="--rack-units:3" data-stc="m752c-u" aria-label="M752C-U 12-inch digital clock" title="M752C-U: the 12-inch digital clock, a ring of LEDs to the second (the LED clock's zone)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="UDC-5212">M752C-U</span></div>
    <div class="stc-face"><svg viewBox="0 0 600 600" role="img" aria-label="12-inch digital clock">
      <defs>
        <linearGradient id="stcUdcBezel" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1e2022"/><stop offset="50%" stop-color="#141618"/><stop offset="100%" stop-color="#0d0e10"/></linearGradient>
        <radialGradient id="stcUdcDial" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#f2f4f7"/><stop offset="78%" stop-color="#e3e7ec"/><stop offset="100%" stop-color="#c9cfd6"/></radialGradient>
        <filter id="stcUdcLed" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="stcUdcSeg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="600" height="600" rx="4" fill="url(#stcUdcBezel)"/>
      <circle cx="300" cy="300" r="248" fill="#0b0c0d"/><circle cx="300" cy="300" r="244" fill="url(#stcUdcDial)"/>
      <circle cx="300" cy="300" r="244" fill="none" stroke="#8a939e" stroke-width="4" opacity="0.35"/>
      <g class="stc-udc-ring" transform="translate(300 300)" filter="url(#stcUdcLed)">${ring}</g>
      ${NUM.map(([t, x, y]) => `<text x="${x}" y="${y}" class="stc-udc-num">${t}</text>`).join('')}
      <rect x="170" y="268" width="260" height="62" rx="3" fill="#4a070d" stroke="#2a0407" stroke-width="2"/><rect x="172" y="270" width="256" height="58" rx="2" fill="#6b0a12"/>
      <g class="stc-udc-digits" transform="translate(184 278)" filter="url(#stcUdcSeg)">${DX.map((x, n) => digitSvg(x, n)).join('')}
        ${COLON.map((x) => `<circle cx="${x}" cy="13" r="3"/><circle cx="${x}" cy="29" r="3"/>`).join('')}</g>
      <text x="441" y="287" class="stc-udc-ampm" data-udc-ap="am">AM</text><text x="441" y="317" class="stc-udc-ampm" data-udc-ap="pm">PM</text>
      <text x="300" y="456" class="stc-udc-brand">LEITCH</text>
    </svg></div>
    <div class="wbs-mod-does">12-inch Digital Clock</div>
  </section>`;
}

/** What each clock shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the ring, the digits and AM / PM of every clock in `root`. Why: index.ts calls it each frame. */
export function paintUdc(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-udc').forEach((mod) => {
    const w = wall(zoneOf(LED_ID), now);
    const h12 = w.h % 12 || 12;
    const d = `${h12 < 10 ? ' ' : String(h12)[0]}${h12 % 10}${String(w.m).padStart(2, '0')}${String(w.s).padStart(2, '0')}`;
    const key = `${d}|${w.h >= 12}`;
    if (shown.get(mod) === key) return;
    shown.set(mod, key);
    mod.querySelectorAll<SVGGElement>('[data-udc-led]').forEach((g) => g.classList.toggle('lit', +g.dataset.udcLed! <= w.s));
    mod.querySelectorAll<SVGGElement>('[data-udc-dig]').forEach((g) => {
      const c = d[+g.dataset.udcDig!]!, on = c === ' ' ? '' : ON[+c]!;
      g.querySelectorAll<SVGPolygonElement>('polygon').forEach((p) => p.classList.toggle('on', on.includes(p.dataset.seg!)));
    });
    mod.querySelector('[data-udc-ap="am"]')?.classList.toggle('on', w.h < 12);
    mod.querySelector('[data-udc-ap="pm"]')?.classList.toggle('on', w.h >= 12);
  });
}

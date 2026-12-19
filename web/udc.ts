/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-U, the 12-inch digital clock (user, 2026-12-17: "Leitch digital 12inch udc-5212 clock", then their second
 * drawing and "white front and black front"): 3 wide, two of them, a white front (M752C-U) and a black front
 * (M752C-UB). A dial numbered 0 … 55 in seconds, a ring of 60 red LEDs (a pill each 5 s, a dot between) lit from 0 up
 * to the second, a red window with the 12-hour H:MM:SS (the hour's ten dark under 10), AM / PM, a lit pill on the one
 * that holds. The LED clock's zone.
 *
 * Why a separate file: one face, one file.
 */

import { clockWall } from './rear';
import { LED_ID } from './led';
import { wall, zoneOf } from './zone';

/** The seven segments of the drawing (a digit 26 × 44). */
const SEG: Record<string, string> = {
  a: '3,0 23,0 20,4 6,4', b: '25,2 25,20 21,18 21,5', c: '25,24 25,42 21,39 21,26', d: '3,44 23,44 20,40 6,40',
  e: '1,24 1,42 5,39 5,26', f: '1,2 1,20 5,18 5,5', g: '3,22 6,19 20,19 23,22 20,25 6,25',
};
const ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** The x of the six digits, and of the two colons (the drawing, its centre at 400, 330). */
const DX = [291, 329, 380, 415, 466, 495];
const COLON = [366, 452];

const digitSvg = (x: number, n: number) =>
  `<g transform="translate(${x} 308)" data-udc-dig="${n}">${Object.entries(SEG).map(([k, p]) => `<polygon data-seg="${k}" points="${p}"/>`).join('')}</g>`;

/** The two fronts: model, homage, words. */
const FRONTS = { white: ['M752C-U', 'UDC-5212', 'white front'], black: ['M752C-UB', 'UDC-5212B', 'black front'] } as const;

/** Gives the HTML of an M752C-U module, white or black front. */
export function udcHtml(front: keyof typeof FRONTS = 'white'): string {
  const [model, homage, words] = FRONTS[front];
  const u = front;
  const ring = Array.from({ length: 60 }, (_, i) => {
    const lamp = i % 5 === 0
      ? '<rect class="led" x="-6.5" y="-224" width="13" height="24" rx="6.5"/><rect class="core" x="-2.8" y="-220" width="5.6" height="16" rx="2.8"/>'
      : '<circle class="led" cy="-214" r="7.5"/><circle class="core" cy="-214" r="3.6"/>';
    return `<g transform="rotate(${i * 6})" data-udc-led="${i}">${lamp}</g>`;
  }).join('');
  const NUM: [string, number, number][] = [['0', 400, 148], ['5', 491, 172], ['10', 556, 238], ['15', 582, 330], ['20', 556, 422], ['25', 491, 488], ['30', 400, 512], ['35', 309, 488], ['40', 244, 422], ['45', 218, 330], ['50', 244, 238], ['55', 309, 172]];
  return `<section class="wbs-mod stc-mod stc-udc stc-udc-${front}" data-rack-units="3" style="--rack-units:3" data-stc="${model.toLowerCase()}" aria-label="${model} 12-inch digital clock, ${words}" title="${model}: the 12-inch digital clock, ${words}, a ring of LEDs to the second (the LED clock's zone)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="${homage}">${model}</span></div>
    <div class="stc-face"><svg viewBox="130 65 540 530" role="img" aria-label="12-inch digital clock, ${words}">
      <defs>
        <linearGradient id="stcUdcCase${u}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" class="stc-udc-c0"/><stop offset="35%" class="stc-udc-c1"/><stop offset="100%" class="stc-udc-c2"/></linearGradient>
        <radialGradient id="stcUdcDial${u}" cx="50%" cy="46%" r="52%"><stop offset="0%" class="stc-udc-d0"/><stop offset="78%" class="stc-udc-d1"/><stop offset="94%" class="stc-udc-d2"/><stop offset="100%" class="stc-udc-d3"/></radialGradient>
        <radialGradient id="stcUdcShade${u}" cx="50%" cy="50%" r="50%"><stop offset="88%" stop-color="#000" stop-opacity="0"/><stop offset="97%" stop-color="#000" stop-opacity="0.16"/><stop offset="100%" stop-color="#000" stop-opacity="0.35"/></radialGradient>
        <linearGradient id="stcUdcWin${u}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#4d0000"/><stop offset="50%" stop-color="#6b0000"/><stop offset="100%" stop-color="#3b0000"/></linearGradient>
      </defs>
      <rect x="130" y="65" width="540" height="530" rx="6" fill="url(#stcUdcCase${u})" stroke="#0d0a0b" stroke-width="3"/>
      <line x1="134" y1="68" x2="666" y2="68" stroke="#5c5255" stroke-width="1.5" opacity="0.6"/>
      <circle cx="400" cy="330" r="244" fill="url(#stcUdcDial${u})"/><circle cx="400" cy="330" r="244" fill="url(#stcUdcShade${u})"/>
      <g class="stc-udc-ring" transform="translate(400 330)">${ring}</g>
      ${NUM.map(([t, x, y]) => `<text x="${x}" y="${y}" class="stc-udc-num">${t}</text>`).join('')}
      <text x="400" y="476" class="stc-udc-brand">LEITCH</text><text x="400" y="488" class="stc-udc-brand" style="font-size:5.2px;letter-spacing:0.9px">CLOCKS AND TECHNOLOGIES</text>
      <rect x="275" y="302" width="248" height="56" rx="2" fill="url(#stcUdcWin${u})" stroke="#1a1212" stroke-width="1"/>
      <g class="stc-udc-digits">${DX.map((x, n) => digitSvg(x, n)).join('')}
        ${COLON.map((x) => `<circle cx="${x}" cy="319" r="3.4"/><circle cx="${x}" cy="341" r="3.4"/>`).join('')}</g>
      <g transform="translate(534 304)" class="stc-udc-ap">
        <g data-udc-ap="am"><rect width="20" height="14" rx="7"/><text x="10" y="7.5">AM</text></g>
        <g data-udc-ap="pm" transform="translate(0 28)"><rect width="20" height="14" rx="7"/><text x="10" y="7.5">PM</text></g></g>
    </svg></div>
    <div class="wbs-mod-does">12-inch Digital Clock</div>
  </section>`;
}

/** What each clock shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the ring, the digits and AM / PM of every clock in `root`. Why: index.ts calls it each frame. */
export function paintUdc(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-udc').forEach((mod) => {
    const w = clockWall(mod.dataset.stc ?? 'm752c-u', zoneOf(LED_ID), now);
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

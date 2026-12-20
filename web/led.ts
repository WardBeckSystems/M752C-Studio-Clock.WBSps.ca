/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-L, the LED studio clock, 3 wide: a ring of 60 red LED bars round seven-segment HH:MM:SS (user, 2026-12-17,
 * the picture: the bars from the top to this second lit, this second bright, the rest dark; the zone above the digits).
 *
 * Why a separate file: one face, one file (module-folders). index.ts puts it in the LEITCH CLOCKS bucket.
 */

import { clockWall } from './rear';
import { wall, zoneOf, type Wall } from './zone';

/** The id of this face (its zone is kept under it). */
export const LED_ID = 'm752c-l';
/** The segments lit for each digit (a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle). */
export const SEGS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** Gives the seven segments of one digit at x (13 wide, 26 tall from y −13). Why: each is lit by its own class. */
export function digit(x: number, n: number): string {
  const w = 12, h = 26, t = 2.6, y = -13, half = h / 2 - 2.4;
  const r: Record<string, [number, number, number, number]> = {
    a: [x + 1.6, y, w - 3.2, t], b: [x + w - t, y + 1.6, t, half], c: [x + w - t, y + h / 2 + 0.8, t, half],
    d: [x + 1.6, y + h - t, w - 3.2, t], e: [x, y + h / 2 + 0.8, t, half], f: [x, y + 1.6, t, half], g: [x + 1.6, y + h / 2 - t / 2, w - 3.2, t],
  };
  return `<g data-stc-dig="${n}">${Object.entries(r).map(([k, [rx, ry, rw, rh]]) => `<rect data-seg="${k}" x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="1.2"/>`).join('')}</g>`;
}
/** The x of each of the six digits and of the two colons. */
const DX = [-52, -37, -14, 1, 24, 39];
const CX = [-19, 19];

/** Gives the HTML of the M752C-L module. */
export function ledHtml(): string {
  const bars = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180, five = i % 5 === 0, r1 = five ? 77 : 83, r2 = 95;
    const sx = Math.sin(a), cy = -Math.cos(a);
    return `<line data-stc-bar="${i}" x1="${(r1 * sx).toFixed(2)}" y1="${(r1 * cy).toFixed(2)}" x2="${(r2 * sx).toFixed(2)}" y2="${(r2 * cy).toFixed(2)}" stroke-width="${five ? 5.6 : 3.4}"/>`;
  }).join('');
  const colons = CX.map((x) => `<circle cx="${x}" cy="-6" r="1.9"/><circle cx="${x}" cy="6" r="1.9"/>`).join('');
  return `<section class="wbs-mod stc-mod stc-led" data-rack-units="3" style="--rack-units:3" data-stc="${LED_ID}" aria-label="M752C-L LED studio clock" title="M752C-L: the LED studio clock, the time of day in its zone (touch the zone to change it)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="5300CD">M752C-L</span></div>
    <div class="stc-face"><svg viewBox="-105 -105 210 210" role="img" aria-label="LED studio clock">
      <defs><filter id="stcLedGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle r="104" class="stc-led-glass"/>
      <g class="stc-bars" filter="url(#stcLedGlow)">${bars}</g>
      <text class="stc-zone" y="-33" role="button" tabindex="0" data-stc-zone="${LED_ID}"></text>
      <rect class="stc-digit-box" x="-62" y="-20" width="124" height="40" rx="6"/>
      <g class="stc-digits" filter="url(#stcLedGlow)">${DX.map((x, i) => digit(x, i)).join('')}<g class="stc-colons">${colons}</g></g>
    </svg></div>
    <div class="wbs-mod-does">LED Studio Clock · LTC · ANC</div>
  </section>`;
}

/** What each LED face shows now: the second of the ring and the six digits. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, { s: number; d: string; zone: string }>();
/** Draws the ring and the digits of every LED face in `root`. Why: index.ts calls it each frame. */
export function paintLed(root: Element, now = Date.now()): void {
  root.querySelectorAll<SVGSVGElement>('.stc-led svg').forEach((svg) => {
    const w: Wall = clockWall(LED_ID, zoneOf(LED_ID), now);
    const d = [w.hours, w.minutes, w.seconds].map((v) => String(v).padStart(2, '0')).join('');
    const was = shown.get(svg);
    if (was && was.s === w.seconds && was.d === d && was.zone === w.name) return;
    shown.set(svg, { s: w.seconds, d, zone: w.name });
    svg.querySelectorAll<SVGLineElement>('[data-stc-bar]').forEach((b) => {
      const i = +b.dataset.stcBar!;
      b.setAttribute('class', i === w.seconds ? 'stc-bar stc-now' : i < w.seconds ? 'stc-bar stc-past' : 'stc-bar');
    });
    svg.querySelectorAll<SVGGElement>('[data-stc-dig]').forEach((g) => {
      const on = SEGS[+d[+g.dataset.stcDig!]!]!;
      g.querySelectorAll<SVGRectElement>('rect').forEach((r) => r.setAttribute('class', on.includes(r.dataset.seg!) ? 'stc-on' : ''));
    });
    const z = svg.querySelector('.stc-zone');
    if (z && z.textContent !== w.name) z.textContent = w.name;
  });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-L, the LED studio clock, 3 wide: a ring of 60 red LED bars round seven-segment `HH:MM:SS` (user, 2026-12-17,
 * the picture: the bars from the top to this second lit, this second bright, the rest dark; the zone above the digits).
 *
 * Why a separate file: one face, one file (module-folders). index.ts puts it in the LEITCH (Leitch Technology) CLOCKS bucket.
 */

import { clockWall } from './rear';
import { wall, zoneOf, type Wall } from './zone';

/** The id of this face (its zone is kept under it). */
export const LED_ID = 'm752c-l';
/** The segments lit for each digit (a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle). */
export const SEGMENTS_OF_DIGIT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
/** Gives the seven segments of one digit at x (13 wide, 26 tall from y −13). Why: each is lit by its own class. */
export function digit(left: number, digitIndex: number): string {
  const width = 12, height = 26, thickness = 2.6, top = -13, half = height / 2 - 2.4;
  const segments: Record<string, [number, number, number, number]> = {
    a: [left + 1.6, top, width - 3.2, thickness], b: [left + width - thickness, top + 1.6, thickness, half], c: [left + width - thickness, top + height / 2 + 0.8, thickness, half],
    d: [left + 1.6, top + height - thickness, width - 3.2, thickness], e: [left, top + height / 2 + 0.8, thickness, half], f: [left, top + 1.6, thickness, half], g: [left + 1.6, top + height / 2 - thickness / 2, width - 3.2, thickness],
  };
  return `<g data-stc-dig="${digitIndex}">${Object.entries(segments).map(([segment, [segmentLeft, segmentTop, segmentWidth, segmentHeight]]) => `<rect data-seg="${segment}" x="${segmentLeft.toFixed(1)}" y="${segmentTop.toFixed(1)}" width="${segmentWidth.toFixed(1)}" height="${segmentHeight.toFixed(1)}" rx="1.2"/>`).join('')}</g>`;
}
/** The x of each of the six digits and of the two colons. */
const DIGIT_LEFTS = [-52, -37, -14, 1, 24, 39];
const COLON_CENTRES = [-19, 19];

/** Gives the HTML (HyperText Markup Language) of the M752C-L module. */
export function ledHtml(): string {
  const bars = Array.from({ length: 60 }, (_, barIndex) => {
    const angle = (barIndex * 6 * Math.PI) / 180, five = barIndex % 5 === 0, innerRadius = five ? 77 : 83, outerRadius = 95;
    const sine = Math.sin(angle), cosineUp = -Math.cos(angle);
    return `<line data-stc-bar="${barIndex}" x1="${(innerRadius * sine).toFixed(2)}" y1="${(innerRadius * cosineUp).toFixed(2)}" x2="${(outerRadius * sine).toFixed(2)}" y2="${(outerRadius * cosineUp).toFixed(2)}" stroke-width="${five ? 5.6 : 3.4}"/>`;
  }).join('');
  const colons = COLON_CENTRES.map((centre) => `<circle cx="${centre}" cy="-6" r="1.9"/><circle cx="${centre}" cy="6" r="1.9"/>`).join('');
  return `<section class="wbs-mod stc-mod stc-led" data-rack-units="3" style="--rack-units:3" data-stc="${LED_ID}" aria-label="M752C-L LED studio clock" title="M752C-L: the LED studio clock, the time of day in its zone (touch the zone to change it)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="5300CD">M752C-L</span></div>
    <div class="stc-face"><svg viewBox="-105 -105 210 210" role="img" aria-label="LED studio clock">
      <defs><filter id="stcLedGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <circle r="104" class="stc-led-glass"/>
      <g class="stc-bars" filter="url(#stcLedGlow)">${bars}</g>
      <text class="stc-zone" y="-33" role="button" tabindex="0" data-stc-zone="${LED_ID}"></text>
      <rect class="stc-digit-box" x="-62" y="-20" width="124" height="40" rx="6"/>
      <g class="stc-digits" filter="url(#stcLedGlow)">${DIGIT_LEFTS.map((left, digitIndex) => digit(left, digitIndex)).join('')}<g class="stc-colons">${colons}</g></g>
    </svg></div>
    <div class="wbs-mod-does">LED Studio Clock · LTC · ANC</div>
  </section>`;
}

/** What each LED face shows now: the second of the ring and the six digits. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, { second: number; digits: string; zone: string }>();
/** Draws the ring and the digits of every LED face in `root`. Why: index.ts calls it each frame. */
export function paintLed(root: Element, now = Date.now()): void {
  root.querySelectorAll<SVGSVGElement>('.stc-led svg').forEach((svg) => {
    const wallTime: Wall = clockWall(LED_ID, zoneOf(LED_ID), now);
    const digits = [wallTime.hours, wallTime.minutes, wallTime.seconds].map((value) => String(value).padStart(2, '0')).join('');
    const was = shown.get(svg);
    if (was && was.second === wallTime.seconds && was.digits === digits && was.zone === wallTime.name) return;
    shown.set(svg, { second: wallTime.seconds, digits: digits, zone: wallTime.name });
    svg.querySelectorAll<SVGLineElement>('[data-stc-bar]').forEach((bar) => {
      const barIndex = +bar.dataset.stcBar!;
      bar.setAttribute('class', barIndex === wallTime.seconds ? 'stc-bar stc-now' : barIndex < wallTime.seconds ? 'stc-bar stc-past' : 'stc-bar');
    });
    svg.querySelectorAll<SVGGElement>('[data-stc-dig]').forEach((digitGroup) => {
      const on = SEGMENTS_OF_DIGIT[+digits[+digitGroup.dataset.stcDig!]!]!;
      digitGroup.querySelectorAll<SVGRectElement>('rect').forEach((segment) => segment.setAttribute('class', on.includes(segment.dataset.seg!) ? 'stc-on' : ''));
    });
    const zoneElement = svg.querySelector('.stc-zone');
    if (zoneElement && zoneElement.textContent !== wallTime.name) zoneElement.textContent = wallTime.name;
  });
}

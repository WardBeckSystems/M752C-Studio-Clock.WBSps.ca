/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-W, the 14-inch wall clock (user, 2026-12-17: "Leitch ADC-5110 14", look at how chunky those arms are", their
 * photo): 3 wide, in bucket 3. A black square case, a white dial with black 1 … 12 and red 13 … 24, a square at each
 * five minutes, and the chunky hands: a wide blunt black hour hand, a long black minute hand, a broad red second hand
 * that steps once a second. The LED clock's zone.
 *
 * Why a separate file: one face, one file.
 */

import { LED_ID } from './led';
import { wall, zoneOf } from './zone';

const C = 300;
const pt = (deg: number, r: number) => [C + r * Math.sin((deg * Math.PI) / 180), C - r * Math.cos((deg * Math.PI) / 180)] as const;

/** Gives the HTML of the M752C-W module. */
export function wall14Html(): string {
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    return `<rect x="${big ? -7 : -3}" y="${big ? -232 : -230}" width="${big ? 14 : 6}" height="${big ? 14 : 12}" transform="translate(${C} ${C}) rotate(${i * 6})" fill="#111"/>`;
  }).join('');
  const nums = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1, [x, y] = pt(h * 30, 188), [rx, ry] = pt(h * 30 - 9, 140);
    return `<text x="${x}" y="${y}" class="stc-w14-n">${h}</text><text x="${rx}" y="${ry}" class="stc-w14-r">${h + 12}</text>`;
  }).join('');
  const screws = [[-70, -55], [70, -55], [-70, 55], [70, 55]].map(([x, y]) => `<circle cx="${C + x!}" cy="${C + y!}" r="5" fill="#b9bdc2" stroke="#555"/>`).join('');
  return `<section class="wbs-mod stc-mod stc-w14" data-rack-units="3" style="--rack-units:3" data-stc="m752c-w" aria-label="M752C-W 14-inch wall clock" title="M752C-W: the 14-inch wall clock, 24-hour red figures, chunky hands stepping each second (the LED clock's zone)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="ADC-5110">M752C-W</span></div>
    <div class="stc-face"><svg viewBox="0 0 600 600" role="img" aria-label="14-inch wall clock">
      <defs><radialGradient id="stcW14Case" cx="30%" cy="20%" r="90%"><stop offset="0%" stop-color="#2a2b2d"/><stop offset="100%" stop-color="#0b0b0c"/></radialGradient>
        <radialGradient id="stcW14Dial" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fbfbf9"/><stop offset="85%" stop-color="#f0f0ec"/><stop offset="100%" stop-color="#d7d7d2"/></radialGradient>
        <filter id="stcW14Sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="6" dy="9" stdDeviation="4" flood-opacity="0.35"/></filter></defs>
      <rect width="600" height="600" rx="6" fill="url(#stcW14Case)"/>
      <circle cx="${C}" cy="${C}" r="262" fill="#050505"/><circle cx="${C}" cy="${C}" r="254" fill="url(#stcW14Dial)"/>
      ${ticks}${nums}${screws}
      <text x="${C}" y="${C + 95}" class="stc-w14-brand">LEITCH</text>
      <text x="${C}" y="${C + 228}" class="stc-w14-usa">MADE IN USA</text>
      <g filter="url(#stcW14Sh)">
        <polygon data-w14="h" points="-18,40 18,40 15,-132 -15,-132" fill="#111"/>
        <polygon data-w14="m" points="-15,46 15,46 6,-224 -6,-224" fill="#111"/>
        <polygon data-w14="s" points="-20,76 20,76 5,-228 -5,-228" fill="#ff2418"/>
        <circle cx="${C}" cy="${C}" r="7" fill="#c8160e"/><circle cx="${C}" cy="${C}" r="3" fill="#7a0c07"/>
      </g>
    </svg></div>
    <div class="wbs-mod-does">14-inch Wall Clock</div>
  </section>`;
}

/** The second each clock shows. Why: the hands step once a second. */
const shown = new WeakMap<Element, string>();
/** Turns the hands of every clock in `root`. Why: index.ts calls it each frame. */
export function paintWall14(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-w14').forEach((mod) => {
    const w = wall(zoneOf(LED_ID), now);
    const key = `${w.h}:${w.m}:${w.s}`;
    if (shown.get(mod) === key) return;
    shown.set(mod, key);
    const deg: Record<string, number> = { h: ((w.h % 12) + w.m / 60) * 30, m: (w.m + w.s / 60) * 6, s: w.s * 6 };
    mod.querySelectorAll<SVGPolygonElement>('[data-w14]').forEach((p) => p.setAttribute('transform', `translate(${C} ${C}) rotate(${deg[p.dataset.w14!]})`));
  });
}

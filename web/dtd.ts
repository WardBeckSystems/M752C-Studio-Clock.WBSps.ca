/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-V, the digital time displays (user, 2026-12-17: the photos of a Leitch DTD-5200 and their drawing of its 1 RU
 * front; "there should be a rack of 5 of these", "and there should be a masking tape on this"): 6 wide, five blue
 * 1 RU panels stacked in an open module, big red `H:MM:SS` in three bays, AM / PM, 12-hour. Each panel its own zone (a
 * touch on its digits steps it) and a piece of masking tape on its blank, its zone's name until something is written.
 *
 * Why a separate file: one face, one file.
 */

import { clockWall } from './rear';
import { maskingTape, tapeStore } from '../../src/modules/masking-tape';
import { cityOf, wall, zoneOf } from './zone';

/** The five panels: their face ids and the city each starts in (major cities round the world; the wall clocks have the others). */
export const DTD_ROWS: [string, string][] = [['m752c-v.1', 'America/Toronto'], ['m752c-v.2', 'Asia/Hong_Kong'], ['m752c-v.3', 'America/Sao_Paulo'], ['m752c-v.4', 'Africa/Johannesburg'], ['m752c-v.5', 'Asia/Singapore']];
/** The masking tapes of the panels, by face id. */
export const dtdTapes = tapeStore('xtm.clocks.dtd');

/** The seven segments of the drawing (a digit 60 × 88, leaning 6°). */
const SEGMENT_POINTS: Record<string, string> = {
  a: '10,4 54,4 48,11 16,11', b: '56,6 54,42 47,38 49,13', c: '54,46 52,82 45,75 47,50', d: '6,84 50,84 44,77 12,77',
  e: '4,46 6,82 13,75 11,50', f: '6,6 8,42 15,38 13,13', g: '10,44 16,39 48,39 54,44 48,49 16,49',
};
const ON = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
const DIGIT_HORIZONTAL = [630, 713, 847, 930, 1064, 1147];

const screw = (horizontal: number, vertical: number) => `<g transform="translate(${horizontal} ${vertical})"><circle r="10.5" fill="#121417" opacity="0.5"/><circle r="9.5" fill="url(#stcDtdScrew)" stroke="#4a4f54" stroke-width="0.8"/><rect x="-3.2" y="-3.2" width="6.4" height="6.4" fill="#2c2f33" transform="rotate(20)"/></g>`;

/** Gives the HTML (HyperText Markup Language) of one 1 RU panel: face `id`, starting in zone `dflt`. */
function panel(id: string, fallbackZone: string, panelIndex: number): string {
  const digits = DIGIT_HORIZONTAL.map((horizontal, digitIndex) => `<g transform="translate(${horizontal} 43) skewX(-6)" data-dtd-dig="${digitIndex}">${Object.entries(SEGMENT_POINTS).map(([segmentName, points]) => `<polygon data-seg="${segmentName}" points="${points}"/>`).join('')}</g>`).join('');
  const ear = (horizontal: number, vertical: number) => `<rect x="${horizontal}" y="${vertical}" width="38" height="26" rx="13" fill="#fff" stroke="#8a9299" stroke-width="2"/>`;
  const zone = zoneOf(id, fallbackZone), name = cityOf(zone);
  const definitions = panelIndex ? '' : `<defs>
        <linearGradient id="stcDtdAlu" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#e2e5e8"/><stop offset="50%" stop-color="#c4c8cc"/><stop offset="100%" stop-color="#9aa0a6"/></linearGradient>
        <linearGradient id="stcDtdBlue" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1b74a8"/><stop offset="35%" stop-color="#2994cc"/><stop offset="70%" stop-color="#1f85bc"/><stop offset="100%" stop-color="#146999"/></linearGradient>
        <linearGradient id="stcDtdSheen" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.18"/><stop offset="18%" stop-color="#fff" stop-opacity="0.02"/><stop offset="82%" stop-color="#000" stop-opacity="0.02"/><stop offset="100%" stop-color="#000" stop-opacity="0.22"/></linearGradient>
        <linearGradient id="stcDtdWin" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#240202"/><stop offset="50%" stop-color="#360303"/><stop offset="100%" stop-color="#1a0101"/></linearGradient>
        <linearGradient id="stcDtdBay" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#4d0808"/><stop offset="50%" stop-color="#660d0d"/><stop offset="100%" stop-color="#470707"/></linearGradient>
        <radialGradient id="stcDtdScrew" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#fff"/><stop offset="45%" stop-color="#d4d8dc"/><stop offset="80%" stop-color="#7c8288"/><stop offset="100%" stop-color="#3b3f42"/></radialGradient>
      </defs>`;
  return `<div class="stc-dtd-row" data-dtd="${id}"><svg viewBox="0 0 1900 175" role="img" aria-label="Digital time display ${panelIndex + 1}, ${escapeHtml(name)}">${definitions}
      <rect width="1900" height="175" rx="4" fill="url(#stcDtdAlu)" stroke="#6c7278" stroke-width="1.5"/>
      <rect x="4" y="6" width="1892" height="163" rx="2" fill="url(#stcDtdBlue)"/><rect x="4" y="6" width="1892" height="163" rx="2" fill="url(#stcDtdSheen)"/>
      ${ear(14, 14)}${ear(14, 135)}${ear(1848, 14)}${ear(1848, 135)}
      <g transform="translate(52 71)"><rect width="132" height="33" rx="2" fill="#e6edf2" stroke="#0c3c5c" stroke-width="1"/><rect x="3" y="3" width="126" height="27" rx="1" fill="#186da3"/><text x="66" y="24.5" class="stc-dtd-badge">LEITCH</text><text x="66" y="46" class="stc-dtd-badge" style="font-size:9px;letter-spacing:1.6px">CLOCKS AND TECHNOLOGIES</text></g>
      <g data-stc-zone="${id}" data-stc-zone-default="${fallbackZone}" role="button" tabindex="0" class="stc-dtd-win"><title>${escapeHtml(name)}: touch for the next zone</title><rect x="595" y="29" width="710" height="117" rx="3" fill="url(#stcDtdWin)" stroke="#122d3d" stroke-width="2.5"/>
      <rect x="615" y="33" width="174" height="109" fill="url(#stcDtdBay)"/><rect x="832" y="33" width="174" height="109" fill="url(#stcDtdBay)"/><rect x="1049" y="33" width="174" height="109" fill="url(#stcDtdBay)"/>
      <g class="stc-dtd-digits">${digits}<circle cx="810" cy="68" r="5"/><circle cx="810" cy="108" r="5"/><circle cx="1027" cy="68" r="5"/><circle cx="1027" cy="108" r="5"/></g>
      </g><g class="stc-dtd-ap"><text x="1268" y="57" data-dtd-ap="am">AM</text><text x="1268" y="123" data-dtd-ap="pm">PM</text></g>
      ${screw(560, 43)}${screw(560, 132)}${screw(1340, 43)}${screw(1340, 132)}
      <g class="stc-dtd-silk"><text x="1765" y="64" font-size="25" font-weight="700" letter-spacing="1.2">DTD-5200</text><text x="1765" y="98" font-size="13.5">DIGITAL</text><text x="1765" y="114" font-size="13.5">TIME DISPLAY</text></g>
    </svg>${maskingTape(dtdTapes, id, name, { cls: 'stc-dtd-tape' })}</div>`;
}

const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** Gives the HTML of the M752C-V module: the five panels. */
export function dtdHtml(): string {
  return `<section class="wbs-mod stc-mod stc-dtd" data-rack-units="6" style="--rack-units:6" data-stc="m752c-v" aria-label="M752C-V digital time displays" title="M752C-V: five digital time displays, 12-hour, each its own zone (touch the digits), each its masking tape">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="DTD-5200">M752C-V</span></div>
    <div class="stc-well stc-dtd-well">${DTD_ROWS.map(([id, zone], panelIndex) => panel(id, zone, panelIndex)).join('')}</div>
    <div class="wbs-mod-does">Digital Time Display</div>
  </section>`;
}

const shown = new WeakMap<Element, string>();
/** Draws the digits and AM / PM of every display in `root`. Why: index.ts calls it each frame. */
export function paintDtd(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-dtd-row').forEach((module) => {
    const id = module.dataset.dtd!, wallTime = clockWall('m752c-v', zoneOf(id, DTD_ROWS.find((row) => row[0] === id)?.[1]), now);
    const hour12 = wallTime.hours % 12 || 12;
    const digits = `${hour12 < 10 ? ' ' : String(hour12)[0]}${hour12 % 10}${String(wallTime.minutes).padStart(2, '0')}${String(wallTime.seconds).padStart(2, '0')}`;
    const key = `${digits}|${wallTime.hours >= 12}`;
    if (shown.get(module) === key) return;
    shown.set(module, key);
    module.querySelectorAll<SVGGElement>('[data-dtd-dig]').forEach((digitGroup) => {
      const character = digits[+digitGroup.dataset.dtdDig!]!, on = character === ' ' ? '' : ON[+character]!;
      digitGroup.querySelectorAll<SVGPolygonElement>('polygon').forEach((polygon) => polygon.classList.toggle('on', on.includes(polygon.dataset.seg!)));
    });
    module.querySelector('[data-dtd-ap="am"]')?.classList.toggle('on', wallTime.hours < 12);
    module.querySelector('[data-dtd-ap="pm"]')?.classList.toggle('on', wallTime.hours >= 12);
  });
}

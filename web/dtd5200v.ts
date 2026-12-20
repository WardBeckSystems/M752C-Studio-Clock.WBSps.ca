/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-H, the digital time display (DTD (Digital Time Display), Leitch) stood on end (user, 2026-12-17: "Add to the leitch a modular timer that is
 * vertical called a DTD 5200V", the photos of the front and the back of a `DTD-5200`): one module wide. The front is the
 * 1 RU front turned on end: a black plate, LEITCH (Leitch Technology), the black glass held by four screws, the six red
 * digits stacked in pairs `HH / MM / SS` with a single round red LED between the pairs, `DTD-5200V / DIGITAL TIME DISPLAY`.
 *
 * `TIMECODE IN` is its LTC (Linear Timecode) `IN` (rear.ts clockWall): a running timecode patched to it, else this
 * computer's clock.
 *
 * A touch on the front turns the display round: the back, the black plate of the photo, `MADE IN CANADA`, the green
 * `TIMECODE IN` terminal (what is patched to its LTC `IN`), the red DIP switches, the `PARALLEL BCD OUTPUT` window
 * (BCD (Binary-Coded Decimal)). A touch on a switch moves it; a touch elsewhere on the back turns it to the front again.
 * The switches work:
 *   `1 HR 2 HR 4 HR 8 HR 16 HR 30 MIN`   the `OFFSET` added to the timecode (their sum)
 *   `UP=MINUS`                           the offset taken away
 *   `12/24`                              up: 12-hour (the hours 1 … 12); in `DATE`, day-month-year in place of month-day-year
 *   `INTENSITY`                          up: the digits dimmed
 *   `TIME(DATE)`                         up: the date (the page's date while the timecode comes in)
 * The switches and which side shows are kept (localStorage wbs-m752c-h).
 *
 * Why a separate file: one face, one file. Used by: index.ts.
 */

import { clockWall, patchName } from './rear';

/** The face id of the M752C-H (its LTC IN). */
const ID = 'm752c-h';

/** The seven segments of a digit 60 × 88 (the M752C-V's drawing), leaning 6°. */
const SEGMENT_POINTS: Record<string, string> = {
  a: '10,4 54,4 48,11 16,11', b: '56,6 54,42 47,38 49,13', c: '54,46 52,82 45,75 47,50', d: '6,84 50,84 44,77 12,77',
  e: '4,46 6,82 13,75 11,50', f: '6,6 8,42 15,38 13,13', g: '10,44 16,39 48,39 54,44 48,49 16,49',
};
const ON: Record<string, string> = { ' ': '', '-': 'g', 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };

/** The switches of the back, in order, and their legends. */
const DIPS = ['1 HR', '2 HR', '4 HR', '8 HR', '16 HR', '30 MIN', 'UP=MINUS', '12/24', 'INTENSITY', 'TIME(DATE)'];
const [, , , , , HALF_HOUR, MINUS, TWELVE_HOUR, DIM, DATE] = DIPS.map((_, switchIndex) => switchIndex);

/** The kept state: the switches (up = on) and the side that shows. */
interface SavedState { dips: boolean[]; back: boolean }
const KEY = 'wbs-m752c-h';
let saved: SavedState = (() => {
  try { const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as SavedState | null; if (stored && Array.isArray(stored.dips)) return { dips: DIPS.map((_, switchIndex) => !!stored.dips[switchIndex]), back: !!stored.back }; } catch { /* none kept */ }
  return { dips: DIPS.map(() => false), back: false };
})();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private window */ } };

/** The rows of digits (their tops) and the digits' left edges, in the 120 × 440 front. */
const ROWS = [78, 178, 278], COLUMNS = [22, 62];
/** The scale of a digit (60 × 88 → 33 × 48). */
const DIGIT_SCALE = 0.55;

const screw = (across: number, down: number) => `<g transform="translate(${across} ${down})"><circle r="4.2" fill="url(#stcDtdvScrew)" stroke="#2a2d31" stroke-width="0.5"/><rect x="-1.4" y="-1.4" width="2.8" height="2.8" fill="#1a1c1f" transform="rotate(20)"/></g>`;

/** The front: the plate, the glass, the six digits and the two dots, the lettering. */
function front(): string {
  const digits = ROWS.flatMap((top, rowIndex) => COLUMNS.map((left, columnIndex) => `<g transform="translate(${left} ${top}) scale(${DIGIT_SCALE}) skewX(-6)" data-dtdv-dig="${rowIndex * 2 + columnIndex}">${Object.entries(SEGMENT_POINTS).map(([segment, points]) => `<polygon data-seg="${segment}" points="${points}"/>`).join('')}</g>`)).join('');
  return `<g class="stc-dtdv-front">
    <rect width="120" height="440" rx="3" fill="url(#stcDtdvPlate)" stroke="#000" stroke-width="1"/>
    <text class="stc-dtdv-brand" x="60" y="26">LEITCH</text><text class="stc-dtdv-small" x="60" y="39" style="font-size:6px;letter-spacing:0.3px">CLOCKS AND TECHNOLOGIES</text>
    <rect x="10" y="50" width="100" height="300" rx="2" fill="url(#stcDtdvGlass)" stroke="#000" stroke-width="1.5"/>
    <rect x="12" y="52" width="96" height="40" fill="url(#stcDtdvGlare)" opacity="0.5"/>
    ${screw(16, 56)}${screw(104, 56)}${screw(16, 344)}${screw(104, 344)}
    <g class="stc-dtdv-digits">${digits}<circle cx="60" cy="152" r="3.2"/><circle cx="60" cy="252" r="3.2"/></g>
    <g class="stc-dtdv-silk"><text x="60" y="384" font-size="15" font-weight="700" letter-spacing="0.8">DTD-5200V</text><text x="60" y="402" font-size="8.2">DIGITAL</text><text x="60" y="413" font-size="8.2">TIME DISPLAY</text></g>
  </g>`;
}

/** The back: the plate of the photo, the terminal, the switches, the BCD window. */
function back(): string {
  const timecodeIn = patchName(ID);
  const dips = DIPS.map((name, switchIndex) => {
    const top = 132 + switchIndex * 19, up = saved.dips[switchIndex];
    return `<g data-dtdv-dip="${switchIndex}" class="stc-dtdv-dip" role="button" tabindex="0" aria-pressed="${up}"><title>${name}: touch to switch</title>
      <rect x="8" y="${top - 2}" width="104" height="18" fill="transparent"/>
      <text class="stc-dtdv-leg" x="64" y="${top + 10.5}">${name}</text>
      <rect x="70" y="${top}" width="34" height="14" rx="1" fill="#c3262a" stroke="#6b0e10" stroke-width="0.8"/>
      <text class="stc-dtdv-n" x="71.5" y="${top + 9.5}">${switchIndex + 1}</text>
      <rect x="${up ? 92 : 82}" y="${top + 2.5}" width="10" height="9" rx="0.8" fill="#f2f2ee"/></g>`;
  }).join('');
  return `<g class="stc-dtdv-back">
    <rect width="120" height="440" rx="3" fill="url(#stcDtdvPlate)" stroke="#000" stroke-width="1"/>
    <text class="stc-dtdv-small" x="60" y="20">MADE IN CANADA</text>
    <g transform="translate(36 34)"><rect width="48" height="28" rx="2" fill="#2fa65a" stroke="#14532b"/>
      <circle cx="13" cy="10" r="6" fill="#c9a94a" stroke="#6b5520"/><path d="M8,10 H18" stroke="#6b5520" stroke-width="1.4"/>
      <circle cx="35" cy="10" r="6" fill="#c9a94a" stroke="#6b5520"/><path d="M30,10 H40" stroke="#6b5520" stroke-width="1.4"/>
      <rect x="6" y="19" width="36" height="6" fill="#1d6e3a"/></g>
    <text class="stc-dtdv-small" x="60" y="76">TIMECODE IN</text>
    <text class="stc-dtdv-src" x="60" y="92">${escapeText(timecodeIn.slice(0, 18))}</text>
    <text class="stc-dtdv-small" x="60" y="118">SET: TOUCH A SWITCH</text>
    ${dips}
    <text class="stc-dtdv-small" x="60" y="342">PARALLEL BCD OUTPUT</text>
    <rect x="16" y="348" width="88" height="22" rx="2" fill="#050506" stroke="#3a3d42"/>
    <text class="stc-dtdv-bcd" x="60" y="363" data-dtdv-bcd="1"></text>
    <text class="stc-dtdv-brand" x="60" y="398">LEITCH</text><text class="stc-dtdv-small" x="60" y="410" style="font-size:6px;letter-spacing:0.3px">CLOCKS AND TECHNOLOGIES</text>
    <text class="stc-dtdv-small" x="60" y="424">DTD-5200V SERIES</text>
  </g>`;
}

const escapeText = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);

/** Gives the HTML (HyperText Markup Language) of the M752C-H module. */
export function dtd5200VerticalHtml(): string {
  return `<section class="wbs-mod stc-mod stc-dtdv${saved.dips[DIM] ? ' stc-dtdv-dim' : ''}" data-stc="m752c-h" aria-label="M752C-H vertical digital time display" title="M752C-H: the digital time display stood on end. TIMECODE IN: its LTC IN key. Touch it to turn it round (the switches on its back)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="DTD-5200V">M752C-H</span></div>
    <div class="stc-well"><svg viewBox="0 0 120 440" role="img" aria-label="${saved.back ? 'The back: the switches' : 'Digital time display'}" data-dtdv="1">
      <defs>
        <linearGradient id="stcDtdvPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26282c"/><stop offset="0.5" stop-color="#141518"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
        <linearGradient id="stcDtdvGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0405"/><stop offset="0.5" stop-color="#120607"/><stop offset="1" stop-color="#070203"/></linearGradient>
        <linearGradient id="stcDtdvGlare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="stcDtdvScrew" cx="35%" cy="35%" r="65%"><stop offset="0" stop-color="#c9cdd2"/><stop offset="0.6" stop-color="#6c7278"/><stop offset="1" stop-color="#2b2e32"/></radialGradient>
      </defs>
      ${saved.back ? back() : front()}
    </svg></div>
    <div class="wbs-mod-does">Time Display</div>
  </section>`;
}

/** Turns the display round, or moves a switch of its back. True when the touch was the M752C-H's. */
export function dtd5200VerticalTouch(target: Element): boolean {
  if (!target.closest('svg[data-dtdv]')) return false;
  const dip = target.closest<SVGElement>('[data-dtdv-dip]');
  if (dip && saved.back) saved.dips[+dip.dataset.dtdvDip!] = !saved.dips[+dip.dataset.dtdvDip!];
  else saved.back = !saved.back;
  keep();
  redraw(target.closest('.stc-dtdv'));
  return true;
}

/** Draws the module again in place (its side, its switches). */
function redraw(module: Element | null): void {
  if (!module) return;
  const holder = document.createElement('div');
  holder.innerHTML = dtd5200VerticalHtml();
  const fresh = holder.firstElementChild!;
  module.className = fresh.className;
  module.querySelector('.stc-well')!.replaceWith(fresh.querySelector('.stc-well')!);
  shown.delete(module);
}


/** Gives the six characters the display shows now: `HHMMSS`, the date, or dashes with no timecode in. */
function text(now: number): string {
  // its LTC IN: the patched timecode, else this computer's clock (no reader: user, 2026-12-17 "more computer")
  const wallTime = clockWall(ID, 'local', now), base = wallTime.hours * 3600 + wallTime.minutes * 60 + wallTime.seconds;
  const switches = saved.dips;
  if (switches[DATE]) {
    const date = new Date(now), pad = (value: number) => String(value).padStart(2, '0');
    const [month, day, year] = [pad(date.getMonth() + 1), pad(date.getDate()), pad(date.getFullYear() % 100)];
    return switches[TWELVE_HOUR] ? `${day}${month}${year}` : `${month}${day}${year}`;
  }
  const offsetSeconds = ([1, 2, 4, 8, 16].reduce((sum, hours, switchIndex) => sum + (switches[switchIndex] ? hours : 0), 0) + (switches[HALF_HOUR] ? 0.5 : 0)) * 3600 * (switches[MINUS] ? -1 : 1);
  const seconds = Math.floor((((base + offsetSeconds) % 86400) + 86400) % 86400);
  let hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60, secondOfMinute = seconds % 60;
  if (switches[TWELVE_HOUR]) hours = hours % 12 || 12;
  const hoursText = switches[TWELVE_HOUR] && hours < 10 ? ` ${hours}` : String(hours).padStart(2, '0');
  return `${hoursText}${String(minutes).padStart(2, '0')}${String(secondOfMinute).padStart(2, '0')}`;
}

const shown = new WeakMap<Element, string>();
/** Draws the digits (or the BCD of the back) of every M752C-H in `root`. Why: index.ts calls it each frame. */
export function paintDtd5200Vertical(root: Element, now = Date.now()): void {
  const modules = root.querySelectorAll<HTMLElement>('.stc-dtdv');
  if (!modules.length) return;
  const shownText = text(now);
  modules.forEach((module) => {
    if (shown.get(module) === shownText) return;
    shown.set(module, shownText);
    module.querySelectorAll<SVGGElement>('[data-dtdv-dig]').forEach((digitGroup) => {
      const on = ON[shownText[+digitGroup.dataset.dtdvDig!]!] ?? '';
      digitGroup.querySelectorAll<SVGPolygonElement>('polygon').forEach((segment) => segment.classList.toggle('on', on.includes(segment.dataset.seg!)));
    });
    module.querySelector('.stc-dtdv-digits')?.classList.toggle('stc-dtdv-live', shownText !== '------');
    // the back: the BCD of each digit, four bits a digit
    const bcd = module.querySelector('[data-dtdv-bcd]');
    if (bcd) bcd.textContent = shownText === '------' ? '-------- -------- --------' : [0, 2, 4].map((digitIndex) => [digitIndex, digitIndex + 1].map((characterIndex) => (shownText[characterIndex] === ' ' ? 0 : +shownText[characterIndex]!).toString(2).padStart(4, '0')).join('')).join(' ');
  });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-H, the digital time display stood on end (user, 2026-12-17: "Add to the leitch a modular timer that is
 * vertical called a DTD 5200V", the photos of the front and the back of a DTD-5200): one module wide. The front is the
 * 1 RU front turned on end: a black plate, LEITCH, the black glass held by four screws, the six red digits stacked in
 * pairs HH / MM / SS with a single round red LED between the pairs, DTD-5200V / DIGITAL TIME DISPLAY.
 *
 * TIMECODE IN is the timecode that receiver 1 (M752R-1) reads from the Tap. With no timecode in, the digits show
 * dashes, as the display itself does. The timecode runs on between the Tap's replies.
 *
 * A touch on the front turns the display round: the back, the black plate of the photo, MADE IN CANADA, the green
 * TIMECODE IN terminal (what receiver 1 reads), the red DIP switches, the PARALLEL BCD OUTPUT window. A touch on a
 * switch moves it; a touch elsewhere on the back turns it to the front again. The switches work:
 *   1 HR 2 HR 4 HR 8 HR 16 HR 30 MIN   the OFFSET added to the timecode (their sum)
 *   UP=MINUS                           the offset taken away
 *   12/24                              up: 12-hour (the hours 1 … 12); in DATE, D-M-Y in place of M-D-Y
 *   INTENSITY                          up: the digits dimmed
 *   TIME(DATE)                         up: the date (the page's date while the timecode comes in)
 * The switches and which side shows are kept (localStorage wbs-m752c-h).
 *
 * Why a separate file: one face, one file. Used by: index.ts.
 */

import { ltc, readerOf, daySecOf, RATES, type Rate } from '../../LTC.WBSps.ca/web/ltc';

/** The seven segments of a digit 60 × 88 (the M752C-V's drawing), leaning 6°. */
const SEG: Record<string, string> = {
  a: '10,4 54,4 48,11 16,11', b: '56,6 54,42 47,38 49,13', c: '54,46 52,82 45,75 47,50', d: '6,84 50,84 44,77 12,77',
  e: '4,46 6,82 13,75 11,50', f: '6,6 8,42 15,38 13,13', g: '10,44 16,39 48,39 54,44 48,49 16,49',
};
const ON: Record<string, string> = { ' ': '', '-': 'g', 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };

/** The switches of the back, in order, and their legends. */
const DIPS = ['1 HR', '2 HR', '4 HR', '8 HR', '16 HR', '30 MIN', 'UP=MINUS', '12/24', 'INTENSITY', 'TIME(DATE)'];
const [, , , , , MIN30, MINUS, H12, DIM, DATE] = DIPS.map((_, i) => i);

/** The kept state: the switches (up = on) and the side that shows. */
interface St { dips: boolean[]; back: boolean }
const KEY = 'wbs-m752c-h';
let st: St = (() => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as St | null; if (v && Array.isArray(v.dips)) return { dips: DIPS.map((_, i) => !!v.dips[i]), back: !!v.back }; } catch { /* none kept */ }
  return { dips: DIPS.map(() => false), back: false };
})();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* private window */ } };

/** The rows of digits (their tops) and the digits' left edges, in the 120 × 440 front. */
const ROWS = [78, 178, 278], COLS = [22, 62];
/** The scale of a digit (60 × 88 → 33 × 48). */
const K = 0.55;

const screw = (x: number, y: number) => `<g transform="translate(${x} ${y})"><circle r="4.2" fill="url(#stcDtdvScrew)" stroke="#2a2d31" stroke-width="0.5"/><path d="M-2.6,0 H2.6 M0,-2.6 V2.6" stroke="#1a1c1f" stroke-width="0.9"/></g>`;

/** The front: the plate, the glass, the six digits and the two dots, the lettering. */
function front(): string {
  const digits = ROWS.flatMap((y, r) => COLS.map((x, c) => `<g transform="translate(${x} ${y}) scale(${K}) skewX(-6)" data-dtdv-dig="${r * 2 + c}">${Object.entries(SEG).map(([k, p]) => `<polygon data-seg="${k}" points="${p}"/>`).join('')}</g>`)).join('');
  return `<g class="stc-dtdv-front">
    <rect width="120" height="440" rx="3" fill="url(#stcDtdvPlate)" stroke="#000" stroke-width="1"/>
    <text class="stc-dtdv-brand" x="60" y="28">LEITCH</text>
    <rect x="10" y="50" width="100" height="300" rx="2" fill="url(#stcDtdvGlass)" stroke="#000" stroke-width="1.5"/>
    <rect x="12" y="52" width="96" height="40" fill="url(#stcDtdvGlare)" opacity="0.5"/>
    ${screw(16, 56)}${screw(104, 56)}${screw(16, 344)}${screw(104, 344)}
    <g class="stc-dtdv-digits">${digits}<circle cx="60" cy="152" r="3.2"/><circle cx="60" cy="252" r="3.2"/></g>
    <g class="stc-dtdv-silk"><text x="60" y="384" font-size="15" font-weight="700" letter-spacing="0.8">DTD-5200V</text><text x="60" y="402" font-size="8.2">DIGITAL</text><text x="60" y="413" font-size="8.2">TIME DISPLAY</text></g>
  </g>`;
}

/** The back: the plate of the photo, the terminal, the switches, the BCD window. */
function back(): string {
  const src = readerOf(ltc.state, 0);
  const tcIn = !ltc.online ? 'NO TAP' : src?.label || src?.source || 'NOTHING';
  const dips = DIPS.map((name, i) => {
    const y = 132 + i * 19, up = st.dips[i];
    return `<g data-dtdv-dip="${i}" class="stc-dtdv-dip" role="button" tabindex="0" aria-pressed="${up}"><title>${name}: touch to switch</title>
      <rect x="8" y="${y - 2}" width="104" height="18" fill="transparent"/>
      <text class="stc-dtdv-leg" x="64" y="${y + 10.5}">${name}</text>
      <rect x="70" y="${y}" width="34" height="14" rx="1" fill="#c3262a" stroke="#6b0e10" stroke-width="0.8"/>
      <text class="stc-dtdv-n" x="71.5" y="${y + 9.5}">${i + 1}</text>
      <rect x="${up ? 92 : 82}" y="${y + 2.5}" width="10" height="9" rx="0.8" fill="#f2f2ee"/></g>`;
  }).join('');
  return `<g class="stc-dtdv-back">
    <rect width="120" height="440" rx="3" fill="url(#stcDtdvPlate)" stroke="#000" stroke-width="1"/>
    <text class="stc-dtdv-small" x="60" y="20">MADE IN CANADA</text>
    <g transform="translate(36 34)"><rect width="48" height="28" rx="2" fill="#2fa65a" stroke="#14532b"/>
      <circle cx="13" cy="10" r="6" fill="#c9a94a" stroke="#6b5520"/><path d="M8,10 H18" stroke="#6b5520" stroke-width="1.4"/>
      <circle cx="35" cy="10" r="6" fill="#c9a94a" stroke="#6b5520"/><path d="M30,10 H40" stroke="#6b5520" stroke-width="1.4"/>
      <rect x="6" y="19" width="36" height="6" fill="#1d6e3a"/></g>
    <text class="stc-dtdv-small" x="60" y="76">TIMECODE IN</text>
    <text class="stc-dtdv-src" x="60" y="92">${esc(tcIn.slice(0, 18))}</text>
    <text class="stc-dtdv-small" x="60" y="118">SET: TOUCH A SWITCH</text>
    ${dips}
    <text class="stc-dtdv-small" x="60" y="342">PARALLEL BCD OUTPUT</text>
    <rect x="16" y="348" width="88" height="22" rx="2" fill="#050506" stroke="#3a3d42"/>
    <text class="stc-dtdv-bcd" x="60" y="363" data-dtdv-bcd="1"></text>
    <text class="stc-dtdv-brand" x="60" y="404">LEITCH</text>
    <text class="stc-dtdv-small" x="60" y="418">DTD-5200V SERIES</text>
  </g>`;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Gives the HTML of the M752C-H module. */
export function dtd5200vHtml(): string {
  return `<section class="wbs-mod stc-mod stc-dtdv${st.dips[DIM] ? ' stc-dtdv-dim' : ''}" data-stc="m752c-h" aria-label="M752C-H vertical digital time display" title="M752C-H: the digital time display stood on end. TIMECODE IN: receiver 1. Touch it to turn it round (the switches on its back)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="DTD-5200V">M752C-H</span></div>
    <div class="stc-well"><svg viewBox="0 0 120 440" role="img" aria-label="${st.back ? 'The back: the switches' : 'Digital time display'}" data-dtdv="1">
      <defs>
        <linearGradient id="stcDtdvPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26282c"/><stop offset="0.5" stop-color="#141518"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
        <linearGradient id="stcDtdvGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0405"/><stop offset="0.5" stop-color="#120607"/><stop offset="1" stop-color="#070203"/></linearGradient>
        <linearGradient id="stcDtdvGlare" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <radialGradient id="stcDtdvScrew" cx="35%" cy="35%" r="65%"><stop offset="0" stop-color="#c9cdd2"/><stop offset="0.6" stop-color="#6c7278"/><stop offset="1" stop-color="#2b2e32"/></radialGradient>
      </defs>
      ${st.back ? back() : front()}
    </svg></div>
    <div class="wbs-mod-does">Time Display</div>
  </section>`;
}

/** Turns the display round, or moves a switch of its back. True when the touch was the M752C-H's. */
export function dtd5200vTouch(t: Element): boolean {
  if (!t.closest('svg[data-dtdv]')) return false;
  const dip = t.closest<SVGElement>('[data-dtdv-dip]');
  if (dip && st.back) st.dips[+dip.dataset.dtdvDip!] = !st.dips[+dip.dataset.dtdvDip!];
  else st.back = !st.back;
  keep();
  redraw(t.closest('.stc-dtdv'));
  return true;
}

/** Draws the module again in place (its side, its switches). */
function redraw(mod: Element | null): void {
  if (!mod) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = dtd5200vHtml();
  const fresh = tmp.firstElementChild!;
  mod.className = fresh.className;
  mod.querySelector('.stc-well')!.replaceWith(fresh.querySelector('.stc-well')!);
  shown.delete(mod);
}

/** The last word of receiver 1 and when it came (the timecode runs on between the replies). */
let anchor: { rate: Rate; sec: number; at: number } | null = null;
let stamp = -1;

/** Gives the six characters the display shows now: HHMMSS, the date, or dashes with no timecode in. */
function text(now: number): string {
  if (ltc.stamp !== stamp) {
    stamp = ltc.stamp;
    const r = readerOf(ltc.state, 0);
    const rate = RATES.find((x) => x.name === r?.rate);
    if (r?.locked && rate && r.tc) {
      const sec = daySecOf(rate, r.tc), t = performance.now();
      const guess = anchor && anchor.rate === rate ? anchor.sec + (t - anchor.at) / 1000 : NaN;
      if (!(Math.abs(guess - sec) < (2 * rate.den) / rate.num)) anchor = { rate, sec, at: t };
    } else anchor = null;
  }
  if (!anchor) return '------';
  const d = st.dips;
  if (d[DATE]) {
    const t = new Date(now), p = (n: number) => String(n).padStart(2, '0');
    const [m, day, y] = [p(t.getMonth() + 1), p(t.getDate()), p(t.getFullYear() % 100)];
    return d[H12] ? `${day}${m}${y}` : `${m}${day}${y}`;
  }
  const off = ([1, 2, 4, 8, 16].reduce((s, h, i) => s + (d[i] ? h : 0), 0) + (d[MIN30] ? 0.5 : 0)) * 3600 * (d[MINUS] ? -1 : 1);
  const sec = Math.floor((((anchor.sec + (performance.now() - anchor.at) / 1000 + off) % 86400) + 86400) % 86400);
  let h = Math.floor(sec / 3600);
  const m = Math.floor(sec / 60) % 60, s = sec % 60;
  if (d[H12]) h = h % 12 || 12;
  const hh = d[H12] && h < 10 ? ` ${h}` : String(h).padStart(2, '0');
  return `${hh}${String(m).padStart(2, '0')}${String(s).padStart(2, '0')}`;
}

const shown = new WeakMap<Element, string>();
/** Draws the digits (or the BCD of the back) of every M752C-H in `root`. Why: index.ts calls it each frame. */
export function paintDtd5200v(root: Element, now = Date.now()): void {
  const mods = root.querySelectorAll<HTMLElement>('.stc-dtdv');
  if (!mods.length) return;
  const d = text(now);
  mods.forEach((mod) => {
    if (shown.get(mod) === d) return;
    shown.set(mod, d);
    mod.querySelectorAll<SVGGElement>('[data-dtdv-dig]').forEach((g) => {
      const on = ON[d[+g.dataset.dtdvDig!]!] ?? '';
      g.querySelectorAll<SVGPolygonElement>('polygon').forEach((p) => p.classList.toggle('on', on.includes(p.dataset.seg!)));
    });
    mod.querySelector('.stc-dtdv-digits')?.classList.toggle('stc-dtdv-live', d !== '------');
    // the back: the BCD of each digit, four bits a digit
    const bcd = mod.querySelector('[data-dtdv-bcd]');
    if (bcd) bcd.textContent = d === '------' ? '-------- -------- --------' : [0, 2, 4].map((i) => [i, i + 1].map((j) => (d[j] === ' ' ? 0 : +d[j]!).toString(2).padStart(4, '0')).join('')).join(' ');
  });
}

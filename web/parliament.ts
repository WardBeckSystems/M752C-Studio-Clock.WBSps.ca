/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-P, the Ward-Beck PARLIAMENTARY PROTOTYPE: a metric day-hour countdown (user, 2026-12-17: "I would like this
 * clock added to the clock library", their page ward_beck_parliamentary_prototype_clock.html). 3 wide. A backlit white
 * dial with a blue edge light, 100 metric divisions, 0 … 9 running counter-clockwise from the top with 00 … 90 inside in
 * red, the maple leaf, PARLIAMENTARY PROTOTYPE / WARD-BECK / METRIC DAY HOUR, the red LED at six pulsing each second.
 * Four swim-meet hands, all counter-clockwise: short blue the metric hour (0 … 9), orange the metric minute (100 to the
 * hour), the big red seconds (a turn a minute), green the 20 s split pace.
 *
 * Its page's controls are keys here: START / PAUSE, RESET, the length (10, 5 or 1 metric hours: a touch steps it),
 * the speed (1×, 10×, 60×, 600×: a touch steps it), SYNC (this computer's time of day, in metric hours), LIGHT (the backlight). The readout under the dial is the metric
 * hours left. It starts running, as its page did, and keeps its place in this browser (localStorage).
 *
 * Why a separate file: one face, one file. A Ward-Beck face, so it carries no Leitch homage number.
 */

const C = 300;
const KEY = 'wbs-m752c-p';
const LENGTHS = [36000, 18000, 3600];
const SPEEDS = [1, 10, 60, 600];
const MH = 3600; // a metric hour of the prototype is an hour of seconds: 10 MH = 36000 s

interface P { dur: number; left: number; at: number; run: boolean; speed: number; light: boolean; sync?: boolean }
/** `left` seconds were left at `at` (ms); running, they go down `speed` times as fast as the clock on the wall. */
const p: P = (() => {
  const d: P = { dur: 36000, left: 36000, at: Date.now(), run: true, speed: 1, light: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return d; }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };
const leftAt = (now: number) => Math.max(0, p.left - (p.run ? ((now - p.at) / 1000) * p.speed : 0));
/** Fixes what is left at `now` as the new start. Why: before any change of speed or run. */
const settle = (now: number) => { p.left = leftAt(now); p.at = now; };
/**
 * SYNC: the computer's time of day in metric time, the maths of the day (user, 2026-12-17: "this should have a synch
 * to computer", "it should become the math of the day"). A day is 10 metric hours (MH) of 100 metric minutes of 100
 * metric seconds: 1 MH = 8 640 s, 1 metric minute = 86.4 s, 1 metric second = 0.864 s. The hands then show the
 * metric time itself: blue the MH, orange the metric minute, red the metric second (a turn a metric minute), green
 * the 20-metric-second split.
 */
const DAY = 86_400;
/** The seconds of the day passed on this computer's clock at `now`. */
const ofDay = (now: number) => { const d = new Date(now); return (now - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 1000; };
function sync(now: number): void { settle(now); Object.assign(p, { run: true, sync: true }); }

const HANDS = ['blue', 'orange', 'green', 'red'] as const;

/** Gives the HTML of the M752C-P module. */
/**
 * The maker's name on the dial, the brand of the theme (user, 2026-12-17: "should not be ward beck should be brand
 * specific"): LEITCH, McCURDY, MXL, BRITISH WARD-BECK, APK, else WARD-BECK. Why: paintParliament keeps it in step.
 */
function brandWord(): string {
  const c = document.body?.classList;
  if (!c) return 'WARD-BECK';
  if (c.contains('theme-leitch')) return 'LEITCH';
  if ([...c].some((k) => k.startsWith('theme-mccurdy'))) return 'McCURDY';
  if (c.contains('theme-mxl')) return 'MXL';
  if (c.contains('theme-wbs-uk')) return 'BRITISH WARD-BECK';
  if (c.contains('theme-apk') || document.documentElement.classList.contains('xtm-apk-layout')) return 'APK';
  return 'WARD-BECK';
}

/** The line under the maker's name: CLOCKS AND TECHNOLOGIES after LEITCH (user, 2026-12-19), else nothing. */
function brandSub(): string {
  return document.body?.classList.contains('theme-leitch') ? 'CLOCKS AND TECHNOLOGIES' : '';
}

export function parliamentHtml(): string {
  const ticks = Array.from({ length: 100 }, (_, i) => {
    const major = i % 10 === 0, half = i % 5 === 0 && !major;
    return `<rect x="${major ? 295.5 : half ? 297 : 298.5}" y="${major ? 88 : 90}" width="${major ? 9 : half ? 6 : 3}" height="${major ? 11 : 7}" transform="rotate(${(i * 3.6).toFixed(1)} ${C} ${C})"/>`;
  }).join('');
  const at = (idx: number, r: number) => { const rad = (-(idx * 36) - 90) * (Math.PI / 180); return `x="${(C + Math.cos(rad) * r).toFixed(1)}" y="${(C + Math.sin(rad) * r).toFixed(1)}"`; };
  const hours = Array.from({ length: 10 }, (_, i) => `<text ${at(i, 162)}>${i}</text>`).join('');
  const metric = Array.from({ length: 10 }, (_, i) => `<text ${at(i, 124)}>${String(i * 10).padStart(2, '0')}</text>`).join('');
  const use = (fill?: string) => HANDS.map((h) => `<use href="#stcPShape-${h}" data-parl-hand="${h}"${fill ? ` fill="${fill}"` : ` class="stc-parl-${h}"`}/>`).join('');
  const key = (k: string, label: string, tip: string) => `<button type="button" class="wbs-key" data-parl-key="${k}" title="${tip}">${label}</button>`;
  return `<section class="wbs-mod stc-mod stc-parl" data-rack-units="3" style="--rack-units:3" data-stc="m752c-p" aria-label="M752C-P Ward-Beck parliamentary prototype, metric day-hour countdown" title="M752C-P: the Ward-Beck parliamentary prototype, a metric day-hour countdown, four counter-clockwise hands">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M752C-P</span></div>
    <div class="stc-face"><svg viewBox="44 44 512 512" role="img" aria-label="Metric day-hour countdown" data-parl-dial>
      <defs>
        <linearGradient id="stcPCase" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#272b32"/><stop offset="50%" stop-color="#17191e"/><stop offset="100%" stop-color="#0c0e11"/></linearGradient>
        <radialGradient id="stcPLit" cx="50%" cy="50%" r="54%"><stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#f2f7fc"/><stop offset="85%" stop-color="#d7ebfc"/><stop offset="100%" stop-color="#9ad0fa"/></radialGradient>
        <radialGradient id="stcPRoom" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#e8ebee"/><stop offset="72%" stop-color="#dce1e5"/><stop offset="95%" stop-color="#bfc6cc"/><stop offset="100%" stop-color="#a2aab1"/></radialGradient>
        <radialGradient id="stcPRim" cx="50%" cy="46%" r="52%"><stop offset="76%" stop-color="#7cc4ff" stop-opacity="0"/><stop offset="90%" stop-color="#6bbdff" stop-opacity="0.32"/><stop offset="97%" stop-color="#7fd0ff" stop-opacity="0.72"/><stop offset="100%" stop-color="#a8e1ff" stop-opacity="0.95"/></radialGradient>
        <linearGradient id="stcPTop" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" stop-color="#9ad8ff" stop-opacity="0.65"/><stop offset="35%" stop-color="#7cc4ff" stop-opacity="0.18"/><stop offset="100%" stop-color="#7cc4ff" stop-opacity="0"/></linearGradient>
        <radialGradient id="stcPLed"><stop offset="0%" stop-color="#ff4d5a" stop-opacity="0.95"/><stop offset="35%" stop-color="#ff1a2c" stop-opacity="0.55"/><stop offset="100%" stop-color="#ff0018" stop-opacity="0"/></radialGradient>
        <filter id="stcPSoft" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="5.5"/></filter>
        <filter id="stcPCrisp" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.5"/></filter>
        <filter id="stcPGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <polygon id="stcPShape-red" points="292.5,378 307.5,378 303.5,100 296.5,100"/>
        <polygon id="stcPShape-orange" points="292,338 308,338 305,158 295,158"/>
        <polygon id="stcPShape-blue" points="291,325 309,325 306,206 294,206"/>
        <polygon id="stcPShape-green" points="295,332 305,332 302.5,198 297.5,198"/>
        <clipPath id="stcPClip"><circle cx="${C}" cy="${C}" r="228"/></clipPath>
      </defs>
      <rect x="44" y="44" width="512" height="512" rx="10" fill="url(#stcPCase)" stroke="#343a46" stroke-width="2"/>
      <circle cx="${C}" cy="${C}" r="233" fill="#090a0c"/>
      <circle cx="${C}" cy="${C}" r="228" class="stc-parl-dial"/>
      <g clip-path="url(#stcPClip)" class="stc-parl-neon">
        <circle cx="${C}" cy="${C}" r="228" fill="url(#stcPRim)"/>
        <circle cx="${C}" cy="${C}" r="228" fill="none" stroke="url(#stcPTop)" stroke-width="26"/>
        <circle cx="${C}" cy="${C}" r="226.5" fill="none" stroke="#b9e6ff" stroke-width="3" opacity="0.85"/>
      </g>
      <g class="stc-parl-ticks">${ticks}</g>
      <g class="stc-parl-hours">${hours}</g>
      <g class="stc-parl-metric">${metric}</g>
      <path transform="translate(300 234) scale(0.95)" fill="#d80621" d="M0,-28 L4,-17 L10,-19 L8,-7 L18,-13 L16,-8 L26,-6 L20,1 L23,5 L11,9 L12,15 L2,13 L2,24 L-2,24 L-2,13 L-12,15 L-11,9 L-23,5 L-20,1 L-26,-6 L-16,-8 L-18,-13 L-8,-7 L-10,-19 L-4,-17 Z"/>
      <text x="${C}" y="360" class="stc-parl-w" fill="#b91c1c" font-size="9.5" letter-spacing="1.8">PARLIAMENTARY PROTOTYPE</text>
      <text x="${C}" y="378" class="stc-parl-w" data-parl-brand fill="#1e2228" font-size="18" letter-spacing="2.4">${brandWord()}</text><text x="${C}" y="387" class="stc-parl-w" data-parl-sub fill="#1e2228" font-size="5.6" letter-spacing="0.8">${brandSub()}</text>
      <text x="${C}" y="399" class="stc-parl-w" fill="#4b5563" font-size="8.5" letter-spacing="1.3">METRIC DAY HOUR • 0–9</text>
      <text x="${C}" y="519" class="stc-parl-w" fill="#5e6266" font-size="6.5" letter-spacing="0.9">MADE IN CANADA</text>
      <circle cx="249" cy="306" r="2.8" fill="#52565a"/><circle cx="352" cy="296" r="2.8" fill="#52565a"/>
      <circle cx="${C}" cy="507" r="18" fill="url(#stcPLed)"/><circle cx="${C}" cy="507" r="4.2" fill="#ff2a3c" filter="url(#stcPGlow)" data-parl-led/><circle cx="${C}" cy="507" r="2" fill="#ffe5e8"/>
      <g clip-path="url(#stcPClip)" class="stc-parl-shadow">
        <g transform="translate(8 10)" filter="url(#stcPSoft)" opacity="0.28">${use('#000')}</g>
        <g transform="translate(4 5)" filter="url(#stcPCrisp)" opacity="0.34">${use('#000')}</g>
      </g>
      ${use()}
      <circle cx="${C}" cy="${C}" r="8.5" fill="#1e2022"/><circle cx="${C}" cy="${C}" r="3" fill="#9ca3af"/>
    </svg></div>
    <div class="stc-status stc-parl-read" data-parl-read></div>
    <div class="wbs-keys stc-parl-keys">${key('run', 'PAUSE', 'Start / pause')}${key('reset', 'RESET', 'Back to the full length')}${key('len', '10 MH', 'The length: 10, 5 or 1 metric hours (a touch steps it, and resets)')}${key('speed', '1×', 'The speed: 1×, 10×, 60× or 600× (a touch steps it)')}${key('sync', 'SYNC', "Sync to this computer: the metric hours left in today (a day is 10 MH); touch again to leave it")}${key('light', 'LIGHT', 'The backlight')}</div>
    <div class="wbs-mod-does">Metric Day-Hour Countdown</div>
  </section>`;
}

/** A touch on the prototype's keys. Gives true when it was the prototype's. Why: index.ts passes every touch here first. */
export function parliamentTouch(target: Element): boolean {
  const k = target.closest<HTMLElement>('[data-parl-key]');
  if (!k) return false;
  const now = Date.now();
  settle(now);
  // any other key but LIGHT leaves the computer's time
  if (k.dataset.parlKey !== 'light' && k.dataset.parlKey !== 'sync' && p.sync) p.sync = false;
  switch (k.dataset.parlKey) {
    case 'sync': if (p.sync) p.sync = false; else sync(now); break;
    case 'run': if (p.left <= 0) p.left = p.dur; p.run = !p.run; break;
    case 'reset': p.left = p.dur; break;
    case 'len': p.dur = LENGTHS[(LENGTHS.indexOf(p.dur) + 1) % LENGTHS.length]!; p.left = p.dur; break;
    case 'speed': p.speed = SPEEDS[(SPEEDS.indexOf(p.speed) + 1) % SPEEDS.length]!; break;
    case 'light': p.light = !p.light; break;
  }
  save();
  return true;
}

/** Draws the four hands, the LED, the readout and the keys of the prototype in `root`. Why: index.ts calls it each frame. */
export function paintParliament(root: Element, now = Date.now()): void {
  const mods = root.querySelectorAll<HTMLElement>('.stc-parl');
  if (!mods.length) return;
  const word = brandWord(), sub = brandSub();
  mods.forEach((m) => { const t = m.querySelector('[data-parl-brand]'); if (t && t.textContent !== word) t.textContent = word; const u = m.querySelector('[data-parl-sub]'); if (u && u.textContent !== sub) u.textContent = sub; });
  const sec = leftAt(now);
  if (p.run && sec <= 0 && !p.sync) { settle(now); p.run = false; save(); }
  // SYNC: the metric time of the day; else the countdown
  const mh = p.sync ? (ofDay(now) / DAY) * 10 : Math.min(10, sec / MH);
  const ms = (mh * 10_000) % 100; // the metric second in its metric minute
  const deg: Record<(typeof HANDS)[number], number> = p.sync ? {
    blue: -((mh % 10) * 36),
    orange: -((mh * 100) % 100) * 3.6,
    green: -((ms % 20) / 20) * 360,
    red: -ms * 3.6,
  } : {
    blue: -((mh % 10) * 36),
    orange: -((((mh * 100) % 100) / 100) * 360),
    green: -(((sec % 20) / 20) * 360),
    red: -(((sec % 60) / 60) * 360),
  };
  paintMath(root, now);
  const led = (0.55 + 0.45 * Math.cos((sec % 1) * Math.PI * 2) ** 2).toFixed(2);
  mods.forEach((mod) => {
    mod.querySelectorAll<SVGUseElement>('[data-parl-hand]').forEach((h) => h.setAttribute('transform', `rotate(${deg[h.dataset.parlHand as (typeof HANDS)[number]].toFixed(2)} ${C} ${C})`));
    mod.querySelector('[data-parl-led]')?.setAttribute('opacity', led);
    const read = mod.querySelector<HTMLElement>('[data-parl-read]')!, txt = p.sync ? `${metric(mh)} METRIC · ${mh.toFixed(4)} MH` : `${mh.toFixed(4)} MH`;
    if (read.textContent !== txt) read.textContent = txt;
    mod.classList.toggle('stc-parl-lit', p.light);
    const label: Record<string, string> = { run: p.run ? 'PAUSE' : 'START', reset: 'RESET', len: `${p.dur / MH} MH`, speed: `${p.speed}×`, light: 'LIGHT', sync: 'SYNC' };
    mod.querySelectorAll<HTMLElement>('[data-parl-key]').forEach((b) => {
      const k = b.dataset.parlKey!, on = (k === 'run' && p.run) || (k === 'light' && p.light) || (k === 'sync' && !!p.sync);
      if (b.textContent !== label[k]) b.textContent = label[k]!;
      if (b.classList.contains('active') !== on) { b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
    });
  });
}

/** Writes metric hours `mh` as H:MM:SS of metric time (4.4127 → 4:41:27). */
const metric = (mh: number) => { const t = Math.floor(mh * 10_000); return `${Math.floor(t / 10_000)}:${String(Math.floor(t / 100) % 100).padStart(2, '0')}:${String(t % 100).padStart(2, '0')}`; };
const two = (n: number) => String(Math.floor(n)).padStart(2, '0');
const thou = (n: number) => Math.floor(n).toLocaleString('en-CA').replace(/,/g, '\u2009');

/**
 * M752C-M, METRIC DAY MATH: the side module of the prototype (user, 2026-12-17: "on a side module the math and
 * conversion factor should be in a module"). 2 wide: the computer's time, its seconds of the day, the division by
 * 8 640 that gives the metric hours, the metric time; then the conversion factors.
 */
export function parliamentMathHtml(): string {
  const row = (k: string, v: string, data = '') => `<div class="stc-math-row"><span>${k}</span><b${data ? ` data-math="${data}"` : ''}>${v}</b></div>`;
  return `<section class="wbs-mod stc-mod stc-math" data-rack-units="2" style="--rack-units:2" data-stc="m752c-m" aria-label="M752C-M metric day math" title="M752C-M: the maths of the metric day, live, and the conversion factors">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span>M752C-M</span></div>
    <div class="stc-well stc-math-well">
      <div class="stc-math-glass">
        ${row('COMPUTER', '--:--:--', 'clock')}
        ${row('SECONDS OF THE DAY', '0', 'sec')}
        ${row('÷ 8\u2009640 S / MH', '0.0000 MH', 'mh')}
        ${row('METRIC TIME', '0:00:00', 'metric')}
        ${row('OF THE DAY', '0.00 %', 'pct')}
      </div>
      <div class="stc-math-glass stc-math-factors">
        ${row('1 DAY', '10 MH = 24 H')}
        ${row('1 MH', '100 MM = 2.4 H = 8\u2009640 S')}
        ${row('1 MM', '100 MS = 1.44 MIN = 86.4 S')}
        ${row('1 MS', '0.864 S')}
        ${row('1 S', '1.1574 MS')}
        ${row('1 H', '0.41667 MH')}
      </div>
    </div>
    <div class="wbs-mod-does">Metric Day Math</div>
  </section>`;
}

/** Writes the live maths of the day in every M752C-M in `root`. */
function paintMath(root: Element, now: number): void {
  const mods = root.querySelectorAll<HTMLElement>('.stc-math');
  if (!mods.length) return;
  const d = new Date(now), sec = ofDay(now), mh = (sec / DAY) * 10;
  const v: Record<string, string> = {
    clock: `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`,
    sec: thou(sec),
    mh: `${mh.toFixed(4)} MH`,
    metric: metric(mh),
    pct: `${((sec / DAY) * 100).toFixed(2)} %`,
  };
  mods.forEach((m) => m.querySelectorAll<HTMLElement>('[data-math]').forEach((b) => { const t = v[b.dataset.math!]!; if (b.textContent !== t) b.textContent = t; }));
}

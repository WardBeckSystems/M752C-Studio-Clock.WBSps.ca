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
 * the speed (1×, 10×, 60×, 600×: a touch steps it), LIGHT (the backlight). The readout under the dial is the metric
 * hours left. It starts running, as its page did, and keeps its place in this browser (localStorage).
 *
 * Why a separate file: one face, one file. A Ward-Beck face, so it carries no Leitch homage number.
 */

const C = 300;
const KEY = 'wbs-m752c-p';
const LENGTHS = [36000, 18000, 3600];
const SPEEDS = [1, 10, 60, 600];
const MH = 3600; // a metric hour of the prototype is an hour of seconds: 10 MH = 36000 s

interface P { dur: number; left: number; at: number; run: boolean; speed: number; light: boolean }
/** `left` seconds were left at `at` (ms); running, they go down `speed` times as fast as the clock on the wall. */
const p: P = (() => {
  const d: P = { dur: 36000, left: 36000, at: Date.now(), run: true, speed: 1, light: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return d; }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } };
const leftAt = (now: number) => Math.max(0, p.left - (p.run ? ((now - p.at) / 1000) * p.speed : 0));
/** Fixes what is left at `now` as the new start. Why: before any change of speed or run. */
const settle = (now: number) => { p.left = leftAt(now); p.at = now; };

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
      <text x="${C}" y="378" class="stc-parl-w" data-parl-brand fill="#1e2228" font-size="18" letter-spacing="2.4">${brandWord()}</text>
      <text x="${C}" y="396" class="stc-parl-w" fill="#4b5563" font-size="8.5" letter-spacing="1.3">METRIC DAY HOUR • 0–9</text>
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
    <div class="wbs-keys stc-parl-keys">${key('run', 'PAUSE', 'Start / pause')}${key('reset', 'RESET', 'Back to the full length')}${key('len', '10 MH', 'The length: 10, 5 or 1 metric hours (a touch steps it, and resets)')}${key('speed', '1×', 'The speed: 1×, 10×, 60× or 600× (a touch steps it)')}${key('light', 'LIGHT', 'The backlight')}</div>
    <div class="wbs-mod-does">Metric Day-Hour Countdown</div>
  </section>`;
}

/** A touch on the prototype's keys. Gives true when it was the prototype's. Why: index.ts passes every touch here first. */
export function parliamentTouch(target: Element): boolean {
  const k = target.closest<HTMLElement>('[data-parl-key]');
  if (!k) return false;
  const now = Date.now();
  settle(now);
  switch (k.dataset.parlKey) {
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
  const word = brandWord();
  mods.forEach((m) => { const t = m.querySelector('[data-parl-brand]'); if (t && t.textContent !== word) t.textContent = word; });
  const sec = leftAt(now);
  if (p.run && sec <= 0) { settle(now); p.run = false; save(); }
  const mh = Math.min(10, sec / MH);
  const deg: Record<(typeof HANDS)[number], number> = {
    blue: -((mh % 10) * 36),
    orange: -((((mh * 100) % 100) / 100) * 360),
    green: -(((sec % 20) / 20) * 360),
    red: -(((sec % 60) / 60) * 360),
  };
  const led = (0.55 + 0.45 * Math.cos((sec % 1) * Math.PI * 2) ** 2).toFixed(2);
  mods.forEach((mod) => {
    mod.querySelectorAll<SVGUseElement>('[data-parl-hand]').forEach((h) => h.setAttribute('transform', `rotate(${deg[h.dataset.parlHand as (typeof HANDS)[number]].toFixed(2)} ${C} ${C})`));
    mod.querySelector('[data-parl-led]')?.setAttribute('opacity', led);
    const read = mod.querySelector<HTMLElement>('[data-parl-read]')!, txt = `${mh.toFixed(4)} MH`;
    if (read.textContent !== txt) read.textContent = txt;
    mod.classList.toggle('stc-parl-lit', p.light);
    const label: Record<string, string> = { run: p.run ? 'PAUSE' : 'START', reset: 'RESET', len: `${p.dur / MH} MH`, speed: `${p.speed}×`, light: 'LIGHT' };
    mod.querySelectorAll<HTMLElement>('[data-parl-key]').forEach((b) => {
      const k = b.dataset.parlKey!, on = (k === 'run' && p.run) || (k === 'light' && p.light);
      if (b.textContent !== label[k]) b.textContent = label[k]!;
      if (b.classList.contains('active') !== on) { b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
    });
  });
}

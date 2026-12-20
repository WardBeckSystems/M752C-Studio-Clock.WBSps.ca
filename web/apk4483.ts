/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-T, the one-hour up/down timer: a made-up Leitch (LEITCH (Leitch Technology)), the APK-4483 (user, 2026-12-17: "a made up leitch... the
 * APK-4483, this is a count DOWN timer or count up but only an hour"). 3 wide. The Leitch analog face of the user's
 * drawing (the room-lit and the backlit dial, the red LED at six, the FAT hands: "FAT!"), with one turn of the dial an
 * hour: black 0 … 55 count up, red 60 … 5 the minutes left counting down. A fat black minute hand goes round once an
 * hour; the fat red second hand steps each second.
 *
 * Keys: UP / DOWN (which way it counts), START (lit while it runs), RESET (UP: to 0; DOWN: to the set time), LIGHT (the
 * backlight). While it is stopped a touch on the dial sets the minutes there (DOWN: the time to count down from; UP:
 * where it starts). It stops on its own at the hour (UP) or at 0 (DOWN), and the LED at six blinks until RESET.
 * The LED is lit while it runs.
 *
 * Kept in this browser (localStorage), so a timer runs on across a reload.
 *
 * Why a separate file: one face, one file. index.ts puts it in the LEITCH CLOCKS buckets.
 */

const HOUR = 3600;
const KEY = 'wbs-m752c-t';
const CENTRE = 300;
const pointAt = (degrees: number, radius: number) => [CENTRE + radius * Math.sin((degrees * Math.PI) / 180), CENTRE - radius * Math.cos((degrees * Math.PI) / 180)] as const;

interface TimerState { dir: 'up' | 'down'; set: number; from: number; acc: number; base: number; run: boolean; light: boolean }
/** The timer: `acc` seconds counted before `base` (milliseconds) when it last started, from `from` (UP) or `set` (DOWN). */
const timer: TimerState = (() => {
  const defaults: TimerState = { dir: 'down', set: HOUR, from: 0, acc: 0, base: 0, run: false, light: true };
  try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaults; }
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(timer)); } catch { /* private mode */ } };

/** How far it may count (s), and how far it has (s), at `now`. */
const limit = () => (timer.dir === 'up' ? HOUR - timer.from : timer.set);
const counted = (now: number) => Math.min(limit(), timer.acc + (timer.run ? (now - timer.base) / 1000 : 0));
/** What the dial shows at `now`: seconds from 0 (UP: up from its start; DOWN: the time left). */
const shows = (now: number) => (timer.dir === 'up' ? timer.from + counted(now) : timer.set - counted(now));

/** Gives the HTML (HyperText Markup Language) of the M752C-T module. */
export function apk4483Html(): string {
  const ticks = Array.from({ length: 60 }, (_, tickIndex) => {
    if (tickIndex === 30) return ''; // six: the LED
    const big = tickIndex % 5 === 0;
    return `<rect x="${big ? 296 : 298}" y="${big ? 88 : 90}" width="${big ? 8 : 4}" height="${big ? 10 : 8}" transform="rotate(${tickIndex * 6} ${CENTRE} ${CENTRE})"/>`;
  }).join('');
  const up = Array.from({ length: 12 }, (_, markIndex) => { const [across, down] = pointAt(markIndex * 30, 170); return markIndex === 6 ? '' : `<text x="${across.toFixed(1)}" y="${down.toFixed(1)}">${markIndex * 5}</text>`; }).join('');
  const down = Array.from({ length: 12 }, (_, markIndex) => { const [across, down] = pointAt(markIndex * 30, 122); return `<text x="${across.toFixed(1)}" y="${down.toFixed(1)}">${markIndex ? 60 - markIndex * 5 : 60}</text>`; }).join('');
  const hands = (fill: [string, string]) => `<use href="#stcTMin" fill="${fill[0]}" data-apk-hand="min"/><use href="#stcTSec" fill="${fill[1]}" data-apk-hand="sec"/>`;
  const key = (keyName: string, label: string, tip: string) => `<button type="button" class="wbs-key" data-apk-key="${keyName}" title="${tip}">${label}</button>`;
  return `<section class="wbs-mod stc-mod stc-apk" data-rack-units="3" style="--rack-units:3" data-stc="m752c-t" aria-label="M752C-T one-hour up/down timer" title="M752C-T: the one-hour up/down timer. Stopped, touch the dial to set the minutes">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="APK-4483">M752C-T</span></div>
    <div class="stc-face"><svg viewBox="44 44 512 512" role="img" aria-label="One-hour timer dial" data-apk-dial>
      <defs>
        <linearGradient id="stcTCase" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#222428"/><stop offset="50%" stop-color="#17191c"/><stop offset="100%" stop-color="#0e1012"/></linearGradient>
        <radialGradient id="stcTRoom" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#e8ebee"/><stop offset="72%" stop-color="#dce1e5"/><stop offset="95%" stop-color="#bfc6cc"/><stop offset="100%" stop-color="#a2aab1"/></radialGradient>
        <radialGradient id="stcTLit" cx="50%" cy="50%" r="54%"><stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#f7fbff"/><stop offset="84%" stop-color="#e0f1ff"/><stop offset="100%" stop-color="#bce0fc"/></radialGradient>
        <radialGradient id="stcTCore" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#fff" stop-opacity="0.88"/><stop offset="55%" stop-color="#cce8ff" stop-opacity="0.45"/><stop offset="100%" stop-color="#7ec4ff" stop-opacity="0"/></radialGradient>
        <radialGradient id="stcTLed"><stop offset="0%" stop-color="#ff4d5a" stop-opacity="0.95"/><stop offset="35%" stop-color="#ff1a2c" stop-opacity="0.55"/><stop offset="100%" stop-color="#ff0018" stop-opacity="0"/></radialGradient>
        <filter id="stcTSoft" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="5.5"/></filter>
        <filter id="stcTCrisp" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.5"/></filter>
        <clipPath id="stcTClip"><circle cx="${CENTRE}" cy="${CENTRE}" r="228"/></clipPath>
        <polygon id="stcTMin" points="290,352 310,352 304,104 296,104"/>
        <polygon id="stcTSec" points="293.5,376 306.5,376 303,102 297,102"/>
      </defs>
      <rect x="44" y="44" width="512" height="512" rx="4" fill="url(#stcTCase)" stroke="#2c2f34" stroke-width="2"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="233" fill="#0a0b0d"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="228" class="stc-apk-dial"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="228" fill="url(#stcTCore)" class="stc-apk-core"/>
      <g class="stc-apk-ticks">${ticks}</g>
      <g class="stc-apk-up">${up}</g>
      <g class="stc-apk-down">${down}</g>
      <text x="${CENTRE}" y="236" class="stc-apk-brand">LEITCH</text><text x="${CENTRE}" y="251" class="stc-apk-model" style="font-size:7px">CLOCKS AND TECHNOLOGIES</text>
      <text x="${CENTRE}" y="266" class="stc-apk-model">APK-4483</text><text x="${CENTRE}" y="356" class="stc-apk-model">UP / DOWN · 1 HOUR</text>
      <text x="${CENTRE}" y="519" class="stc-apk-made">MADE IN USA</text>
      <circle cx="249" cy="306" r="2.8" fill="#52565a"/><circle cx="352" cy="296" r="2.8" fill="#52565a"/>
      <g class="stc-apk-led"><circle cx="${CENTRE}" cy="507" r="18" fill="url(#stcTLed)"/><circle cx="${CENTRE}" cy="507" r="4.2" fill="#ff2a3c"/><circle cx="${CENTRE}" cy="507" r="2" fill="#ffe5e8"/></g>
      <g clip-path="url(#stcTClip)" class="stc-apk-shadow">
        <g transform="translate(8 10)" filter="url(#stcTSoft)" opacity="0.30">${hands(['#000', '#000'])}</g>
        <g transform="translate(4 5)" filter="url(#stcTCrisp)" opacity="0.36">${hands(['#000', '#000'])}</g>
      </g>
      ${hands(['#1c1e20', '#c8232c'])}
      <circle cx="${CENTRE}" cy="${CENTRE}" r="10" fill="#1e2022"/><circle cx="${CENTRE}" cy="${CENTRE}" r="3.5" fill="#9ca3af"/>
    </svg></div>
    <div class="wbs-keys stc-apk-keys">${key('up', 'UP', 'Count up from where the dial is set, to the hour')}${key('down', 'DOWN', 'Count down from the set time to 0')}${key('run', 'START', 'Start / stop')}${key('reset', 'RESET', 'UP: back to 0. DOWN: back to the set time')}${key('light', 'LIGHT', 'The backlight')}</div>
    <div class="wbs-mod-does">One-Hour Up/Down Timer</div>
  </section>`;
}

/** A touch on the timer's keys or dial. Gives true when it was the timer's. Why: index.ts passes every touch here first. */
export function apk4483Touch(target: Element, touchEvent?: Event): boolean {
  const keyElement = target.closest<HTMLElement>('[data-apk-key]');
  const now = Date.now();
  if (keyElement) {
    const dialSeconds = shows(now);
    switch (keyElement.dataset.apkKey) {
      case 'up': case 'down': {
        const direction = keyElement.dataset.apkKey as TimerState['dir'];
        if (direction === timer.dir) break;
        // carry what the dial shows over, so the turn keeps its place
        timer.dir = direction; timer.acc = 0; timer.base = now;
        if (direction === 'up') timer.from = Math.max(0, Math.min(HOUR, dialSeconds) === HOUR ? 0 : dialSeconds);
        else timer.set = Math.max(60, Math.round(dialSeconds) || HOUR);
        break;
      }
      case 'run':
        if (timer.run) { timer.acc = counted(now); timer.run = false; }
        else { if (counted(now) >= limit()) timer.acc = 0; timer.base = now; timer.run = true; }
        break;
      case 'reset': timer.acc = 0; timer.base = now; if (timer.dir === 'up') timer.from = 0; break;
      case 'light': timer.light = !timer.light; break;
    }
    save();
    return true;
  }
  const dial = target.closest<SVGSVGElement>('svg[data-apk-dial]');
  if (!dial) return false;
  if (timer.run || !(touchEvent instanceof MouseEvent)) return true;
  // the minute under the touch (from the centre of the drawn dial)
  const bounds = dial.getBoundingClientRect();
  const across = touchEvent.clientX - (bounds.left + bounds.width / 2), down = touchEvent.clientY - (bounds.top + bounds.height / 2);
  const minute = Math.round((((Math.atan2(across, -down) * 180) / Math.PI + 360) % 360) / 6) % 60;
  if (timer.dir === 'down') timer.set = (minute || 60) * 60; else timer.from = minute * 60;
  timer.acc = 0; timer.base = now;
  save();
  return true;
}

/** What each timer shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the hands, the LED and the keys of the timer in `root`. Why: index.ts calls it each frame. */
export function paintApk4483(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-apk').forEach((module) => {
    const dialSeconds = Math.floor(shows(now) + (timer.dir === 'down' ? 0.999 : 0)); // DOWN shows 0 only when it is there
    const done = counted(now) >= limit();
    if (done && timer.run) { timer.acc = limit(); timer.run = false; save(); }
    const blink = done && Math.floor(now / 400) % 2 === 0;
    const key = `${dialSeconds}|${timer.dir}|${timer.run}|${timer.light}|${done}|${blink}`;
    if (shown.get(module) === key) return;
    shown.set(module, key);
    const minuteAngle = (dialSeconds / HOUR) * 360, secondAngle = (dialSeconds % 60) * 6;
    module.querySelectorAll<SVGUseElement>('[data-apk-hand="min"]').forEach((hand) => hand.setAttribute('transform', `rotate(${minuteAngle.toFixed(2)} ${CENTRE} ${CENTRE})`));
    module.querySelectorAll<SVGUseElement>('[data-apk-hand="sec"]').forEach((hand) => hand.setAttribute('transform', `rotate(${secondAngle} ${CENTRE} ${CENTRE})`));
    module.classList.toggle('stc-apk-lit', timer.light);
    module.classList.toggle('stc-apk-on', timer.run || blink);
    module.dataset.apkDir = timer.dir;
    module.querySelectorAll<HTMLElement>('[data-apk-key]').forEach((keyButton) => {
      const on = keyButton.dataset.apkKey === timer.dir || (keyButton.dataset.apkKey === 'run' && timer.run) || (keyButton.dataset.apkKey === 'light' && timer.light);
      keyButton.classList.toggle('active', on);
      keyButton.setAttribute('aria-pressed', String(on));
    });
    module.querySelector('[data-apk-key="run"]')!.textContent = timer.run ? 'STOP' : 'START';
    module.querySelector('[data-apk-dial]')!.setAttribute('aria-label', `One-hour timer, ${timer.dir === 'up' ? 'counting up' : 'counting down'}: ${Math.floor(dialSeconds / 60)} minutes ${dialSeconds % 60} seconds${timer.run ? '' : ', stopped'}`);
  });
}

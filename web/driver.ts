/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-S, the clock system driver (user, 2026-12-17: "I would like another", their drawing and photo of the Leitch
 * CSD-5300 Clock System Driver front panel): an open module 4 wide, the 1 RU blue panel lying in it. Live:
 *   `HH MM SS`          the LED clock's time (its zone, zone.ts)
 *   EXTERNAL REFERENCE  lit while a clock of the bucket is patched to timecode (its `LTC IN`: LTC (Linear Timecode) in)
 *   IMPULSE CLOCK CORRECTION MODE   lit while a clock's hands catch up (hands.ts: homing, slewing, winding)
 *
 * Why a separate file: one face, one file. index.ts puts it in bucket 2 after the desk-top clock.
 */

import { clockWall } from './rear';
import { digit, SEGMENTS_OF_DIGIT, LED_ID } from './led';
import { wall, zoneOf } from './zone';

/** The x of the six digits in the display (the user's drawing: pairs at 0/18, 46/64, 90/106 from the display's x 422). */
const DIGIT_HORIZONTAL = [0, 18, 46, 64, 90, 106].map((offset) => 422 + offset);

const screw = (horizontal: number, vertical: number, angle: number) =>
  `<g transform="translate(${horizontal} ${vertical}) rotate(${angle})"><circle r="8" fill="url(#stcSdScrew)" stroke="#2a2d32" stroke-width="1"/><rect x="-2.8" y="-2.8" width="5.6" height="5.6" fill="#2e3136" transform="rotate(14)"/></g>`;

/** Gives the HTML (HyperText Markup Language) of the M752C-S module. */
export function driverHtml(): string {
  const digits = DIGIT_HORIZONTAL.map((horizontal, digitIndex) => `<g transform="translate(${horizontal} 78) skewX(-6)">${digit(0, digitIndex)}</g>`).join('');
  return `<section class="wbs-mod stc-mod stc-driver" data-rack-units="4" style="--rack-units:4" data-stc="m752c-s" aria-label="M752C-S clock system driver" title="M752C-S: the clock system driver; EXTERNAL REFERENCE lights while a clock is patched to timecode, CORRECTION MODE while a clock's hands catch up">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="CSD-5300">M752C-S</span></div>
    <div class="stc-well stc-driver-well"><svg viewBox="0 0 960 156" role="img" aria-label="Clock system driver front panel">
      <defs>
        <linearGradient id="stcSdChromeH" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7f9fc"/><stop offset="18%" stop-color="#c6cdd6"/><stop offset="38%" stop-color="#5d646e"/><stop offset="56%" stop-color="#eef3f8"/><stop offset="80%" stop-color="#9aa3af"/><stop offset="100%" stop-color="#3c4148"/></linearGradient>
        <linearGradient id="stcSdChromeV" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e8edf3"/><stop offset="28%" stop-color="#9fa8b4"/><stop offset="52%" stop-color="#f5f8fc"/><stop offset="78%" stop-color="#69717c"/><stop offset="100%" stop-color="#d4dce5"/></linearGradient>
        <linearGradient id="stcSdBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1982b8"/><stop offset="16%" stop-color="#116e9f"/><stop offset="52%" stop-color="#0d5f8d"/><stop offset="88%" stop-color="#0b527b"/><stop offset="100%" stop-color="#084061"/></linearGradient>
        <linearGradient id="stcSdSheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity="0.10"/><stop offset="18%" stop-color="#fff" stop-opacity="0"/><stop offset="48%" stop-color="#fff" stop-opacity="0.06"/><stop offset="82%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#fff" stop-opacity="0.12"/></linearGradient>
        <radialGradient id="stcSdScrew" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#f5f7fa"/><stop offset="55%" stop-color="#9ea6b0"/><stop offset="100%" stop-color="#3c4046"/></radialGradient>
        <linearGradient id="stcSdGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a0a0e"/><stop offset="50%" stop-color="#190507"/><stop offset="100%" stop-color="#120305"/></linearGradient>
        <filter id="stcSdGlow" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="b1"/><feGaussianBlur in="SourceGraphic" stdDeviation="0.9" result="b2"/><feMerge><feMergeNode in="b1"/><feMergeNode in="b2"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="8" y="8" width="944" height="140" rx="6" fill="url(#stcSdChromeH)" stroke="#2f343a" stroke-width="2"/>
      <rect x="10" y="14" width="22" height="128" rx="3" fill="url(#stcSdChromeV)" opacity="0.9"/><rect x="928" y="14" width="22" height="128" rx="3" fill="url(#stcSdChromeV)" opacity="0.9"/>
      <line x1="16" y1="18" x2="944" y2="18" stroke="#fff" stroke-width="1" opacity="0.7"/><line x1="16" y1="138" x2="944" y2="138" stroke="#22262b" stroke-width="1.2" opacity="0.8"/>
      <rect x="28" y="21" width="904" height="114" rx="2" fill="url(#stcSdBlue)" stroke="#07314a" stroke-width="1.5"/>
      <rect x="28" y="21" width="904" height="114" rx="2" fill="url(#stcSdSheen)"/>
      ${screw(20, 42, 31)}${screw(20, 114, -27)}${screw(940, 42, 38)}${screw(940, 114, -22)}
      <g transform="translate(46 36)"><rect width="76" height="22" rx="2" fill="url(#stcSdChromeH)" stroke="#1a242c" stroke-width="1"/><rect x="2.5" y="2.5" width="71" height="17" rx="1" fill="#183d54"/><text x="38" y="15.5" class="stc-sd-txt" font-size="12.5" fill="#e5eef5" letter-spacing="1.2">LEITCH</text><text x="38" y="30" class="stc-sd-txt" font-size="5.6" fill="#e5eef5" letter-spacing="0.3">CLOCKS AND TECHNOLOGIES</text></g>
      <g transform="translate(71 79)"><rect width="26" height="21" rx="1" fill="#f2f2ee" stroke="#9aa0a6" stroke-width="0.6"/><text x="13" y="9" class="stc-sd-txt" font-size="5.5" fill="#2b2e33">LEITCH</text><text x="13" y="12" class="stc-sd-txt" font-size="2.3" fill="#2b2e33" letter-spacing="0" textLength="23" lengthAdjust="spacingAndGlyphs">CLOCKS AND TECHNOLOGIES</text><text x="13" y="16" text-anchor="middle" font-family="monospace" font-size="4.8" fill="#4a4e54">915292</text></g>
      <g transform="translate(332 0)"><text y="54" class="stc-sd-txt" font-size="8.5">EXTERNAL</text><circle cy="78" r="4" class="stc-sd-led" data-stc-sd="ref"/><text y="102" class="stc-sd-txt" font-size="8.5">REFERENCE</text></g>
      <g transform="translate(414 57)"><rect width="132" height="42" rx="3" fill="#0d0f12" stroke="#08324b" stroke-width="1.5"/><rect x="2" y="2" width="128" height="38" rx="2" fill="url(#stcSdGlass)"/>
        <line x1="44" y1="3" x2="44" y2="39" stroke="#0a0203" opacity="0.6"/><line x1="88" y1="3" x2="88" y2="39" stroke="#0a0203" opacity="0.6"/></g>
      <g class="stc-sd-digits" filter="url(#stcSdGlow)">${digits}</g>
      <g transform="translate(626 0)"><text y="45" class="stc-sd-txt" font-size="8.2">IMPULSE</text><text y="55" class="stc-sd-txt" font-size="8.2">CLOCK</text><circle cy="78" r="4" class="stc-sd-led" data-stc-sd="fix"/><text y="102" class="stc-sd-txt" font-size="8.2">CORRECTION</text><text y="112" class="stc-sd-txt" font-size="8.2">MODE</text></g>
      <text x="892" y="50" text-anchor="end" class="stc-sd-model">CSD-5300</text>
      <text x="866" y="102" class="stc-sd-txt" font-size="8.8">CLOCK SYSTEM</text><text x="866" y="113" class="stc-sd-txt" font-size="8.8">DRIVER</text>
    </svg></div>
    <div class="wbs-mod-does">Clock System Driver</div>
  </section>`;
}

/** What each panel shows now. Why: a frame draws only what changed. */
const shown = new WeakMap<Element, string>();
/** Draws the digits and the two lamps of every panel in `root`. Why: index.ts calls it each frame. */
export function paintDriver(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-driver').forEach((module) => {
    const wall = clockWall(module.dataset.stc ?? 'm752c-s', zoneOf(LED_ID), now);
    const digits = [wall.hours, wall.minutes, wall.seconds].map((part) => String(part).padStart(2, '0')).join('');
    const reference = !!root.querySelector('.stc-patch.on');
    const fix = [...root.querySelectorAll('[data-stc-status]')].some((status) => status.textContent?.endsWith('...'));
    const key = `${digits}|${reference}|${fix}`;
    if (shown.get(module) === key) return;
    shown.set(module, key);
    module.querySelectorAll<SVGGElement>('[data-stc-dig]').forEach((digitGroup) => {
      const on = SEGMENTS_OF_DIGIT[+digits[+digitGroup.dataset.stcDig!]!]!;
      digitGroup.querySelectorAll<SVGRectElement>('rect').forEach((segment) => segment.setAttribute('class', on.includes(segment.dataset.seg!) ? 'stc-on' : ''));
    });
    module.querySelector('[data-stc-sd="ref"]')?.classList.toggle('lit', reference);
    module.querySelector('[data-stc-sd="fix"]')?.classList.toggle('lit', fix);
  });
}

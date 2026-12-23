/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752V LTC (Linear Timecode) VU (Volume Unit): a little VU meter for the SMPTE (Society of Motion Picture and Television Engineers) timecode output of each
 * clock on screen (user, 2026-12-22: "we need to add some little VU meters in there to monitor all the SMPTE time code outputs of all the clocks
 * on screen"). One needle for each clock that tells the time, named by its model, laid out like the Leitch module beside it.
 *
 * What a needle reads: a clock that is patched to a generator which a reader (M752R) listens to follows that reader's real peak; any other clock
 * puts out LTC at the nominal level (0 VU = -18 dBFS), flickering with the frame; a clock without a timecode source rests at the stop.
 *
 * Why a separate file: one face, one file. index.ts puts the module in the bay and calls `paintVu` each frame.
 */

import { ltc, readerOf } from '../../LTC.WBSps.ca/web/ltc';
import { sourceOf } from './rear';

/** 0 VU sits at this level of the digital scale: the usual LTC alignment. */
const NOMINAL_DBFS = -18;
/** The scale: from this many decibels under 0 VU to this many over. */
const SCALE_LOW = -20;
const SCALE_HIGH = 3;

/** Gives the HTML (HyperText Markup Language) of the module: its meters are made on the first paint, one for each clock found. */
export function vuHtml(): string {
  return `<section class="wbs-mod ltc-mod stc-vu" aria-label="M752V LTC VU meters" title="M752V: a VU meter for the timecode output of each clock on screen">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="5300VU">M752V</span></div>
    <div class="wbs-mod-grp"><div class="ltc-legend">LTC OUT · VU</div><div class="stc-vu-grid" data-stc-vu-grid></div></div>
    <div class="wbs-mod-does">Timecode Output Monitor · LTC</div>
  </section>`;
}

/** Gives the needle angle in degrees (-50 to +50) of a level in decibels relative to 0 VU. */
const angleOf = (decibels: number): number => {
  const clamped = Math.max(SCALE_LOW, Math.min(SCALE_HIGH, decibels));
  return -50 + ((clamped - SCALE_LOW) / (SCALE_HIGH - SCALE_LOW)) * 100;
};

/** One meter: a half dial with a red zone, its needle and the model under it. */
const meterHtml = (clockKey: string, model: string): string => `<figure class="stc-vu-meter" data-stc-vu="${clockKey}" title="${model}: LTC out">
  <svg viewBox="0 0 60 38" aria-hidden="true"><rect x="1" y="1" width="58" height="36" rx="3" fill="#e9e2c8" stroke="#111"/>
    <path d="M10 30 A24 24 0 0 1 50 30" fill="none" stroke="#222" stroke-width="1"/>
    <path d="M44 14 A24 24 0 0 1 50 30" fill="none" stroke="#c0281c" stroke-width="3"/>
    <text x="30" y="14" text-anchor="middle" font-size="5" font-family="Helvetica,Arial,sans-serif" font-weight="700" fill="#222">VU</text>
    <line data-stc-vu-needle x1="30" y1="36" x2="30" y2="10" stroke="#111" stroke-width="0.9" transform="rotate(-50 30 36)"/></svg>
  <figcaption>${model}</figcaption></figure>`;

/** The needle position of each meter, so that it falls back slowly like a real needle. */
const positions = new Map<string, number>();

/** Gives the level of a clock's timecode output in decibels relative to 0 VU, or null when it has no source. */
function levelOf(clockKey: string, now: number): number | null {
  const source = sourceOf(clockKey, now);
  if (source) {
    for (const receiver of [0, 1]) {
      const reader = readerOf(ltc.state, receiver);
      if (reader?.locked && reader.source === source.id && Number.isFinite(reader.peak_dbfs)) return reader.peak_dbfs - NOMINAL_DBFS;
    }
  }
  if (!ltc.online && source) return null;
  // the nominal level, with the flutter of the frames
  return ((now / 40) % 3 < 1 ? -0.6 : 0) + Math.sin(now / 130 + clockKey.length) * 0.35;
}

/** Makes the meters for the clocks found in `root` and moves the needles. Why: index.ts calls it each frame. */
export function paintVu(root: Element, now: number): void {
  const grid = root.querySelector<HTMLElement>('[data-stc-vu-grid]');
  if (!grid) return;
  const clocks = Array.from(root.querySelectorAll<HTMLElement>('.stc-mod[data-stc] [data-stc-patch]')).map((patch) => {
    const module = patch.closest<HTMLElement>('.stc-mod')!;
    return { key: patch.dataset.stcPatch!, model: (module.querySelector<HTMLElement>('.wbs-mod-top [data-homage]')?.textContent ?? module.dataset.stc ?? '').trim() || patch.dataset.stcPatch!.toUpperCase() };
  });
  const signature = clocks.map((clock) => clock.key).join(',');
  if (grid.dataset.signature !== signature) {
    grid.dataset.signature = signature;
    grid.innerHTML = clocks.map((clock) => meterHtml(clock.key, clock.model)).join('');
  }
  for (const clock of clocks) {
    const needle = grid.querySelector<SVGLineElement>(`[data-stc-vu="${clock.key}"] [data-stc-vu-needle]`);
    if (!needle) continue;
    const level = levelOf(clock.key, now);
    const target = angleOf(level ?? SCALE_LOW);
    const before = positions.get(clock.key) ?? angleOf(SCALE_LOW);
    const after = target > before ? before + (target - before) * 0.6 : before + (target - before) * 0.15;
    positions.set(clock.key, after);
    needle.setAttribute('transform', `rotate(${after.toFixed(1)} 30 36)`);
  }
}

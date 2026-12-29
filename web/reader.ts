/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The SMPTE (Society of Motion Picture and Television Engineers) readers on both sides of the clocks (user, 2026-12-17: "I would like SMPTE readers on both sides"): an
 * M752R of one receiver each, 1 wide. The left reads receiver 1 of the Tap's TC-R, the right receiver 2: the same two
 * receivers as TIMING ▸ LTC (Linear Timecode) (LTC.WBSps.ca), so a pick here is a pick there.
 *
 *   RECEIVER n   the red pick of what it reads (LTC.WBSps.ca TCR.ts `pick`)
 *   TIMECODE     what it reads, green while locked, red when not; it runs on between the reads
 *   LOCK         lit while a word came in the last quarter second
 *   RATE         the rate it hears
 *
 * Why a separate file: one face, one file. index.ts puts one on each side.
 */

import { setDotName } from '../../src/views/xtm/lib/dot-name';
import { ltc, tcText, tcSplitHtml, paintTcSplit, RATES, label, daySecondsOf, readerOf, type Rate } from '../../SUB MODULE - LTC.WBSps.ca/web/ltc';
import { pick } from '../../SUB MODULE - LTC.WBSps.ca/web/TCR';

/** Gives the HTML (HyperText Markup Language) of the reader of receiver `receiver` (0 or 1). */
export function readerHtml(receiver: number): string {
  return `<section class="wbs-mod ltc-mod stc-tcr" data-stc-rx="${receiver}" aria-label="M752R timecode reader, receiver ${receiver + 1}" title="M752R: reads SMPTE LTC from any flow (receiver ${receiver + 1}, the same as TIMING ▸ LTC)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="5300RI-${receiver + 1}">M752R</span></div>
    <div class="wbs-mod-grp"><div class="ltc-legend">RECEIVER ${receiver + 1}</div>${pick(receiver)}</div>
    <div class="wbs-mod-grp"><div class="ltc-legend">TIMECODE</div>${tcSplitHtml(`data-stc-tc="${receiver}"`)}
      <div class="tcr-lamps"><span class="tcr-lamp"><i class="ir-led ir-led-green" data-stc-lock="${receiver}" title="a word read in the last quarter second"></i><b>LOCK</b></span></div></div>
    <div class="wbs-mod-grp"><div class="ltc-legend">RATE</div><span class="dm-name" data-stc-rate="${receiver}" style="--dm-cols:8"></span></div>
    <div class="wbs-mod-does">Timecode Reader · LTC · ANC</div>
  </section>`;
}

/** The anchor of each receiver: the last word, its rate and when it came. Why: the timecode runs on between the reads. */
const anchors: ({ rate: Rate; daySecond: number; at: number } | null)[] = [null, null];

/** Draws what the Tap read, for both readers in `root`. Why: index.ts calls it when a new reply comes. */
export function paintReaders(root: Element): void {
  for (let receiver = 0; receiver < 2; receiver++) {
    const reader = readerOf(ltc.state, receiver), on = !!reader?.locked;
    const rate = RATES.find((candidate) => candidate.name === reader?.rate);
    if (on && rate && reader?.tc) {
      const second = daySecondsOf(rate, reader.tc), now = performance.now(), anchor = anchors[receiver];
      const guess = anchor && anchor.rate === rate ? anchor.daySecond + (now - anchor.at) / 1000 : NaN;
      if (!(Math.abs(guess - second) < (2 * rate.den) / rate.num)) anchors[receiver] = { rate, daySecond: second, at: now };
    } else {
      anchors[receiver] = null;
      paintTcSplit(root.querySelector(`[data-stc-tc="${receiver}"]`), reader?.tc ? tcText(reader.tc, parseFloat(reader.rate ?? '') || 0, !!reader.drop) : '--:--:--:--', 'red');
    }
    root.querySelector(`[data-stc-lock="${receiver}"]`)?.classList.toggle('lit', on);
    const old = ltc.online && !reader;
    setDotName(root.querySelector(`[data-stc-rate="${receiver}"]`), !ltc.online ? 'NO TAP' : old ? 'OLD TAP' : reader?.rate ?? (reader?.source ? 'NO LTC' : '-'), 8, !ltc.online || old ? 'yellow' : 'green');
  }
}
/** Draws the timecode each frame from the anchors. Why: it runs live between the reads. */
export function runReaders(root: Element): void {
  anchors.forEach((anchor, receiver) => {
    if (!anchor) return;
    const second = anchor.daySecond + (performance.now() - anchor.at) / 1000;
    paintTcSplit(root.querySelector(`[data-stc-tc="${receiver}"]`), label(anchor.rate, ((second % 86400) + 86400) % 86400), 'green');
  });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The LEITCH CLOCKS bucket (TIMING ▸ LEITCH CLOCKS; the first view on leitchclocks.com). User, 2026-12-17: "When the
 * domain name is Leitchclocks.com it should go to a new rack that is leitch clocks", "2 modules that are 3 modules
 * wide each", "SMPTE readers on both sides", a 1-wide open module with "a cute little clock", "all should generate ANC
 * and SMPTE audio out".
 *
 *   M752R (1)     reader.ts   receiver 1 of the TC-R
 *   M752C-L (3)   led.ts      the LED studio clock: 60 red bars, seven-segment HH:MM:SS
 *   M752C-D (1)   desk.ts     the desk clock in an open module
 *   M752C-A (3)   analog.ts   the analog studio clock: pointed hands, the second hand steps (touch: SMOOTH)
 *   M752R (1)     reader.ts   receiver 2 of the TC-R
 *   M752C-S (4)   driver.ts   the clock system driver's panel (CSD-5300), bucket 2 after the box
 *   M752G (1 × 3) spg.ts      the sync pulse generator's front in three modules (SPG-120N), bucket 3
 *   M752C-U (3)   udc.ts      the 12-inch digital clock (UDC-5212), white front and black front (M752C-UB)
 *   M752C-V (6)   dtd.ts      the digital time display's 1 RU panel (DTD-5200)
 *   M752C-W (3)   wall14.ts   the 14-inch wall clocks, chunky hands (ADC-5110): one in bucket 3 after the UDC, then
 *                             buckets 4 and 5 of three each (user, 2026-12-17: "the user should be able to have n
 *                             clocks so make a few buckets of clocks"); each its own LTC leads on its back (rear.ts)
 *   M752C-B (6)   box.ts      the desk-top digital clock (the "hamburger"), tilted in an open module: bucket 2
 *   M752C-T (3)   apk4483.ts  the one-hour up/down timer, a made-up Leitch (APK-4483), FAT hands: the last bucket
 *   M752C-P (3)   parliament.ts the Ward-Beck parliamentary prototype, metric day-hour countdown: the last bucket
 *
 * Each clock shows the time of day of its zone (zone.ts; local first). A touch on the zone steps it.
 */

import { patchRack } from '../../src/modules/rack-patch';
import { shownFrames, drawWhenShown } from '../../src/modules/visible-loop';
import { racks } from '../../src/audio/engine/racks';
import { ltc } from '../../LTC.WBSps.ca/web/ltc';
import { ledHtml, paintLed } from './led';
import { analogHtml } from './analog';
import { deskHtml } from './desk';
import { boxHtml, paintBox } from './box';
import { driverHtml, paintDriver } from './driver';
import { spgHtml, paintSpg } from './spg';
import { udcHtml, paintUdc } from './udc';
import { dtdHtml, paintDtd } from './dtd';
import { wall14Html, paintWall14 } from './wall14';
import { apk4483Html, apk4483Touch, paintApk4483 } from './apk4483';
import { parliamentHtml, parliamentTouch, paintParliament } from './parliament';

/** How many 14-inch wall clocks: one in bucket 3, then two buckets of three. */
const WALLS = 7;
import { paintHands, toggleMotor, toggleSmooth } from './hands';
import { readerHtml, paintReaders, runReaders } from './reader';
import { rearTouch } from './rear';
import { nextZone, zoneOf } from './zone';

export class ClocksView {
  constructor(private el: HTMLElement) {}

  /** Draws the bucket and starts its frame loop and the poll of the readers. Why: the XTM calls it once. */
  build(): this {
    this.el.dataset.rackAlign = 'centre';
    ltc.onChange(() => this.render());
    ltc.watch(this.el);
    racks.onChange(drawWhenShown(this.el, () => this.render())); // the flows the readers offer
    racks.watch(this.el);
    this.render();
    this.el.addEventListener('change', (e) => {
      const rx = (e.target as HTMLElement).closest<HTMLSelectElement>('select[data-ltc-rx]');
      if (rx) void ltc.setReader(rx.value, +(rx.dataset.ltcRx || 0));
    });
    const touch = (e: Event) => {
      const t = e.target as Element;
      // the back of the wall clock: turn it, its LTC terminals, MANUAL SET, CW / CCW, the DIP switches
      if (rearTouch(t)) { this.render(); return; }
      // the timer and the prototype: their keys (and the timer's dial) draw themselves next frame
      if (apkTouchOr(t, e)) return;
      const z = t.closest<SVGElement>('[data-stc-zone]');
      if (z) { nextZone(z.dataset.stcZone!); return; }
      const dial = t.closest<SVGSVGElement>('svg[data-stc-dial]');
      if (!dial) return;
      // the motor legend, or the desk clock (too small to read its legend): 1 or 3 motors; the analog dial: STEP or SMOOTH
      if (t.closest('[data-stc-motor-key]') || t.closest('.stc-desk')) toggleMotor(dial);
      else if (t.closest('.stc-analog')) toggleSmooth(dial.dataset.stcDial!);
    };
    this.el.addEventListener('click', touch);
    this.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).closest('[data-stc-zone], [data-stc-motor-key], [data-stc-post], [data-stc-btn], [data-stc-dip]')) { e.preventDefault(); touch(e); } });
    shownFrames(this.el, () => this.paint());
    return this;
  }

  /** Draws the five modules again (only the ones that changed). Why: the readers' picks change with the Tap. */
  private render(): void {
    this.stamp = -1;
    patchRack(this.el, `<div class="wbs-bay stc-bay">${readerHtml(0)}${ledHtml()}${deskHtml()}${analogHtml()}${readerHtml(1)}${boxHtml()}${driverHtml()}${spgHtml()}${udcHtml('white')}${udcHtml('black')}${dtdHtml()}${Array.from({ length: WALLS }, (_, i) => wall14Html(i + 1)).join('')}${apk4483Html()}${parliamentHtml()}</div>`);
    this.paint();
  }

  /** The stamp of the Tap's last reply drawn. */
  private stamp = -1;
  /** Draws the clocks each frame and the readers' new replies. */
  private paint(): void {
    const now = Date.now();
    paintLed(this.el, now);
    paintBox(this.el, now);
    paintDriver(this.el, now);
    paintSpg(this.el);
    paintUdc(this.el, now);
    paintDtd(this.el, now);
    paintWall14(this.el, now);
    paintApk4483(this.el, now);
    paintParliament(this.el, now);
    paintHands(this.el, zoneOf, now);
    if (ltc.stamp !== this.stamp) { this.stamp = ltc.stamp; paintReaders(this.el); }
    runReaders(this.el);
  }
}

/** A touch the timer (M752C-T) or the prototype (M752C-P) takes. */
const apkTouchOr = (t: Element, e: Event) => apk4483Touch(t, e) || parliamentTouch(t);

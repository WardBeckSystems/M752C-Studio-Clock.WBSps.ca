/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The LEITCH CLOCKS bucket (TIMING ▸ LEITCH CLOCKS; the first view on leitchclocks.com). User, 2026-12-17: "When the
 * domain name is Leitchclocks.com it should go to a new rack that is leitch clocks", "2 modules that are 3 modules
 * wide each", "SMPTE readers on both sides", a 1-wide open module with "a cute little clock", "all should generate ANC
 * and SMPTE audio out".
 *
 *   M752R (1)     reader.ts   receiver 1 of the TC-R
 *   M752C-L (3)   led.ts      the LED studio clock: 60 red bars, seven-segment HH:MM:SS
 *   M752C-D (2)   desk.ts     the desk clock in an open module, its case drifting round in 3D
 *   M752C-A (3)   analog.ts   the analog studio clock: pointed hands, the second hand steps (touch: SMOOTH)
 *   M752U-L (2)   Timer.WBSps.ca U57Face  the UDT-5701 up/down timer (user, 2026-12-18: "the other 2 spare modules
 *                             shift left then add this"): the bucket is left-anchored, no spares either side
 *   M752R (1)     reader.ts   receiver 2 of the TC-R
 *   M752C-S (4)   driver.ts   the clock system driver's panel (CSD-5300), bucket 2 after the box
 *   M752G (1 × 3) spg.ts      the sync pulse generator's front in three modules (SPG-120N), bucket 3
 *   M752C-U (3)   udc.ts      the 12-inch digital clock (UDC-5212), white front and black front (M752C-UB)
 *   M752C-V (6)   dtd.ts      the digital time display's 1 RU panel (DTD-5200)
 *   M752C-W (3)   wall14.ts   the 14-inch wall clocks, chunky hands (ADC-5110): one in bucket 3 after the UDC, then
 *                             buckets 4 and 5 of three each (user, 2026-12-17: "the user should be able to have n
 *                             clocks so make a few buckets of clocks"); each its own LTC leads on its back (rear.ts)
 *   M752C-B (6)   box.ts      the desk-top digital clock (the "hamburger"), tilted in an open module: bucket 2
 *   M752C-K (2)   clk1.ts     the McCurdy master clock CLK-1: a stepping pulse clock, HOLD / 2X / 5X / Ø / OFF on its apron
 *   M752C-T (3)   apk4483.ts  the one-hour up/down timer, a made-up Leitch (APK-4483), FAT hands: the last bucket
 *   M752C-P (3)   parliament.ts the Ward-Beck parliamentary prototype, metric day-hour countdown: the last bucket
 *   M752C-H (1)   dtd5200v.ts the digital time display stood on end (DTD-5200V), receiver 1's timecode, switches on its back
 *
 * Each clock shows the time of day of its zone (zone.ts; local first). A touch on the zone steps it.
 */

import { patchRack } from '../../src/modules/rack-patch';
import { shownFrames, drawWhenShown } from '../../src/modules/visible-loop';
import { racks } from '../../src/audio/engine/racks';
import { ltc } from '../../LTC.WBSps.ca/web/ltc';
import { timer } from '../../Timer.WBSps.ca/web/timer';
import { U57Face } from '../../Timer.WBSps.ca/web';
import { ledHtml, paintLed } from './led';
import { analogHtml } from './analog';
import { deskHtml, driftDesk, wireDesk } from './desk';
import { boxHtml, paintBox, wireBox } from './box';
import { driverHtml, paintDriver } from './driver';
import { spgHtml, paintSpg } from './spg';
import { udcHtml, paintUdc } from './udc';
import { dtdHtml, dtdTapes, paintDtd } from './dtd';
import { editTape, tapeBusy } from '../../src/modules/masking-tape';
import { wall14Html, paintWall14 } from './wall14';
import { apk4483Html, apk4483Touch, paintApk4483 } from './apk4483';
import { clk1Html, clk1Touch, paintClk1 } from './clk1';
import { parliamentHtml, parliamentMathHtml, parliamentTouch, paintParliament } from './parliament';
import { dtd5200vHtml, dtd5200vTouch, paintDtd5200v } from './dtd5200v';

/** How many 14-inch wall clocks: one in bucket 3, then two buckets of three. */
const WALLS = 7;
import { hit } from './mishaps';
import { paintHands, toggleMotor, toggleSmooth, wind, motorNow, smooth } from './hands';
import { patchName, patchNext } from './rear';
import { rearTouch } from './rear';
import { nextZone, zoneOf } from './zone';

import { clockAt, takePick, type ClockEntry } from './clock-list';

/** The clock alone at its own address (clock-list.ts), or undefined: every bucket. */
const SOLO = clockAt(location.pathname, location.search);
/** Gives the HTML of one clock (its pick), or '' for none. Why: a clock at its own address is drawn alone. */
function clockHtml(c: ClockEntry): string {
  const w = /^m752c-w(\d*)$/.exec(c.key);
  if (w) return wall14Html(+(w[1] || 1));
  const one: Record<string, () => string> = {
    'm752c-l': ledHtml, 'm752c-d': deskHtml, 'm752c-a': analogHtml,
    'm752c-b': boxHtml, 'm752c-s': driverHtml, 'm752g-a': spgHtml, 'm752c-u': () => udcHtml('white'), 'm752c-ub': () => udcHtml('black'),
    'm752c-v': dtdHtml, 'm752c-h': dtd5200vHtml, 'm752c-t': apk4483Html, 'm752c-p': () => parliamentHtml() + parliamentMathHtml(), 'm752c-k': clk1Html,
  };
  return one[c.key]?.() ?? '';
}

/**
 * Gives the bucket (0 …) that holds the module `sel` finds: the pieces of the bay go into buckets of ten units in turn,
 * a piece that does not fit starting the next. Why: a pick key of the TIMING drop-up opens the bucket of its clock.
 */
function bucketOf(stage: HTMLElement, sel: string): number {
  const target = stage.querySelector(sel);
  let page = 0, used = 0;
  for (const m of stage.querySelectorAll<HTMLElement>('.stc-bay > .wbs-mod')) {
    const u = +(m.dataset.rackUnits ?? 1) || 1;
    if (used + u > 10) { page++; used = 0; }
    used += u;
    if (m === target) return page;
  }
  return 0;
}

export class ClocksView {
  /** The UDT-5701 after the analog clock. */
  private udt = new U57Face();
  /**
   * `solo`: the one clock it draws (its own address, or the clock window's LEITCH pill), else the buckets.
   * Why: the clock window (src/time/clock-popup.ts) shows a Leitch clock with the WBS and MXL clocks (user, 2026-12-18).
   */
  constructor(private el: HTMLElement, private solo: ClockEntry | undefined = SOLO) {}

  /** Draws `c` alone in place of the clock it drew. Why: the clock window's LEITCH pills change its clock. */
  show(c: ClockEntry): void {
    this.solo = c;
    this.render();
  }

  /** Draws the bucket and starts its frame loop and the poll of the readers. Why: the XTM calls it once. */
  build(): this {
    // left-anchored (user, 2026-12-18: "shift left"): the UDT-5701 fills the two units the centring left spare
    ltc.onChange(() => this.render());
    timer.onChange(() => this.render());
    timer.watch(this.el);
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
      // the top screw of a hand clock: the next fault (mishaps.ts: JITTER, JAM, DEAD ARM), 5 s, a red blink, back
      const screw = t.closest<HTMLElement>('.stc-mod > .wbs-mod-top > .wbs-screw');
      if (screw) { const m = screw.closest<HTMLElement>('.stc-mod')!; if (FAULTY.test(m.dataset.stc ?? '')) { hit(m.dataset.stc!); e.stopPropagation(); } return; }
      // the UDT-5701's keys
      if (this.udt.touch(t, () => this.render())) return;
      // the back of the wall clock: turn it, its LTC terminals, MANUAL SET, CW / CCW, the DIP switches
      if (rearTouch(t)) { this.render(); return; }
      // the timer and the prototype: their keys (and the timer's dial) draw themselves next frame
      if (apkTouchOr(t, e)) return;
      // a masking tape (the time displays'): write on it
      const tape = t.closest<HTMLElement>('.mtape[data-mtape]');
      if (tape) { editTape(tape, dtdTapes, () => this.render(), 12); return; }
      // the hand clocks' WIND key and their mode DIP switch (MOTOR 1 / 3, HANDS STEP / SMOOTH)
      const wk = t.closest<HTMLElement>('[data-stc-wind]');
      if (wk) { const d = wk.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]'); if (d) wind(d); return; }
      const dip = t.closest<HTMLElement>('[data-stc-dip]');
      if (dip) {
        const d = dip.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]');
        if (d) { if (dip.dataset.stcDip === 'motor') toggleMotor(d); else toggleSmooth(d.dataset.stcDial!); paintDips(this.el); }
        return;
      }
      // LTC IN: COMPUTER, or the next running timecode
      const pk = t.closest<HTMLElement>('[data-stc-patch]');
      if (pk) { patchNext(pk.dataset.stcPatch!); paintPatches(this.el); return; }
      const z = t.closest<SVGElement>('[data-stc-zone]');
      if (z) { nextZone(z.dataset.stcZone!, z.dataset.stcZoneDefault); if (z.closest('.stc-dtd')) this.render(); return; }
      // the modes (1 / 3 motors, STEP / SMOOTH) are the DIP switch's now, not a touch on the status line or the dial
      // (user, 2026-12-19: "the modes should be a dip switch")
    };
    this.el.addEventListener('click', touch);
    wireBox(this.el);
    wireDesk(this.el);
    // a clock's key in the TIMING drop-up: once its view is open, the bucket that holds it, the clock lit a moment
    const pickNow = (field: string) => {
      const c = clockAt(`/${field}`) ?? clockAt(`/${field.toUpperCase()}`);
      // the view draws its clocks when it opens: wait for the module (at most 3 s), then its bucket
      const sel = c?.sel ?? `[data-stc="${field}"]`;
      let tries = 0;
      const go = () => {
        const m = this.el.querySelector<HTMLElement>(sel);
        // until the view shows (its first opening sets its own address last), at most 3 s
        if (!m || !this.el.getBoundingClientRect().width || !location.hash.startsWith('#clocks')) { if (++tries < 60) setTimeout(go, 50); return; }
        const page = bucketOf(this.el, sel);
        // #clocks[-n][+b=…]/<skin>: only the bucket number changes
        const want = location.hash.replace(/^#clocks(?:-\d+)?/, `#clocks${page ? `-${page + 1}` : ''}`);
        if (want.startsWith('#clocks') && location.hash !== want) location.hash = want;
        m.classList.add('stc-picked');
        setTimeout(() => m.classList.remove('stc-picked'), 2500);
      };
      setTimeout(go, 60);
    };
    // the picks are the buckets': not for a clock in the clock window (it would take the pick and move the address)
    // (nor for the second rack, clocks2Stage: the first rack's view takes them)
    if (!this.el.closest('.clock-modal-overlay') && this.el.id !== 'clocks2Stage') {
      window.addEventListener('xtm-pick', (e) => {
        const d = (e as CustomEvent<{ view: string; field: string }>).detail;
        if (d?.view === 'clocks') { takePick(); pickNow(d.field); }
      });
      // picked before this view had loaded: its bucket now
      const first = takePick();
      if (first) pickNow(first);
    }
    this.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).closest('[data-stc-zone], [data-stc-status], [data-stc-post], [data-stc-btn], [data-stc-dip], [data-dtdv-dip]')) { e.preventDefault(); touch(e); } });
    shownFrames(this.el, () => this.paint());
    return this;
  }

  /** Draws the five modules again (only the ones that changed). Why: the readers' picks change with the Tap. */
  private render(): void {
    if (tapeBusy(this.el)) return; // a tape is being written on: not under the pen
    this.stamp = -1;
    if (this.solo) { patchRack(this.el, `<div class="wbs-bay stc-bay">${clockHtml(this.solo)}</div>`); addPatches(this.el); addWinds(this.el); this.paint(); return; }
    patchRack(this.el, `<div class="wbs-bay stc-bay">${ledHtml()}${deskHtml()}${analogHtml()}${this.udt.html()}${boxHtml()}${driverHtml()}${spgHtml()}${udcHtml('white')}${udcHtml('black')}${dtdHtml()}${dtd5200vHtml()}${Array.from({ length: WALLS }, (_, i) => wall14Html(i + 1)).join('')}${apk4483Html()}${parliamentHtml()}${parliamentMathHtml()}${clk1Html()}</div>`);
    addPatches(this.el);
    addWinds(this.el);
    this.paint();
  }

  /** The stamp of the Tap's last reply drawn. */
  private stamp = -1;
  /** A face's painter threw: told once in the console. */
  private told = false;
  /**
   * Draws the clocks each frame and the readers' new replies. Each face draws on its own: one that throws does not
   * stop the others. Why: the hands are drawn last; a fault in a face before them froze them mid-catch-up, the status
   * line left on HOMING / SLEWING / WINDING (user, 2026-12-18: "gets stuck aligning its hands").
   */
  private paint(): void {
    const now = Date.now(), el = this.el;
    const each = (f: () => void) => {
      try { f(); } catch (e) { if (!this.told) { this.told = true; console.error('LEITCH CLOCKS: a face did not draw', e); } }
    };
    each(() => paintHands(el, zoneOf, now));
    each(() => paintLed(el, now));
    each(() => paintBox(el, now));
    each(() => driftDesk(el));
    each(() => paintDriver(el, now));
    each(() => paintSpg(el));
    each(() => paintUdc(el, now));
    each(() => paintDtd(el, now));
    each(() => paintDtd5200v(el, now));
    each(() => paintWall14(el, now));
    each(() => this.udt.paint(el));
    each(() => paintApk4483(el, now));
    each(() => paintClk1(el, now));
    each(() => paintParliament(el, now));
    if (ltc.stamp !== this.stamp) { this.stamp = ltc.stamp; each(() => paintPatches(el)); }
  }
}

/** A touch the timer (M752C-T), the prototype (M752C-P) or the vertical display (M752C-H) takes. */
const apkTouchOr = (t: Element, e: Event) => apk4483Touch(t, e) || clk1Touch(t) || parliamentTouch(t) || dtd5200vTouch(t);

/**
 * The clocks that tell the time of day: each has an LTC IN key under its face (user, 2026-12-17: "all clock modules
 * have it"). COMPUTER until it is patched; a touch steps to the next running timecode (rear.ts patchNext). The timers
 * and the metric clock run on their own.
 */
const TELLS_TIME = /^m752c-(l|d|a|b|s|u|ub|v|h|w\d*)$/;
/** Puts the LTC IN key on each clock in `root` that has none (after a draw). */
function addPatches(root: Element): void {
  root.querySelectorAll<HTMLElement>('.stc-mod[data-stc]').forEach((m) => {
    const id = m.dataset.stc!;
    if (!TELLS_TIME.test(id) || m.querySelector('[data-stc-patch]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wbs-key stc-patch';
    b.dataset.stcPatch = id;
    b.title = 'LTC IN: this computer\'s clock, or a running timecode patched to it (touch: the next)';
    (m.querySelector('.wbs-mod-does') ?? m).before(b);
  });
  paintPatches(root);
}
/** The clocks with faults (mishaps.ts): the analog, the desk and the 14-inch wall clocks. */
const FAULTY = /^m752c-(a|d|w\d*)$/;
/** The hand clocks: the analog and desk clocks. */
const HAND_CLOCK = /^m752c-(a|d)$/;
/**
 * Puts on each hand clock in `root` a WIND key (the motors catch up again, as at power-up) and the DIP switch of its
 * modes: 1 MOTOR (up 3 motors, down 1 geared motor) and 2 HANDS (up SMOOTH, down STEP). Why: user, 2026-12-19: "there
 * should be a wind button", "the modes should be a dip switch" (they were a touch on the status line and on the dial).
 */
function addWinds(root: Element): void {
  root.querySelectorAll<HTMLElement>('.stc-mod[data-stc]').forEach((m) => {
    if (!HAND_CLOCK.test(m.dataset.stc!) || m.querySelector('[data-stc-wind]')) return;
    const row = document.createElement('div');
    row.className = 'stc-wind-row';
    const sw = (k: string, n: number, up: string, down: string) => `<button type="button" class="stc-dip-sw" data-stc-dip="${k}" title="${n} ${k.toUpperCase()}: up ${up}, down ${down}"><i></i><b>${n}</b></button>`;
    row.innerHTML = `<button type="button" class="wbs-key stc-wind" data-stc-wind title="WIND: the hands catch up again, as at power-up">WIND</button>
      <span class="stc-dip" aria-label="Mode switches"><em>ON</em>${sw('motor', 1, '3 MOTORS', '1 MOTOR')}${sw('hands', 2, 'SMOOTH', 'STEP')}</span>`;
    (m.querySelector('[data-stc-patch]') ?? m.querySelector('.wbs-mod-does') ?? m).before(row);
  });
  paintDips(root);
}
/** Sets each DIP switch up or down from its clock's mode. */
function paintDips(root: Element): void {
  root.querySelectorAll<HTMLElement>('[data-stc-dip]').forEach((b) => {
    const d = b.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]');
    if (!d) return;
    const on = b.dataset.stcDip === 'motor' ? motorNow(d) === 3 : smooth(d.dataset.stcDial!);
    if (b.getAttribute('aria-pressed') !== String(on)) b.setAttribute('aria-pressed', String(on));
  });
}

/** Writes what each clock runs on, on its LTC IN key; lit while patched to timecode. */
function paintPatches(root: Element): void {
  root.querySelectorAll<HTMLElement>('[data-stc-patch]').forEach((b) => {
    const name = patchName(b.dataset.stcPatch!), t = `LTC IN · ${name}`, on = name !== 'COMPUTER';
    if (b.textContent !== t) b.textContent = t;
    if (b.classList.contains('on') !== on) { b.classList.toggle('on', on); b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }
  });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The LEITCH (Leitch Technology) CLOCKS bucket (`TIMING ▸ LEITCH CLOCKS`; the first view on leitchclocks.com). User, 2026-12-17: "When the
 * domain name is Leitchclocks.com it should go to a new rack that is leitch clocks", "2 modules that are 3 modules
 * wide each", "SMPTE readers on both sides" (SMPTE (Society of Motion Picture and Television Engineers) timecode), a 1-wide open module with "a cute little clock", "all should generate ANC
 * and SMPTE audio out" (ANC (Ancillary data)).
 *
 *   M752R (1)     reader.ts   receiver 1 of the TC-R
 *   M752C-L (3)   led.ts      the LED studio clock: 60 red bars, seven-segment `HH:MM:SS`
 *   M752C-D (2)   desk.ts     the desk clock in an open module, its case drifting round in 3D
 *   M752C-A (3)   analog.ts   the analog studio clock: pointed hands, the second hand steps (touch: SMOOTH)
 *   M752U-L (2)   Timer.WBSps.ca U57Face  the UDT-5701 up/down timer (user, 2026-12-18: "the other 2 spare modules
 *                             shift left then add this"): the bucket is left-anchored, no spares either side
 *   M752R (1)     reader.ts   receiver 2 of the TC-R
 *   M752C-S (4)   driver.ts   the clock system driver's panel (CSD-5300), bucket 2 after the box
 *   M752G (1 × 3) spg.ts      the sync pulse generator's front in three modules (SPG-120N), bucket 3
 *   M752C-U (3)   udc.ts      the 12-inch digital clock (UDC-5212), white front and black front (M752C-UB)
 *   M752C-V (6)   dtd.ts      the digital time display's 1 RU panel (DTD-5200)
 *   M752C-W (3)   wall14.ts   the 14-inch wall clocks, chunky hands (ADC-5110): one in bucket 3 after the UDC (UDC-5212), then
 *                             buckets 4 and 5 of three each (user, 2026-12-17: "the user should be able to have n
 *                             clocks so make a few buckets of clocks"); each its own LTC (Linear Timecode) leads on its back (rear.ts)
 *   M752C-B (6)   box.ts      the desk-top digital clock (the "hamburger"), tilted in an open module: bucket 2
 *   M752C-K (2)   clk1.ts     the McCurdy master clock CLK-1: a stepping pulse clock, `HOLD / 2X / 5X / Ø / OFF` on its apron
 *   M752C-T (3)   apk4483.ts  the one-hour up/down timer, a made-up Leitch (APK-4483), FAT hands: the last bucket
 *   M752C-P (3)   parliament.ts the Ward-Beck parliamentary prototype, metric day-hour countdown: the last bucket
 *   M752C-H (1)   dtd5200v.ts the digital time display stood on end (DTD-5200V), receiver 1's timecode, switches on its back
 *
 * The XTM also opens it with the up/down timers only (`TIMING ▸ UP/DOWN TIMERS`; user, 2026-12-25): the UDT-5701, the
 * M752C-T and the M752C-P with its mathematics panel, one rack of ten.
 *
 * Each clock shows the time of day of its zone (zone.ts; local first). A touch on the zone steps it.
 */

import { boardSource, boardChanged, type Extra } from '../../src/modules/board-parts';
import { patchRack } from '../../src/modules/rack-patch';
import { shownFrames, drawWhenShown } from '../../src/modules/visible-loop';
import { racks } from '../../src/audio/engine/racks';
import { ltc } from '../../SUB MODULE - LTC.WBSps.ca/web/ltc';
import { routeClockReturns } from '../../SUB MODULE - LTC.WBSps.ca/web/CDD';
import { timer } from '../../SUB MODULE - Timer.WBSps.ca/web/timer';
import { U57Face } from '../../SUB MODULE - Timer.WBSps.ca/web';
import { ledHtml, paintLed } from './led';
import { analogHtml } from './analog';
import { deskHtml, driftDesk, wireDesk } from './desk';
import { boxHtml, paintBox, wireBox } from './box';
import { driverHtml, paintDriver } from './driver';
import { spgHtml, paintSpg } from './spg';
import { udcHtml, paintUdc } from './udc';
import { dtdHtml, dtdTapes, paintDtd } from './dtd';
import { editTape, tapeBusy } from '../../src/modules/masking-tape';
import { paintSkies } from './sky';
import { wall14Html, paintWall14 } from './wall14';
import { apk4483Html, apk4483Touch, paintApk4483 } from './apk4483';
import { clk1Html, clk1Touch, paintClk1 } from './clk1';
import { parliamentHtml, parliamentMathHtml, parliamentTouch, paintParliament } from './parliament';
import { dtd5200VerticalHtml, dtd5200VerticalTouch, paintDtd5200Vertical } from './dtd5200v';

/** How many 14-inch wall clocks: one in bucket 3, then two buckets of three. */
const WALLS = 8;
import { hit } from './mishaps';
import { paintHands, toggleMotor, toggleSmooth, wind, motorNow, smooth } from './hands';
import { MASTER_CLOCK_SOURCE, offsetName, patchCurrent, patchName, patchSet, rearTouch, sourceOf, sources } from './rear';
import { openDotMenu, type DotChoice } from '../../src/views/xtm/lib/dot-select';
import { nextZone, zoneOf } from './zone';

import { clockAt, takePick, type ClockEntry } from './clock-list';
import { escapeMarkup } from '../../src/core/escape-markup';

/** The clock alone at its own address (clock-list.ts), or undefined: every bucket. */
const SOLO = clockAt(location.pathname, location.search);
/** Gives the HTML (HyperText Markup Language) of one clock (its pick), or '' for none. Why: a clock at its own address is drawn alone. */
function clockHtml(clock: ClockEntry): string {
  const wallMatch = /^m752c-w(\d*)$/.exec(clock.key);
  if (wallMatch) return wall14Html(+(wallMatch[1] || 1));
  const one: Record<string, () => string> = {
    'm752c-l': ledHtml, 'm752c-d': deskHtml, 'm752c-a': analogHtml,
    'm752c-b': boxHtml, 'm752c-s': driverHtml, 'm752g-a': spgHtml, 'm752c-u': () => udcHtml('white'), 'm752c-ub': () => udcHtml('black'),
    'm752c-v': dtdHtml, 'm752c-h': dtd5200VerticalHtml, 'm752c-t': apk4483Html, 'm752c-p': () => parliamentHtml('up') + parliamentMathHtml(), 'm752c-pd': () => parliamentHtml('down') + parliamentMathHtml(), 'm752c-k': clk1Html,
  };
  return one[clock.key]?.() ?? '';
}

/**
 * Gives the bucket (0 …) that holds the module `selector` finds: the pieces of the bay go into buckets of ten units in turn,
 * a piece that does not fit starting the next. Why: a pick key of the CLOCKS drop-up opens the bucket of its clock.
 */
function bucketOf(stage: HTMLElement, selector: string): number {
  const target = stage.querySelector(selector);
  let page = 0, used = 0;
  for (const module of stage.querySelectorAll<HTMLElement>('.stc-bay > .wbs-mod')) {
    const units = +(module.dataset.rackUnits ?? 1) || 1;
    if (used + units > 10) { page++; used = 0; }
    used += units;
    if (module === target) return page;
  }
  return 0;
}

export class ClocksView {
  /** The UDT-5701 after the analog clock. */
  private timerFace = new U57Face();
  /**
   * `solo`: the one clock it draws (its own address, or the clock window's LEITCH pill), else the buckets.
   * Why: the clock window (src/time/clock-popup.ts) shows a Leitch clock with the WBS (Ward-Beck Systems) and MXL (Media eXchange Layer) clocks (user, 2026-12-18).
   */
  constructor(private element: HTMLElement, private solo: ClockEntry | undefined = SOLO, private timersOnly = false) {}

  /** Draws `clock` alone in place of the clock it drew. Why: the clock window's LEITCH pills change its clock. */
  show(clock: ClockEntry): void {
    this.solo = clock;
    this.render();
  }

  /** Draws the bucket and starts its frame loop and the poll of the readers. Why: the XTM (Ward-Beck XTM console) calls it once. */
  build(): this {
    // left-anchored (user, 2026-12-18: "shift left"): the UDT-5701 fills the two units the centring left spare
    ltc.onChange(() => this.render());
    timer.onChange(() => this.render());
    timer.watch(this.element);
    ltc.watch(this.element);
    racks.onChange(drawWhenShown(this.element, () => this.render())); // the flows the readers offer
    racks.watch(this.element);
    this.render();
    this.element.addEventListener('change', (changeEvent) => {
      const readerSelect = (changeEvent.target as HTMLElement).closest<HTMLSelectElement>('select[data-ltc-rx]');
      if (readerSelect) void ltc.setReader(readerSelect.value, +(readerSelect.dataset.ltcRx || 0));
    });
    const touch = (touchEvent: Event) => {
      const target = touchEvent.target as Element;
      // the top screw of a hand clock: the next fault (mishaps.ts: JITTER, JAM, DEAD ARM), 5 s, a red blink, back
      const screw = target.closest<HTMLElement>('.stc-mod > .wbs-mod-top > .wbs-screw');
      if (screw) { const module = screw.closest<HTMLElement>('.stc-mod')!; if (FAULTY.test(module.dataset.stc ?? '')) { hit(module.dataset.stc!); touchEvent.stopPropagation(); } return; }
      // the UDT-5701's keys
      if (this.timerFace.touch(target, () => this.render())) return;
      // the back of the wall clock: turn it, its LTC terminals, `MANUAL SET`, `CW` / `CCW` (clockwise, counterclockwise), the DIP switches
      if (rearTouch(target)) { this.render(); return; }
      // the timer and the prototype: their keys (and the timer's dial) draw themselves next frame
      if (apkTouchOr(target, touchEvent)) return;
      // a masking tape (the time displays'): write on it
      const tape = target.closest<HTMLElement>('.mtape[data-mtape]');
      if (tape) { editTape(tape, dtdTapes, () => this.render(), 12); return; }
      // the hand clocks' WIND key and their mode DIP switch (MOTOR 1 / 3, HANDS STEP / SMOOTH)
      const windKey = target.closest<HTMLElement>('[data-stc-wind]');
      if (windKey) { const dial = windKey.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]'); if (dial) wind(dial); return; }
      const dip = target.closest<HTMLElement>('[data-stc-dip]');
      if (dip) {
        const dial = dip.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]');
        if (dial) { if (dip.dataset.stcDip === 'motor') toggleMotor(dial); else toggleSmooth(dial.dataset.stcDial!); paintDips(this.element); }
        return;
      }
      // Bottom mounting screw or LTC IN key: open the clock input assignment menu (COMPUTER, CLK-1 MASTER, or LTC).
      const assignAnchor = target.closest<HTMLElement>('[data-stc-assign], [data-stc-patch]');
      if (assignAnchor) {
        const clockId = assignAnchor.dataset.stcAssign ?? assignAnchor.dataset.stcPatch ?? '';
        if (clockId) {
          openClockInputMenu(assignAnchor, clockId, () => { paintPatches(this.element); this.paint(); });
          touchEvent.stopPropagation();
        }
        return;
      }
      const zoneElement = target.closest<SVGElement>('[data-stc-zone]');
      if (zoneElement) { nextZone(zoneElement.dataset.stcZone!, zoneElement.dataset.stcZoneDefault); if (zoneElement.closest('.stc-dtd')) this.render(); return; }
      // the modes (1 / 3 motors, STEP / SMOOTH) are the DIP switch's now, not a touch on the status line or the dial
      // (user, 2026-12-19: "the modes should be a dip switch")
    };
    this.element.addEventListener('click', touch);
    boardSource({
      root: this.element,
      of: (moduleElement) => {
        const id = moduleElement.closest<HTMLElement>('.stc-mod[data-stc]')?.dataset.stc;
        return id && TELLS_TIME.test(id) ? { open: async () => clockDetails(this.element, id, () => { paintPatches(this.element); this.paint(); }) } : null;
      },
    });
    wireBox(this.element);
    wireDesk(this.element);
    // a clock's key in the CLOCKS drop-up: once its view is open, the bucket that holds it, the clock lit a moment
    const pickNow = (field: string) => {
      const clock = clockAt(`/${field}`) ?? clockAt(`/${field.toUpperCase()}`);
      // the view draws its clocks when it opens: wait for the module (at most 3 s), then its bucket
      const selector = clock?.sel ?? `[data-stc="${field}"]`;
      let tries = 0;
      const go = () => {
        const module = this.element.querySelector<HTMLElement>(selector);
        // until the view shows (its first opening sets its own address last), at most 3 s
        if (!module || !this.element.getBoundingClientRect().width || !location.hash.startsWith('#clocks')) { if (++tries < 60) setTimeout(go, 50); return; }
        const page = bucketOf(this.element, selector);
        // #clocks[-n][+b=…]/<skin>: only the bucket number changes
        const want = location.hash.replace(/^#clocks(?:-\d+)?/, `#clocks${page ? `-${page + 1}` : ''}`);
        if (want.startsWith('#clocks') && location.hash !== want) location.hash = want;
        module.classList.add('stc-picked');
        setTimeout(() => module.classList.remove('stc-picked'), 2500);
      };
      setTimeout(go, 60);
    };
    // the picks are the buckets': not for a clock in the clock window (it would take the pick and move the address)
    // (nor for the second rack, clocks2Stage: the first rack's view takes them)
    if (!this.element.closest('.clock-modal-overlay') && this.element.id !== 'clocks2Stage' && !this.timersOnly) {
      window.addEventListener('xtm-pick', (pickEvent) => {
        const detail = (pickEvent as CustomEvent<{ view: string; field: string }>).detail;
        if (detail?.view === 'clocks') { takePick(); pickNow(detail.field); }
      });
      // picked before this view had loaded: its bucket now
      const first = takePick();
      if (first) pickNow(first);
    }
    this.element.addEventListener('keydown', (keyEvent) => { if ((keyEvent.key === 'Enter' || keyEvent.key === ' ') && (keyEvent.target as Element).closest('[data-stc-zone], [data-stc-status], [data-stc-post], [data-stc-btn], [data-stc-dip], [data-dtdv-dip], [data-stc-assign], [data-stc-patch]')) { keyEvent.preventDefault(); touch(keyEvent); } });
    shownFrames(this.element, () => this.paint());
    return this;
  }

  /** Draws the five modules again (only the ones that changed). Why: the readers' picks change with the Tap. */
  private render(): void {
    if (tapeBusy(this.element)) return; // a tape is being written on: not under the pen
    this.stamp = -1;
    if (this.solo) { patchRack(this.element, `<div class="wbs-bay stc-bay">${clockHtml(this.solo)}</div>`); addPatches(this.element); addWinds(this.element); this.paint(); return; }
    if (this.timersOnly) {
      patchRack(this.element, `<div class="wbs-bay stc-bay">${this.timerFace.html()}${apk4483Html()}${parliamentHtml()}${parliamentMathHtml()}</div>`);
      addPatches(this.element);
      addWinds(this.element);
      this.paint();
      return;
    }
    const walls = Array.from({ length: WALLS }, (_, wallIndex) => wall14Html(wallIndex + 1)).join('');
    const others = `${ledHtml()}${deskHtml()}${analogHtml()}${this.timerFace.html()}${boxHtml()}${driverHtml()}${spgHtml()}${udcHtml('white')}${udcHtml('black')}${dtdHtml()}${dtd5200VerticalHtml()}${apk4483Html()}${parliamentHtml()}${parliamentMathHtml()}${clk1Html()}`;
    // the second rack starts with the wall clocks, so that a LEITCH address shows the studio clocks above and Dubai, Tokyo,
    // Sydney and Toronto below, in every layout (user, 2026-12-29: "this should always be the top")
    patchRack(this.element, `<div class="wbs-bay stc-bay">${this.element.id === 'clocks2Stage' ? walls + others : others + walls}</div>`);
    addPatches(this.element);
    addWinds(this.element);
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
    const now = Date.now(), element = this.element;
    const each = (painter: () => void) => {
      try { painter(); } catch (paintError) { if (!this.told) { this.told = true; console.error('LEITCH CLOCKS: a face did not draw', paintError); } }
    };
    each(() => paintSkies(element, now));
    each(() => paintHands(element, zoneOf, now));
    each(() => paintLed(element, now));
    each(() => paintBox(element, now));
    each(() => driftDesk(element));
    each(() => paintDriver(element, now));
    each(() => paintSpg(element));
    each(() => paintUdc(element, now));
    each(() => paintDtd(element, now));
    each(() => paintDtd5200Vertical(element, now));
    each(() => paintWall14(element, now));
    each(() => this.timerFace.paint(element));
    each(() => paintApk4483(element, now));
    each(() => paintClk1(element, now));
    each(() => paintParliament(element, now));
    if (ltc.stamp !== this.stamp) { this.stamp = ltc.stamp; each(() => paintPatches(element)); }
  }
}

/** A touch the timer (M752C-T), the prototype (M752C-P) or the vertical display (M752C-H) takes. */
const apkTouchOr = (target: Element, touchEvent: Event) => apk4483Touch(target, touchEvent) || clk1Touch(target) || parliamentTouch(target) || dtd5200VerticalTouch(target);

/**
 * The clocks that tell the time of day: each has an LTC IN key under its face (user, 2026-12-17: "all clock modules
 * have it"). COMPUTER until it is patched; a touch steps to the next running timecode (rear.ts patchNext). The timers
 * and the metric clock run on their own.
 */
const TELLS_TIME = /^m752c-(l|d|a|b|s|u|ub|v|h|w\d*)$/;
/** Opens the clock input assignment menu (COMPUTER, CLK-1 MASTER, or any running LTC generator) at `anchor`. */
function openClockInputMenu(anchor: HTMLElement, clockId: string, onPicked: () => void): void {
  const activeSources = sources();
  const choices: DotChoice[] = [
    { value: '', label: 'COMPUTER (Local / Zone)', group: 'CLOCK SOURCE', title: 'This computer\'s wall clock at 1× normal speed' },
    { value: MASTER_CLOCK_SOURCE, label: 'CLK-1 MASTER (Impulse)', group: 'CLOCK SOURCE', title: 'Follow the McCurdy CLK-1 master clock (HOLD / 2X / 5X)' },
    ...activeSources.map((source) => ({
      value: source.id,
      label: `${source.label} (${source.rate} · ${offsetName(source)})`,
      group: 'LTC TIMECODE',
      title: `Patch to ${source.label} (${source.id})`,
    })),
  ];
  if (!activeSources.length) {
    choices.push({ value: '__none__', label: 'No active LTC generators', group: 'LTC TIMECODE', disabled: true });
  }
  openDotMenu(
    anchor,
    choices,
    patchCurrent(clockId),
    (selectedValue) => {
      if (selectedValue === '__none__') return;
      patchSet(clockId, selectedValue);
      onPicked();
    },
    anchor,
    'Clock input assignment',
  );
}

/**
 * What a clock adds to its model details (the board behind the module): WIND, the MOTOR and HANDS switches and LTC IN.
 *
 * Why: user, 2026-12-24: "these setting should be in the model details". The face keeps its controls, hidden
 * (clocks.css), because the LTC patching reads them; a key here works the face's own.
 */
function clockDetails(root: HTMLElement, id: string, repaint: () => void): Extra {
  const face = <Found extends Element>(selector: string): Found | null => root.querySelector<Found>(`.stc-mod[data-stc="${id}"] ${selector}`);
  return {
    parts: () => {
      const rows = [
        face('[data-stc-wind]') ? '<button type="button" class="wbs-key stc-wind" data-details="wind" title="the hands catch up again, as at power-up">WIND</button>' : '',
        ...[...root.querySelectorAll<HTMLElement>(`.stc-mod[data-stc="${id}"] [data-stc-dip]`)].map((dip) => {
          const up = dip.getAttribute('aria-pressed') === 'true', words = dip.dataset.stcDip === 'motor' ? ['3 MOTORS', '1 MOTOR'] : ['SMOOTH', 'STEP'];
          return `<button type="button" class="wbs-key stc-detail" data-details="${dip.dataset.stcDip}" aria-pressed="${up}">${words[up ? 0 : 1]}</button>`;
        }),
        face('[data-stc-patch]') ? `<button type="button" class="wbs-key stc-detail" data-details="input" title="pick COMPUTER, CLK-1 MASTER or a running LTC timecode">LTC IN · ${escapeMarkup(patchName(id))}</button>` : '',
      ];
      return rows.some(Boolean) ? { settings: rows.filter(Boolean).map((row) => `<div class="stc-details-row">${row}</div>`).join('') } : {};
    },
    wire: (board) => board.addEventListener('click', (clickEvent) => {
      const button = (clickEvent.target as Element).closest<HTMLElement>('[data-details]');
      if (!button) return;
      const action = button.dataset.details!;
      if (action === 'input') { openClockInputMenu(button, id, () => { repaint(); boardChanged(); }); clickEvent.stopPropagation(); return; }
      face<HTMLElement>(action === 'wind' ? '[data-stc-wind]' : `[data-stc-dip="${action}"]`)?.click();
      if (action !== 'wind') boardChanged();
    }),
  };
}

/** Puts the LTC IN key and clickable bottom-screw input assignment button on each clock in `root`. */
function addPatches(root: Element): void {
  root.querySelectorAll<HTMLElement>('.stc-mod[data-stc]').forEach((module) => {
    const id = module.dataset.stc!;
    if (!TELLS_TIME.test(id)) return;
    if (!module.querySelector('[data-stc-patch]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wbs-key stc-patch';
      button.dataset.stcPatch = id;
      button.title = 'Clock input assignment: click to pick COMPUTER, CLK-1 MASTER, or a running LTC timecode';
      (module.querySelector('.wbs-mod-does') ?? module).before(button);
    }
    if (!module.querySelector('[data-stc-assign]')) {
      const screwButton = document.createElement('button');
      screwButton.type = 'button';
      screwButton.className = 'stc-bot-screw';
      screwButton.dataset.stcAssign = id;
      screwButton.setAttribute('aria-label', 'Clock input assignment');
      screwButton.title = 'Bottom screw input assignment: click to assign COMPUTER, CLK-1 MASTER, or LTC';
      module.append(screwButton);
    }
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
  root.querySelectorAll<HTMLElement>('.stc-mod[data-stc]').forEach((module) => {
    if (!HAND_CLOCK.test(module.dataset.stc!) || module.querySelector('[data-stc-wind]')) return;
    const row = document.createElement('div');
    row.className = 'stc-wind-row';
    const dipSwitch = (mode: string, number: number, up: string, down: string) => `<button type="button" class="stc-dip-sw" data-stc-dip="${mode}" title="${number} ${mode.toUpperCase()}: up ${up}, down ${down}"><i></i><b>${number}</b></button>`;
    row.innerHTML = `<button type="button" class="wbs-key stc-wind" data-stc-wind title="WIND: the hands catch up again, as at power-up">WIND</button>
      <span class="stc-dip" aria-label="Mode switches"><em>ON</em>${dipSwitch('motor', 1, '3 MOTORS', '1 MOTOR')}${dipSwitch('hands', 2, 'SMOOTH', 'STEP')}</span>`;
    (module.querySelector('[data-stc-patch]') ?? module.querySelector('.wbs-mod-does') ?? module).before(row);
  });
  paintDips(root);
}
/** Sets each DIP switch up or down from its clock's mode. */
function paintDips(root: Element): void {
  root.querySelectorAll<HTMLElement>('[data-stc-dip]').forEach((dipButton) => {
    const dial = dipButton.closest('.stc-mod')?.querySelector<SVGSVGElement>('svg[data-stc-dial]');
    if (!dial) return;
    const on = dipButton.dataset.stcDip === 'motor' ? motorNow(dial) === 3 : smooth(dial.dataset.stcDial!);
    if (dipButton.getAttribute('aria-pressed') !== String(on)) dipButton.setAttribute('aria-pressed', String(on));
  });
}

/** Writes what each clock runs on, on its LTC IN key and bottom-screw assignment control; lit while patched externally. */
function paintPatches(root: Element): void {
  // each patched clock's flow is routed to a return line of the M752D (LTC.WBSps.ca CDD.ts)
  routeClockReturns(Array.from(root.querySelectorAll<HTMLElement>('[data-stc-patch]')).map((patchButton) => sourceOf(patchButton.dataset.stcPatch!)?.id ?? ''));
  root.querySelectorAll<HTMLElement>('[data-stc-patch]').forEach((patchButton) => {
    const name = patchName(patchButton.dataset.stcPatch!), keyText = `LTC IN · ${name}`, on = name !== 'COMPUTER';
    if (patchButton.textContent !== keyText) patchButton.textContent = keyText;
    if (patchButton.classList.contains('on') !== on) { patchButton.classList.toggle('on', on); patchButton.classList.toggle('active', on); patchButton.setAttribute('aria-pressed', String(on)); }
  });
  root.querySelectorAll<HTMLElement>('[data-stc-assign]').forEach((screwButton) => {
    const name = patchName(screwButton.dataset.stcAssign!), on = name !== 'COMPUTER';
    const tip = `Input assignment: ${name} — click bottom screw to assign COMPUTER, CLK-1 MASTER, or LTC`;
    if (screwButton.title !== tip) screwButton.title = tip;
    if (screwButton.classList.contains('on') !== on) { screwButton.classList.toggle('on', on); screwButton.setAttribute('aria-pressed', String(on)); }
  });
}

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Every clock of the `LEITCH CLOCKS` buckets: its key, model, homage number, name and column. Two uses:
 *   - its own address (user, 2026-12-17: "each of these clocks needs a `URL`" (Uniform Resource Locator)): leitchclocks.com/DTD-5200 or
 *     /M752C-V (any host, either name, any case) opens that clock alone in a window of its own
 *   - the TIMING drop-up (user: "all the Leitch clocks should be pickable from the buttons"): a key each, in
 *     columns; a click opens the bucket that holds it, the Control key its own window
 *
 * Why a separate file: the footer and the address are read at launch, before the clocks load: names only, no faces.
 */

/** One clock: `key` is its pick (and its module's data-stc); `sel` finds its module in the bucket. */
export interface ClockEntry { key: string; model: string; homage: string; name: string; col: string; what: string; sel: string }

const entry = (key: string, model: string, homage: string, name: string, column: string, what: string, selector = `[data-stc="${key}"]`): ClockEntry =>
  ({ key, model, homage, name, col: column, what, sel: selector });

/** In the order of the buckets. */
export const CLOCK_LIST: ClockEntry[] = [
  entry('m752c-l', 'M752C-L', '5300CD', 'LED CLOCK', 'DIGITAL', 'the time of day on red LEDs'),
  entry('m752c-d', 'M752C-D', 'ADC-5112', 'DESK CLOCK', 'ANALOG', 'a little clock in an open module'),
  entry('m752c-a', 'M752C-A', 'DAC-5000', 'STUDIO CLOCK', 'ANALOG', 'pointed hands, 13-24 in red'),
  entry('m752c-b', 'M752C-B', 'CSD-5300N', 'DESK-TOP DIGITAL', 'DIGITAL', 'the beige desk-top box'),
  entry('m752c-s', 'M752C-S', 'CSD-5300', 'SYSTEM DRIVER', 'SYSTEM', 'the clock system driver'),
  entry('m752g-a', 'M752G', 'SPG-120N', 'SYNC PULSE GEN', 'SYSTEM', 'the sync pulse generator, three modules'),
  entry('m752c-u', 'M752C-U', 'UDC-5212', '12" DIGITAL WHITE', 'DIGITAL', 'LED ring to the second, white front'),
  entry('m752c-ub', 'M752C-UB', 'UDC-5212B', '12" DIGITAL BLACK', 'DIGITAL', 'LED ring to the second, black front'),
  entry('m752c-v', 'M752C-V', 'DTD-5200', 'TIME DISPLAY', 'DIGITAL', 'the 1 RU digital time display'),
  entry('m752c-h', 'M752C-H', 'DTD-5200V', 'VERTICAL DISPLAY', 'DIGITAL', 'the time display on end, its switches on its back'),
  entry('m752c-w', 'M752C-W', 'ADC-5110', '14" WALL CLOCK', 'ANALOG', 'chunky hands, LTC on its back'),
  entry('m752c-t', 'M752C-T', 'APK-4483', 'UP/DOWN TIMER', 'ANALOG', 'the one-hour up/down timer'),
  entry('m752c-p', 'M752C-P', 'M752C-P', 'PARLIAMENTARY UP', 'ANALOG', 'the parliamentary prototype, the metric day counting up'),
  entry('m752c-pd', 'M752C-PD', 'M752C-PD', 'PARLIAMENTARY DOWN', 'ANALOG', 'the parliamentary prototype, the metric day counting down', '[data-stc="m752c-p"]'),
  entry('m752c-k', 'M752C-K', 'CLK-1', 'MASTER CLOCK', 'SYSTEM', 'the McCurdy master clock: HOLD, 2X, 5X'),
];

/** The drop-up's listing (pick-list.ts): the columns and a key a clock. */
export const clockListing = () => ({ columns: ['DIGITAL', 'ANALOG', 'SYSTEM'], fields: CLOCK_LIST.map(({ key, name, col: column, what, model, homage }) => ({ key, name, col: column, what: `${what} (${model}${homage !== model ? ` · ${homage}` : ''})` })) });

/** The wall clocks after the first: /M752C-W2 … */
const WALL_NUMBERED = /^M752C-W([2-9])$/i;
/** Gives the clock at the end of `path` (/DTD-5200, /m752c-v/), or `?clock=`; undefined: none. */
export function clockAt(path: string, query = ''): ClockEntry | undefined {
  const name = (/\/([A-Za-z0-9-]+)\/?$/.exec(path)?.[1] ?? new URLSearchParams(query).get('clock') ?? '').toUpperCase();
  if (!name) return undefined;
  const wallMatch = WALL_NUMBERED.exec(name);
  if (wallMatch) return { ...CLOCK_LIST.find((clock) => clock.key === 'm752c-w')!, key: `m752c-w${wallMatch[1]}`, model: name, sel: `[data-stc="m752c-w${wallMatch[1]}"]` };
  return CLOCK_LIST.find((clock) => clock.model === name || clock.homage === name);
}

/** A clock picked in the drop-up before the clocks had loaded (they load the first time their view opens). */
let pending = '';
window.addEventListener('xtm-pick', (pickEvent) => {
  const detail = (pickEvent as CustomEvent<{ view: string; field: string }>).detail;
  if (detail?.view === 'clocks') pending = detail.field;
});
/** Gives the clock picked and not yet shown, once. Why: the clocks view, built after the pick, still opens its bucket. */
export function takePick(): string {
  const picked = pending;
  pending = '';
  return picked;
}

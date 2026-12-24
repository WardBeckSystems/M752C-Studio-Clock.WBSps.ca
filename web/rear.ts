/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The back of the 14-inch wall clock (`ADC 5100` series), with its LTC (Linear Timecode) terminals, drawn from the user's two drawings of its rear (2026-12-17):
 * the recess at the top with the plate of two spring terminals, red and black, and the lower panel (the line-voltage
 * table, `CW` / `CCW` / `MANUAL SET` (clockwise, counterclockwise), the DIP switches, LEITCH (Leitch Technology), `ADC 5100 SERIES`).
 *
 * User, 2026-12-17: "on the back the user needs to click 2 banana plugs to connect ltc from the LTC sources being
 * generated". A touch on the case turns the clock around; a touch on the back turns it again.
 *   `RED`   puts the lead of the first LTC generator that runs (`TIMING ▸ LTC`) into the red terminal; the next touch
 *           takes the next generator, after the last one the lead comes out
 *   `BLACK` puts the ground lead in, or takes it out
 * With both leads in, the hands follow that generator's time of day (UTC (Coordinated Universal Time) and its shift, as the Tap makes it). Without,
 * the clock runs on its own (`SECONDARY REF - INTERNAL`), in the LED clock's zone.
 * The rest of the back works too (the user's drawing of its controls, 2026-12-17):
 *   `MANUAL SET`  lit while setting; `CW` / `CCW` then step the internal time a minute on or back (`STANDALONE TIME ADJUSTMENT`)
 *   DIP 4       RUN ON SECONDARY: the internal time, LTC or not
 *   DIP 5       SWEEP SECONDS: the second hand sweeps; else it steps
 *   DIP 6       WARM GLOW: the dial lit warm from behind, amber as an old lamp (user, 2026-12-17: "add this warm glow to
 *               the lights of the clock dip switches", their drawing of the lit dial); off, the cold light of the GLOW
 *   DIP 1-3     `EBU, LINE, USE OFFSET` (EBU (European Broadcasting Union)): set and kept, as the drawing has them
 *   GLOW        the trimmer in the top lip: how bright the blue glow round the dial is, off and four steps (user,
 *               2026-12-17: "Leitch has a GLOW to them ... the user should be able to adjust the intensity in the panel
 *               and the glow colour based on the time code sent")
 * The glow's colour tells the timecode on the lead: UTC blue, COMPUTER green, OFFSET amber, TAI (International Atomic Time) violet; on its own,
 * a pale white. The lead carries a strip of masking tape with the SDP (Session Description Protocol) of its timecode: the name, the rate, the offset
 * (user, 2026-12-17: "The SDP of the time codes and time zones and offsets should be labels with masking tape").
 * Each clock has its own back, kept under its own id: there are several of them.
 *
 * Why a separate file: the back is one face, one file. wall14.ts puts it behind the front.
 */

import { ltc } from '../../LTC.WBSps.ca/web/ltc';
import { masterOffsetMilliseconds } from './clk1';
import { cityOf, wall, type Wall } from './zone';

/** The input assignment id for the McCurdy CLK-1 impulse master clock. */
export const MASTER_CLOCK_SOURCE = 'clk1';

/** The back of one clock: the generator's flow on the red terminal ('' = none), the ground, the six DIP switches
 *  (true = to the right), the manual shift (minutes) and MANUAL SET. */
interface Leads { 'src': string; black: boolean; dips: boolean[]; shift: number; setting: boolean; glow: number }
/** The glow's steps (the GLOW trimmer): off … full. */
export const GLOW_STEPS = 4;
/** The DIP switches as the drawing has them. */
const DIPS = [false, true, false, false, false, true];
/** One LTC generator that runs: its flow, its name, its shift from UTC (s). */
interface Source { id: string; label: string; shift: number; reference: string; rate: string }

const key = (id: string) => `stc-leads:${id}`;
/** The faces turned to their back (for this page). */
const turned = new Set<string>();

/** Gives the leads of clock `id`. Why: they are kept, as patched leads stay patched. */
export function leadsOf(id: string): Leads {
  try {
    const saved = JSON.parse(localStorage.getItem(key(id)) || '{}');
    const dips = Array.isArray(saved.dips) && saved.dips.length === 6 ? saved.dips.map(Boolean) : [...DIPS];
    const glow = Number.isInteger(saved.glow) && saved.glow >= 0 && saved.glow <= GLOW_STEPS ? saved.glow : 3;
    return { src: typeof saved.src === 'string' ? saved.src : '', black: !!saved.black, dips, shift: Number.isFinite(saved.shift) ? saved.shift : 0, setting: !!saved.setting, glow };
  } catch { return { src: '', black: false, dips: [...DIPS], shift: 0, setting: false, glow: 3 }; }
}
function keep(id: string, leads: Leads): void {
  try { localStorage.setItem(key(id), JSON.stringify(leads)); } catch { /* storage blocked */ }
}

/** Gives the LTC generators that run now. Why: only a running generator has a signal on its lead. */
export function sources(): Source[] {
  return ltc.state?.rates.flatMap((rate) => rate.gens.filter((generator) => generator.active).map((generator) => ({ id: generator.flow_id, label: generator.label || `${rate.name} ${generator.ref.toUpperCase()}`, shift: generator.shift_s, reference: generator.ref, rate: rate.name }))) ?? [];
}

/** The glow of each timecode's reference. */
const GLOW: Record<string, string> = { utc: '#7cc4ff', computer: '#7dffb0', offset: '#ffc46b', tai: '#c49bff', internal: '#eef6ff' };

/** The timecode each patched clock last heard, and when (milliseconds). Why: holdover, sourceOf. */
const heard = new Map<string, { source: Source; at: number }>();
/** How long a patched clock runs on the timecode it last heard while the Tap does not answer (milliseconds). */
const HOLDOVER_MILLISECONDS = 30_000;
/**
 * Gives the source clock `id` runs on, when its leads are in and the generator runs. While the Tap does not answer
 * (its LTC state gone: one missed poll of ten a second), the clock runs on the timecode it last heard for 30 seconds, as a
 * slave clock flywheels through a dropout. Why: before, each missed poll put the clock on this computer's zone for
 * 100 milliseconds, hours from UTC: a jump, and the hands went home and slewed again, over and over (user, 2026-12-18: "the
 * leitch clock reset sometimes gets stuck aligning its hands"). A generator the Tap says is stopped drops at once.
 */
export function sourceOf(id: string, now = Date.now()): Source | undefined {
  const leads = leadsOf(id);
  if (!leads.src || !leads.black || leads.dips[3]) { heard.delete(id); return undefined; }
  const source = sources().find((candidate) => candidate.id === leads.src);
  if (source) { heard.set(id, { source: source, at: now }); return source; }
  const lastHeard = heard.get(id);
  if (!ltc.state && lastHeard && lastHeard.source.id === leads.src && now - lastHeard.at < HOLDOVER_MILLISECONDS) return lastHeard.source;
  return undefined;
}
/** Gives the glow of clock `id`: its colour (the timecode on its lead) and its strength, 0 … 1 (GLOW). */
export function glowOf(id: string): { colour: string; level: number } {
  return { colour: GLOW[sourceOf(id)?.reference ?? 'internal'] ?? GLOW.internal!, level: leadsOf(id).glow / GLOW_STEPS };
}
/** Gives the offset of a source from UTC as text: "UTC+05:30". */
export function offsetName(source: Source): string {
  const minutes = Math.round(source.shift / 60), absoluteMinutes = Math.abs(minutes);
  return `UTC${minutes < 0 ? '−' : '+'}${String(Math.floor(absoluteMinutes / 60)).padStart(2, '0')}:${String(absoluteMinutes % 60).padStart(2, '0')}`;
}
/** Gives the lines of the masking tape of clock `id`: the SDP of its timecode, or what it runs on. */
export function tapeOf(id: string, zone: string): string[] {
  const source = sourceOf(id), leads = leadsOf(id);
  if (source) return [source.label, `${source.rate} · ${offsetName(source)}`];
  // on its own: the city of its zone, big, then what it runs on (user, 2026-12-17: "these should be major cities around the world")
  return [`${leads.dips[3] ? 'RUN ON SECONDARY' : 'INTERNAL'} · ${wall(zone).name}${leads.shift ? ` ${leads.shift > 0 ? '+' : '−'}${Math.abs(leads.shift)} MIN` : ''}`];
}
/**
 * Gives the city of clock `id`'s zone, for the big tape at the bottom of its case (user, 2026-12-19: "two piece of tape,
 * one at the bottom 5 lines big for the city name"); the top tape keeps what it runs on.
 */
export function cityTape(zone: string): string {
  return cityOf(zone);
}

/** Draws a strip of masking tape with lines of marker writing on it, centred at (across, down), turned `degrees`. */
export function tape(across: number, down: number, width: number, lines: string[], degrees = -2, size = 11): string {
  const height = size * (lines.length * 1.25 + 0.6);
  return `<g class="stc-tape" transform="translate(${across} ${down}) rotate(${degrees})" pointer-events="none">
    <path d="M${-width / 2},${-height / 2} l${width * 0.25},1 l${width * 0.25},-1.2 l${width * 0.25},1 l${width * 0.25},-0.8 l1.5,${height * 0.3} l-1.2,${height * 0.4} l1,${height * 0.3} l${-width * 0.25},-0.9 l${-width * 0.25},1.2 l${-width * 0.25},-1 l${-width * 0.25},0.8 l-1.2,${-height * 0.35} l1.4,${-height * 0.3} z" fill="#e8dfc4" opacity="0.94"/>
    ${lines.map((line, lineIndex) => `<text y="${(lineIndex - (lines.length - 1) / 2) * size * 1.25}" font-size="${size}">${escapeText(line)}</text>`).join('')}
  </g>`;
}
const escapeText = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);

/**
 * Gives the milliseconds after midnight of the LTC that clock `id` is patched to, or null: no lead, no ground, or the
 * generator stopped. Why: the hands follow it.
 */
export function ltcDayMilliseconds(id: string, now = Date.now()): number | null {
  const source = sourceOf(id, now);
  if (!source) return null;
  return (((now + source.shift * 1000) % 86_400_000) + 86_400_000) % 86_400_000;
}

/** True when clock `id` is explicitly patched to the McCurdy CLK-1 impulse master clock. */
export function isMasterClockPatched(id: string): boolean {
  const leads = leadsOf(id);
  return leads.src === MASTER_CLOCK_SOURCE && leads.black && !leads.dips[3];
}

/**
 * LTC IN of every clock (user, 2026-12-17: "reduce the LTC readers to as needed", "if it's a clock it should be able to
 * receive", "cheap WITH the capability to patch to it", "more computer", "all clock modules have it"): a clock runs on
 * this computer's clock, which costs nothing, until it is patched to the CLK-1 master or a running timecode. Patched
 * to LTC, it takes that generator's time (its offset from this clock), not a decoded signal: no reader, no CPU
 * (Central Processing Unit). Only clocks assigned to CLK-1 follow the CLK-1 master offset.
 */
export function clockWall(id: string, zone: string, now = Date.now()): Wall {
  if (isMasterClockPatched(id)) {
    const masterWall = wall(zone, now + masterOffsetMilliseconds(now));
    return { ...masterWall, name: 'CLK-1' };
  }
  const source = sourceOf(id, now);
  const ltcMilliseconds = ltcDayMilliseconds(id, now);
  if (ltcMilliseconds === null || !source) return wall(zone, now);
  return { hours: Math.floor(ltcMilliseconds / 3_600_000), minutes: Math.floor(ltcMilliseconds / 60_000) % 60, seconds: Math.floor(ltcMilliseconds / 1000) % 60, milliseconds: ltcMilliseconds % 1000, name: source.rate };
}
/** Gives the current input assignment id of clock `id`: '', 'clk1', or an active LTC generator flow id. */
export function patchCurrent(id: string): string {
  if (isMasterClockPatched(id)) return MASTER_CLOCK_SOURCE;
  return sourceOf(id)?.id ?? '';
}
/** Assigns clock `id` to `sourceId` ('' = COMPUTER, 'clk1' = CLK-1 MASTER, or an LTC generator flow id). */
export function patchSet(id: string, sourceId: string): void {
  const leads = leadsOf(id);
  leads.src = sourceId;
  leads.black = !!sourceId;
  leads.dips[3] = false;
  keep(id, leads);
}
/** Patches clock `id` to the next input source (COMPUTER → CLK-1 MASTER → running LTC generators). */
export function patchNext(id: string): void {
  const ids = ['', MASTER_CLOCK_SOURCE, ...sources().map((source) => source.id)];
  const current = patchCurrent(id);
  const nextSource = ids[(ids.indexOf(current) + 1) % ids.length]!;
  patchSet(id, nextSource);
}
/** What clock `id` runs on, for its LTC IN key and bottom-screw assignment: CLK-1 MASTER, timecode name, or COMPUTER. */
export const patchName = (id: string): string => (isMasterClockPatched(id) ? 'CLK-1 MASTER' : sourceOf(id)?.label ?? 'COMPUTER');

/** Gives the manual shift of clock `id` in milliseconds (`CW` / `CCW`), for its internal time. */
export const shiftMilliseconds = (id: string) => leadsOf(id).shift * 60_000;
/** Tells if clock `id` sweeps its second hand (DIP 5). */
export const sweeps = (id: string) => leadsOf(id).dips[4]!;
/** Says whether clock `id` glows warm (DIP 6). */
export const warm = (id: string) => leadsOf(id).dips[5]!;

/** Tells if face `id` shows its back. */
export const isTurned = (id: string) => turned.has(id);

/**
 * Does a touch on a clock that has a back: the case turns it, the terminals take or give their leads. Gives true when
 * the touch was for it (the bucket then draws again). Why: index.ts passes each touch here first.
 */
export function rearTouch(target: Element): boolean {
  const post = target.closest<SVGElement>('[data-stc-post]');
  const id = target.closest<HTMLElement>('[data-stc]')?.dataset.stc;
  if (!id) return false;
  // (not the hand clocks' MOTOR / HANDS switches, .stc-dip-sw: those are not numbered and not of a back)
  const dip = target.closest<SVGElement>('[data-stc-dip]:not(.stc-dip-sw)'), button = target.closest<SVGElement>('[data-stc-btn]'), trim = target.closest('[data-stc-glow]');
  if (dip || button || trim) {
    const leads = leadsOf(id);
    if (trim) leads.glow = (leads.glow + 1) % (GLOW_STEPS + 1);
    else if (dip) leads.dips[+dip.dataset.stcDip!] = !leads.dips[+dip.dataset.stcDip!];
    else if (button!.dataset.stcBtn === 'set') leads.setting = !leads.setting;
    else if (leads.setting) leads.shift += button!.dataset.stcBtn === 'cw' ? 1 : -1;
    keep(id, leads);
    return true;
  }
  if (post) {
    const leads = leadsOf(id);
    if (post.dataset.stcPost === 'black') leads.black = !leads.black;
    else {
      const all = sources(), sourceIndex = all.findIndex((source) => source.id === leads.src);
      // in: the first generator; again: the next; after the last: out
      leads.src = leads.src && sourceIndex < 0 ? '' : all[sourceIndex + 1]?.id ?? '';
    }
    keep(id, leads);
    return true;
  }
  if (target.closest('[data-stc-flip]')) {
    if (turned.has(id)) turned.delete(id); else turned.add(id);
    return true;
  }
  return false;
}

/** A Robertson screw head (square socket; user, 2026-12-19: "these screws should be robertson"). */
const screw = (across: number, down: number, scale = 1) => `<use href="#stcRScrew" transform="translate(${across} ${down}) scale(${scale})"/>`;

/** A banana plug in a terminal, its lead hanging down. Why: a lead in shows in the picture. */
function plug(across: number, down: number, red: boolean): string {
  const colour = red ? '#d8261f' : '#151617', highlight = red ? '#ff5a4f' : '#4a4d50';
  return `<g class="stc-rear-plug" pointer-events="none">
    <path d="M${across},${down + 6} C${across},${down + 40} ${across + (red ? -18 : 18)},${down + 60} ${across + (red ? -30 : 30)},${down + 105}" fill="none" stroke="${colour}" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="${across - 5}" y="${down - 5}" width="10" height="15" rx="2.5" fill="${colour}" stroke="${highlight}" stroke-width="0.8"/>
    <rect x="${across - 3}" y="${down - 4}" width="2" height="12" rx="1" fill="${highlight}" opacity="0.7"/>
  </g>`;
}

/** Gives the SVG (Scalable Vector Graphics) of the back of clock `id` (`zone`: the zone it runs in on its own, for its tape). */
export function rearHtml(id: string, zone = ''): string {
  const leads = leadsOf(id), all = sources(), source = all.find((candidate) => candidate.id === leads.src);
  const lit = !!source && leads.black;
  const say = leads.dips[3] ? 'RUN ON SECONDARY: INTERNAL' : !leads.src ? 'NO LTC: RUNS ON INTERNAL' : !source ? 'LEAD IN, GENERATOR STOPPED' : !leads.black ? `${source.label}: NO GROUND` : `LTC IN: ${source.label}`;
  // the two terminals: the plate at (590, 144), skewed as in the drawing; their holes at (+34.5, +29) and (+60.5, +29)
  const posts = `<g transform="translate(590 144) skewY(2)">
      <polygon points="0,-2 88,-2 88,2 0,2" fill="#7d725b"/>
      <rect width="88" height="44" fill="#23221f" stroke="#3d3b35" stroke-width="0.8"/>
      ${screw(9, 22, 0.8)}${screw(79, 22, 0.8)}
      <g transform="translate(24 6)" data-stc-post="red" role="button" tabindex="0" aria-label="red terminal: LTC in" class="stc-post">
        <title>RED: the LTC lead. Touch: the next LTC generator that runs; after the last, out</title>
        <rect width="21" height="32" rx="2" fill="url(#stcRRed)"/><rect x="4" y="4" width="13" height="6" fill="#520b09"/>
        <rect x="3" y="9" width="15" height="5" rx="1" fill="#ff584d"/><circle cx="10.5" cy="23" r="3" fill="#291210" stroke="#a8130e" stroke-width="0.8"/></g>
      <g transform="translate(50 6)" data-stc-post="black" role="button" tabindex="0" aria-label="black terminal: ground" class="stc-post">
        <title>BLACK: the ground. Touch: in or out</title>
        <rect width="21" height="32" rx="2" fill="url(#stcRBlk)"/><rect x="4" y="4" width="13" height="6" fill="#0d0e0f"/>
        <rect x="3" y="9" width="15" height="5" rx="1" fill="#46494a"/><circle cx="10.5" cy="23" r="3" fill="#0d0e0f" stroke="#525557" stroke-width="0.8"/></g>
      ${leads.src ? plug(34.5, 29, true) : ''}${leads.black ? plug(60.5, 29, false) : ''}
    </g>
    ${source ? tape(560, 245, 120, [source.label, `${source.rate} · ${offsetName(source)}`], -4, 9) : ''}`;
  // the GLOW trimmer in the top lip, left of the terminals: its slot turns with the step
  const trim = `<g transform="translate(520 186)" data-stc-glow role="button" tabindex="0" class="stc-rear-trim"><title>GLOW: ${leads.glow ? `${leads.glow} of ${GLOW_STEPS}` : 'off'}. Touch: the next step</title>
      <circle r="6" fill="#0a0b0c" stroke="#3c3f42"/><circle r="4.2" fill="url(#stcRHead)"/>
      <rect x="-3.6" y="-0.7" width="7.2" height="1.4" fill="#1a1b1c" transform="rotate(${-135 + (leads.glow / GLOW_STEPS) * 270})"/>
      <text y="-9" class="stc-rear-say" text-anchor="middle" font-size="5.5">GLOW</text></g>`;
  // the lower panel: the user's second drawing from its y 87 down, moved to sit under the recess (y + 155)
  const lower = `<g transform="translate(0 155)">
    <polygon points="65,87 738,94 700,466 84,458" fill="url(#stcRPanel)"/>
    <use href="#stcRKey" transform="translate(124 389)"/><use href="#stcRKey" transform="translate(665 396)"/>
    ${screw(80, 179)}${screw(718, 185)}${screw(92, 427)}${screw(686, 434)}${screw(184, 435)}${screw(373, 428)}
    <circle cx="489" cy="240" r="3" fill="#4d3d2c" stroke="#141517" stroke-width="0.6"/><circle cx="536" cy="241" r="3" fill="#594632" stroke="#141517" stroke-width="0.6"/><circle cx="614" cy="242" r="2.2" fill="#0e0f10"/>
    <g transform="translate(263 344)" class="stc-rear-t">
      <rect width="46" height="19" rx="1" fill="#182b6e" stroke="#a8b0c7" stroke-width="0.6"/>
      <text x="23" y="7" font-size="6.2" font-weight="bold" fill="#fff" text-anchor="middle" letter-spacing="0.8">LEITCH</text><text x="23" y="10.6" font-size="2.6" font-weight="bold" fill="#fff" text-anchor="middle" textLength="40" lengthAdjust="spacingAndGlyphs">CLOCKS AND TECHNOLOGIES</text>
      <rect x="2" y="11.5" width="42" height="6" fill="#d9dee8"/>
      <text x="23" y="16.2" font-family="Courier New, monospace" font-size="5.5" font-weight="bold" fill="#111" text-anchor="middle">A92 0590</text>
      <g transform="translate(2 22)">
        <rect width="84" height="66" fill="#16181a" stroke="#d4d7d9"/>
        <path d="M0,22H84M0,39H84M0,54H84M36,0V54M60,0V54" stroke="#d4d7d9" stroke-width="0.8"/>
        <g font-size="5.5" fill="#fff" text-anchor="middle"><text x="18" y="9" font-weight="bold">LINE</text><text x="18" y="16" font-weight="bold">VOLTAGE</text>
          <text x="48" y="13">115V</text><text x="72" y="13">230V</text><text x="18" y="33">50Hz</text><text x="18" y="49">60Hz</text>
          <text x="42" y="62.5" font-size="5.2" font-weight="bold">SEE MANUAL</text></g>
        <circle cx="48" cy="30.5" r="4" fill="#d9c6a0"/><circle cx="72" cy="30.5" r="4" fill="#d9c6a0"/><circle cx="48" cy="46.5" r="4" fill="#e6cfa0"/><circle cx="72" cy="46.5" r="4" fill="#d9c6a0"/>
      </g>
    </g>
    <g transform="translate(390 342)" class="stc-rear-t" fill="#e6e8eb" font-weight="bold">
      <g font-size="5.5" text-anchor="middle"><text x="18" y="4">CW</text><text x="48" y="4">CCW</text><text x="77" y="1" font-size="5.2">MANUAL</text><text x="77" y="6.5" font-size="5.2">SET</text></g>
      <path d="M11,9 A8,8 0 0,1 25,9M55,9 A8,8 0 0,0 41,9" fill="none" stroke="#e6e8eb" stroke-width="0.9"/>
      <polygon points="26,10 23,6 22,10"/><polygon points="40,10 43,6 44,10"/>
      ${(['cw', 'ccw', 'set'] as const).map((buttonName, buttonIndex) => `<rect x="${[9, 39, 68][buttonIndex]}" y="13" width="18" height="16" rx="1.5" class="stc-rear-btn${buttonName === 'set' && leads.setting ? ' lit' : ''}" data-stc-btn="${buttonName}" role="button" tabindex="0"><title>${buttonName === 'set' ? 'MANUAL SET: lit while setting' : `${buttonName.toUpperCase()}: a minute ${buttonName === 'cw' ? 'on' : 'back'} (while MANUAL SET is lit)`}</title></rect>`).join('')}
      ${leads.shift ? `<text x="48" y="40" font-size="5" text-anchor="middle" fill="#ffd34d">${leads.shift > 0 ? '+' : '−'}${Math.abs(leads.shift)} MIN</text>` : ''}
      <g transform="translate(96 36)" font-size="4.6">
        <g text-anchor="end"><text x="-4" y="5">PRIMARY REF - TIME CODE</text><text x="-4" y="10.2">TIME CODE FORMAT - SMPTE</text><text x="-4" y="15.4">SECONDARY REF - INTERNAL</text><text x="-4" y="20.6">NORMAL</text><text x="-4" y="25.8">NORMAL</text><text x="-4" y="31">STEP SECONDS</text></g>
        <rect width="13" height="33" rx="0.5" fill="#b81d18" stroke="#5e0d0a" stroke-width="0.6"/>
        <g transform="translate(2 2)">${leads.dips.map((isOn, dipIndex) => `<g data-stc-dip="${dipIndex}" class="stc-rear-dip" role="button" tabindex="0"><title>DIP ${dipIndex + 1}: touch to switch</title><rect x="-1" y="${dipIndex * 5 - 0.9}" width="11" height="5" fill="transparent"/><rect y="${dipIndex * 5}" width="9" height="3.2" fill="#470a08"/><rect x="${isOn ? 5 : 0.5}" y="${dipIndex * 5 + 0.4}" width="3.5" height="2.4" fill="#f0f1f2"/></g>`).join('')}</g>
        <g><text x="17" y="5">EBU</text><text x="17" y="10.2">LINE</text><text x="17" y="15.4">USE OFFSET</text><text x="17" y="20.6">RUN ON SECONDARY</text><text x="17" y="25.8">SWEEP SECONDS</text><text x="17" y="31">WARM GLOW</text></g>
      </g>
      <g transform="translate(0 74)" text-anchor="middle"><text x="24" y="10" font-size="11.5" fill="#fff" letter-spacing="1.2">LEITCH</text><text x="24" y="15.6" font-size="4" fill="#fff" textLength="48" lengthAdjust="spacingAndGlyphs">CLOCKS AND TECHNOLOGIES</text>
        <text x="24" y="21.4" font-size="4.8" font-weight="normal" fill="#d4d7d9">MADE IN USA</text>
        <text x="98" y="6" font-size="5" font-weight="normal" fill="#d4d7d9">115/230 VAC ±10%</text><text x="98" y="12.5" font-size="5" font-weight="normal" fill="#d4d7d9">50/60 Hz</text>
        <text x="166" y="21" font-size="5.2" fill="#d4d7d9">ADC 5100 SERIES</text></g>
    </g>
  </g>`;
  const idSuffix = id.replace(/\W/g, '');
  // each clock has its own ids: a clock on a hidden tab must not take the gradients of the others with it
  return (`<svg class="stc-rear" viewBox="60 0 700 625" role="img" aria-label="the back of the clock: the LTC terminals" data-stc-flip="${id}">
    <title>The back: touch the case to turn the clock around</title>
    <defs>
      <linearGradient id="stcRTop" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#606366"/><stop offset="50%" stop-color="#4e5154"/><stop offset="100%" stop-color="#434648"/></linearGradient>
      <linearGradient id="stcRLip" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#292c2e"/><stop offset="100%" stop-color="#191b1c"/></linearGradient>
      <linearGradient id="stcRBack" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#101213"/><stop offset="25%" stop-color="#202224"/><stop offset="75%" stop-color="#1a1c1e"/><stop offset="100%" stop-color="#0b0c0d"/></linearGradient>
      <linearGradient id="stcRFloor" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#0d0e0f"/><stop offset="100%" stop-color="#25282a"/></linearGradient>
      <linearGradient id="stcRPanel" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#282b2d"/><stop offset="50%" stop-color="#202224"/><stop offset="100%" stop-color="#17191a"/></linearGradient>
      <radialGradient id="stcRHead" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#b5b7ba"/><stop offset="100%" stop-color="#4a4c4f"/></radialGradient>
      <linearGradient id="stcRRed" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff3b30"/><stop offset="100%" stop-color="#c41914"/></linearGradient>
      <linearGradient id="stcRBlk" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#383a3b"/><stop offset="100%" stop-color="#121314"/></linearGradient>
      <g id="stcRScrew"><circle r="4.8" fill="#0d0e0f" opacity="0.7"/><circle r="4.2" fill="url(#stcRHead)" stroke="#333" stroke-width="0.5"/>
        <rect x="-1.4" y="-1.4" width="2.8" height="2.8" fill="#1a1b1c" transform="rotate(20)"/></g>
      <g id="stcRKey"><circle r="9" fill="#0a0b0c"/><rect x="-4" y="-16" width="8" height="12" rx="4" fill="#0a0b0c"/></g>
    </defs>
    <g transform="translate(0 -100)">
      <polygon points="108,103 704,113 730,152 93,144" fill="url(#stcRTop)"/>
      <line x1="93" y1="144" x2="730" y2="152" stroke="#7d8185" stroke-width="1.2"/>
      <polygon points="93,144 730,152 726,204 97,199" fill="url(#stcRLip)"/>
      <circle cx="651" cy="190" r="4.8" fill="#0a0b0c" stroke="#3c3f42"/>${trim}
      ${screw(277, 162)}${screw(549, 167)}${screw(714, 193)}${screw(106, 185, 0.75)}
      <polygon points="103,200 721,205 712,331 112,326" fill="url(#stcRBack)"/>
      <polygon points="97,199 103,200 112,326 105,342" fill="#090a0b"/><polygon points="721,205 726,204 714,352 708,331" fill="#090a0b"/>
      <polygon points="112,326 708,331 714,352 105,342" fill="url(#stcRFloor)"/>
    </g>
    ${lower}
    <g transform="translate(0 -100)">
      <polygon points="112,326 708,331 714,352 105,342" fill="url(#stcRFloor)" opacity="0"/>
      <circle cx="560" cy="300" r="3.2" class="stc-rear-lamp${lit ? ' lit' : ''}"/>
      <text x="570" y="301" class="stc-rear-say" dominant-baseline="central">${say}</text>
      ${posts}
    </g>
  </svg>`).replace(/\bstcR([A-Z]\w*)/g, `stcR$1${idSuffix}`);
}

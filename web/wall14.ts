/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-W, the 14-inch wall clock (user, 2026-12-17: "Leitch ADC-5110 14", look at how chunky those arms are", their
 * photo): 3 wide. A black square case, a white dial with black 1 … 12 and red 13 … 24, a square at each five minutes,
 * the four screws round the centre ("i even want the 4 screws in the middle"), and the chunky hands: a wide blunt
 * black hour hand, a long black minute hand, a broad red second hand that steps once a second.
 *
 * The dial glows ("Leitch has a GLOW to them... there is a BLUE tint to it"), lit from behind: GLOW off shows the dial
 * in the room's light (grey), full shows it backlit (white, blue at the edge), as the user's drawing of the two
 * (2026-12-17); with it a ring of light round its edge, coloured
 * by the timecode on its lead and as bright as its GLOW trimmer says (rear.ts), and the red LED at six o'clock:
 * FREE RUN, lit while it runs on its own, whatever put it there (user, 2026-12-17), dark on LTC (Linear Timecode). A strip of masking tape on the case names what it runs on: the SDP (Session Description Protocol) of its timecode, or its zone.
 *
 * DIP 6 (WARM GLOW, on the back) lights the dial warm instead: amber from behind, a cream ring, the glow bleeding onto
 * the case, glare on the glass (the user's drawing, 2026-12-17); as bright as GLOW, dark with GLOW off.
 * A touch on the case turns it to its back (rear.ts): the LTC terminals, MANUAL SET, the DIP switches, GLOW.
 * There are n of them (user, 2026-12-17: "the user should be able to have n clocks so make a few buckets of clocks"),
 * M752C-W 1 … n, each with its own leads; on its own each runs in its city's zone (Dubai … Paris).
 *
 * Why a separate file: one face, one file.
 */

import { wall, zoneOf } from './zone';
import { faultOf, faultArm, paintBlink, ring } from './mishaps';
import { rearHtml, isTurned, ltcDayMilliseconds, shiftMilliseconds, sweeps, glowOf, tapeOf, tape, cityTape, warm } from './rear';

const CENTRE = 300;
const pointAt = (degrees: number, radius: number) => [CENTRE + radius * Math.sin((degrees * Math.PI) / 180), CENTRE - radius * Math.cos((degrees * Math.PI) / 180)] as const;
/** The id of wall clock `clockNumber` (1 … ). The first keeps the id it had before there were several. */
export const wallId = (clockNumber: number) => (clockNumber === 1 ? 'm752c-w' : `m752c-w${clockNumber}`);
/** The city each wall clock keeps on its own, W1 … W8: major cities round the world (user, 2026-12-17). The first four
 *  are the ones a LEITCH address opens on (user, 2026-12-29: "the dubai tokyo sydney and Toronto clocks should be displayed"). */
const CITIES = ['Asia/Dubai', 'Asia/Tokyo', 'Australia/Sydney', 'America/Toronto', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris'];
/** Gives the zone of wall clock `id` on its own. */
const zoneOfWall = (id: string) => zoneOf(id, CITIES[(+(/w(\d+)$/.exec(id)?.[1] ?? 1)) - 1] ?? 'local');

/** Gives the HTML (HyperText Markup Language) of M752C-W number `clockNumber`. */
export function wall14Html(clockNumber = 1): string {
  const id = wallId(clockNumber), idSuffix = id.replace(/\W/g, '');
  const ticks = Array.from({ length: 60 }, (_, tickIndex) => {
    if (tickIndex === 30) return ''; // six o'clock: the FREE RUN LED sits there
    const big = tickIndex % 5 === 0;
    return `<rect x="${big ? -7 : -3}" y="${big ? -232 : -230}" width="${big ? 14 : 6}" height="${big ? 14 : 12}" transform="translate(${CENTRE} ${CENTRE}) rotate(${tickIndex * 6})" fill="#111" data-w14-tick/>`;
  }).join('');
  const numbers = Array.from({ length: 12 }, (_, numberIndex) => {
    const hour = numberIndex + 1, [across, down] = pointAt(hour * 30, 188), [redAcross, redDown] = pointAt(hour * 30 - 9, 140);
    return `<text x="${across}" y="${down}" class="stc-w14-n">${hour}</text><text x="${redAcross}" y="${redDown}" class="stc-w14-r">${hour + 12}</text>`;
  }).join('');
  // the four screws round the centre, where they sit on the user's photo
  const screws = [[-62, -71], [62, -71], [-62, 57], [62, 57]].map(([across, down]) => `<use href="#stcW14Screw${idSuffix}" transform="translate(${CENTRE + across!} ${CENTRE + down!})"/>`).join('');
  const label = clockNumber === 1 ? 'M752C-W' : `M752C-W${clockNumber}`;
  return `<section class="wbs-mod stc-mod stc-w14${isTurned(id) ? ' stc-turned' : ''}" data-rack-units="3" style="--rack-units:3" data-stc="${id}" data-stc-sky="${zoneOfWall(id)}" aria-label="${label} 14-inch wall clock" title="${label}: the 14-inch wall clock, 24-hour red figures, chunky hands stepping each second; touch the case for its back (the LTC terminals)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="ADC-5110">${label}</span></div>
    <div class="stc-face"><svg class="stc-front" viewBox="0 0 600 600" role="img" aria-label="14-inch wall clock">
      <defs><radialGradient id="stcW14Case${idSuffix}" cx="30%" cy="20%" r="90%"><stop offset="0%" stop-color="#2a2b2d"/><stop offset="100%" stop-color="#0b0b0c"/></radialGradient>
        <radialGradient id="stcW14Dial${idSuffix}" cx="50%" cy="46%" r="54%"><stop offset="0%" stop-color="#e5e8eb"/><stop offset="72%" stop-color="#d7dce0"/><stop offset="95%" stop-color="#b9c0c6"/><stop offset="100%" stop-color="#9aa2a9"/></radialGradient>
        <radialGradient id="stcW14Lit${idSuffix}" cx="50%" cy="50%" r="54%"><stop offset="0%" stop-color="#fff"/><stop offset="52%" stop-color="#f7fbff"/><stop offset="82%" stop-color="#dff0ff"/><stop offset="100%" stop-color="#b8dcfa"/></radialGradient>
        <radialGradient id="stcW14Core${idSuffix}" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#fff" stop-opacity="0.85"/><stop offset="55%" stop-color="#cce8ff" stop-opacity="0.45"/><stop offset="100%" class="stc-glow-stop" stop-opacity="0"/></radialGradient>
        <radialGradient id="stcW14Glow${idSuffix}" cx="50%" cy="46%" r="52%"><stop offset="76%" class="stc-glow-stop" stop-opacity="0"/><stop offset="90%" class="stc-glow-stop" stop-opacity="0.32"/><stop offset="97%" class="stc-glow-stop" stop-opacity="0.72"/><stop offset="100%" class="stc-glow-stop" stop-opacity="0.95"/></radialGradient>
        <linearGradient id="stcW14Top${idSuffix}" x1="50%" y1="0%" x2="50%" y2="100%"><stop offset="0%" class="stc-glow-stop" stop-opacity="0.65"/><stop offset="35%" class="stc-glow-stop" stop-opacity="0.18"/><stop offset="100%" class="stc-glow-stop" stop-opacity="0"/></linearGradient>
        <radialGradient id="stcW14Led${idSuffix}"><stop offset="0%" stop-color="#ff4d5a" stop-opacity="0.95"/><stop offset="35%" stop-color="#ff1a2c" stop-opacity="0.55"/><stop offset="100%" stop-color="#ff0018" stop-opacity="0"/></radialGradient>
        <radialGradient id="stcW14Warm${idSuffix}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff0a6"/><stop offset="58%" stop-color="#ffe07a"/><stop offset="84%" stop-color="#ffc233"/><stop offset="96%" stop-color="#ff9d00"/><stop offset="100%" stop-color="#d97706"/></radialGradient>
        <radialGradient id="stcW14Vig${idSuffix}" cx="50%" cy="46%" r="50%"><stop offset="70%" stop-color="#fff" stop-opacity="0"/><stop offset="94%" stop-color="#8a4b00" stop-opacity="0.18"/><stop offset="100%" stop-color="#422000" stop-opacity="0.35"/></radialGradient>
        <radialGradient id="stcW14Ring${idSuffix}" cx="50%" cy="50%" r="50%"><stop offset="82%" stop-color="#f2e6c9"/><stop offset="90%" stop-color="#dcd2bd"/><stop offset="97%" stop-color="#9c9586"/><stop offset="100%" stop-color="#4a463e"/></radialGradient>
        <radialGradient id="stcW14Bleed${idSuffix}" cx="50%" cy="48%" r="48%"><stop offset="55%" stop-color="#ffbb33" stop-opacity="0.18"/><stop offset="78%" stop-color="#d48817" stop-opacity="0.06"/><stop offset="100%" stop-color="#000" stop-opacity="0"/></radialGradient>
        <linearGradient id="stcW14Glare${idSuffix}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.35"/><stop offset="40%" stop-color="#fff" stop-opacity="0.05"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient>
        <clipPath id="stcW14Clip${idSuffix}"><circle cx="${CENTRE}" cy="${CENTRE}" r="254"/></clipPath>
        <filter id="stcW14Halo${idSuffix}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
        <radialGradient id="stcW14Head${idSuffix}" cx="40%" cy="40%" r="60%"><stop offset="0%" stop-color="#fff"/><stop offset="55%" stop-color="#b5b7ba"/><stop offset="100%" stop-color="#4a4c4f"/></radialGradient>
        <g id="stcW14Screw${idSuffix}"><circle r="6.4" fill="#8f9297" opacity="0.5"/><circle r="5.4" fill="url(#stcW14Head${idSuffix})" stroke="#555" stroke-width="0.6"/>
          <rect x="-1.8" y="-1.8" width="3.6" height="3.6" fill="#3a3c3f" transform="rotate(20)"/></g></defs>
      <rect width="600" height="600" rx="6" fill="url(#stcW14Case${idSuffix})" data-stc-flip="${id}" class="stc-flip"><title>Touch the case: the back, with the LTC terminals</title></rect>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="300" fill="url(#stcW14Bleed${idSuffix})" class="stc-w14-warm"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="272" class="stc-w14-halo" filter="url(#stcW14Halo${idSuffix})"/>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="262" fill="#050505"/><circle cx="${CENTRE}" cy="${CENTRE}" r="254" fill="url(#stcW14Dial${idSuffix})"/>
      <g class="stc-w14-lit"><circle cx="${CENTRE}" cy="${CENTRE}" r="254" fill="url(#stcW14Lit${idSuffix})"/><circle cx="${CENTRE}" cy="${CENTRE}" r="254" fill="url(#stcW14Core${idSuffix})"/></g>
      <g class="stc-w14-warm"><circle cx="${CENTRE}" cy="${CENTRE}" r="266" fill="#ffb833" opacity="0.22" filter="url(#stcW14Halo${idSuffix})"/><circle cx="${CENTRE}" cy="${CENTRE}" r="262" fill="url(#stcW14Ring${idSuffix})" stroke="#2a2722" stroke-width="3"/><circle cx="${CENTRE}" cy="${CENTRE}" r="256" fill="#e6be5c"/><circle cx="${CENTRE}" cy="${CENTRE}" r="252" fill="url(#stcW14Warm${idSuffix})"/><circle cx="${CENTRE}" cy="${CENTRE}" r="252" fill="url(#stcW14Vig${idSuffix})"/></g>
      <g clip-path="url(#stcW14Clip${idSuffix})" class="stc-w14-glow"><circle cx="${CENTRE}" cy="${CENTRE}" r="254" fill="url(#stcW14Glow${idSuffix})"/>
        <circle cx="${CENTRE}" cy="${CENTRE}" r="254" fill="none" stroke="url(#stcW14Top${idSuffix})" stroke-width="29"/>
        <circle cx="${CENTRE}" cy="${CENTRE}" r="252.5" fill="none" class="stc-glow-line" stroke-width="3"/></g>
      <circle cx="${CENTRE}" cy="${CENTRE}" r="248" class="stc-sky-dial"/>
      ${ticks}${numbers}${screws}
      <text x="${CENTRE}" y="${CENTRE + 95}" class="stc-w14-brand">LEITCH</text><text x="${CENTRE}" y="${CENTRE + 110}" class="stc-w14-brand" style="font-size:10px;letter-spacing:1.2px">CLOCKS AND TECHNOLOGIES</text>
      <g class="stc-w14-led"><title>FREE RUN: lit while the clock runs on its own</title><circle cx="${CENTRE}" cy="${CENTRE + 132}" r="12" fill="url(#stcW14Led${idSuffix})"/><circle cx="${CENTRE}" cy="${CENTRE + 132}" r="4.6" fill="#ff2a3c"/><circle cx="${CENTRE}" cy="${CENTRE + 132}" r="2" fill="#ffe5e8"/></g>
      <g class="stc-w14-hands">
        <polygon data-w14="h" points="-18,40 18,40 15,-132 -15,-132" fill="#111"/>
        <polygon data-w14="m" points="-15,46 15,46 6,-224 -6,-224" fill="#111"/>
        <polygon data-w14="s" points="-20,76 20,76 5,-228 -5,-228" fill="#ff2418"/>
        <circle cx="${CENTRE}" cy="${CENTRE}" r="7" fill="#c8160e"/><circle cx="${CENTRE}" cy="${CENTRE}" r="3" fill="#7a0c07"/>
      </g>
      <ellipse cx="${CENTRE}" cy="${CENTRE - 165}" rx="200" ry="92" fill="url(#stcW14Glare${idSuffix})" clip-path="url(#stcW14Clip${idSuffix})" class="stc-w14-warm" pointer-events="none"/>
      ${tape(CENTRE, 22, 300, tapeOf(id, zoneOfWall(id)), -1.5, 15)}
      ${tape(CENTRE, 553, 420, [cityTape(zoneOfWall(id))], 1.2, 50)}
    </svg>${rearHtml(id, zoneOfWall(id))}</div>
    <div class="wbs-mod-does">14-inch Wall Clock · LTC IN</div>
  </section>`;
}

/** The second each clock shows. Why: the hands step once a second. */
const shown = new WeakMap<Element, string>();
/** Where the hands of each wall clock stood when its fault began. */
const stuckAt = new WeakMap<Element, { at: number; degrees: Record<string, number> }>();
/** Turns the hands of every wall clock in `root`, and sets its glow. Why: index.ts calls it each frame. */
export function paintWall14(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-w14').forEach((module) => {
    const id = module.dataset.stc!;
    // on the LTC of its leads (rear.ts), else on its own in the LED clock's zone, moved by `CW` / `CCW` (clockwise / counterclockwise)
    const ltcSeconds = ltcDayMilliseconds(id, now);
    const wallTime = ltcSeconds === null ? wall(zoneOfWall(id), now + shiftMilliseconds(id)) : { hours: Math.floor(ltcSeconds / 3_600_000), minutes: Math.floor(ltcSeconds / 60_000) % 60, seconds: Math.floor(ltcSeconds / 1000) % 60, milliseconds: ltcSeconds % 1000 };
    const sweep = sweeps(id), glow = glowOf(id), hot = warm(id);
    const look = `${glow.colour}/${glow.level}/${ltcSeconds !== null}/${hot}`;
    if (module.dataset.look !== look) {
      module.dataset.look = look;
      module.style.setProperty('--stc-glow', glow.colour);
      module.style.setProperty('--stc-glow-level', String(glow.level));
      module.classList.toggle('stc-on-ltc', ltcSeconds !== null);
      module.classList.toggle('stc-warm', hot);
    }
    const degrees: Record<string, number> = { h: ((wallTime.hours % 12) + wallTime.minutes / 60) * 30, m: (wallTime.minutes + wallTime.seconds / 60) * 6, s: (wallTime.seconds + (sweep ? wallTime.milliseconds / 1000 : 0)) * 6 };
    // the programmed jitter and the faults (mishaps.ts): the step's ring; a hit on the top screw, or now and then on
    // its own a hand that falls off; where the hands stood when the fault began
    if (!sweep) degrees.s += ring(wallTime.milliseconds);
    const fault = faultOf(id, now, true);
    paintBlink(module, fault, now);
    const offsets: Record<string, [number, number]> = { h: [0, 0], m: [0, 0], s: [0, 0] };
    if (fault) {
      if (stuckAt.get(module)?.at !== fault.at) stuckAt.set(module, { at: fault.at, degrees: { ...degrees } });
      const was = stuckAt.get(module)!.degrees;
      // (the hands' tip and tail from the pin, and the inside of the dial: the polygons below)
      const size: Record<string, [number, number]> = { h: [132, 40], m: [224, 46], s: [228, 76] };
      for (const hand of ['h', 'm', 's'] as const) {
        const arm = faultArm(id, fault, hand, now, degrees[hand], was[hand], size[hand][0], size[hand][1], 248);
        if (arm) { degrees[hand] = arm.turn; offsets[hand] = [arm.across, arm.down]; }
      }
    }
    // drawn each frame while anything moves between seconds, else once a second
    const still = !fault && degrees.s % 6 === 0;
    const key = !still || sweep ? `${now}` : `${wallTime.hours}:${wallTime.minutes}:${wallTime.seconds}`;
    if (shown.get(module) === key) return;
    shown.set(module, key);
    module.querySelectorAll<SVGPolygonElement>('[data-w14]').forEach((handPolygon) => { const hand = handPolygon.dataset.w14!; handPolygon.setAttribute('transform', `translate(${(CENTRE + offsets[hand][0]).toFixed(1)} ${(CENTRE + offsets[hand][1]).toFixed(1)}) rotate(${degrees[hand].toFixed(2)})`); });
  });
}

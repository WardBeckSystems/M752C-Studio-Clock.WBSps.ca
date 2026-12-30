/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-D, the desk clock, 2 wide (user, 2026-12-18: first "3 modules wide", then 2 wide so the UDT-5701 fits the bucket of ten): an open
 * module, and in its open space a little desk clock in its black case (user, 2026-12-17: "a cute little clock … it has
 * to have this depth"). The case is six faces in CSS (Cascading Style Sheets) 3D like the M752C-B's box. It turns slowly to look at the mouse,
 * at most 20° each way (user, 2026-12-19: "following the mouse slowly pointing the clock face there"; it drifted round
 * in space before). Grab it to turn it yourself; let go and it eases back to the mouse; double-click sets the zoom back. Its dial is the
 * analog clock's, on the same zone.
 *
 * Why a separate file: one face, one file. index.ts puts it between the LED and the analog clocks.
 */

import { wall } from './zone';
import { dialHtml, handHtml, pinHtml, type Dial } from './hands';
import { ANALOG_ID } from './analog';
import { faceDial, faceOf } from '../../src/views/xtm/controls/desk-faces';

/** The sizes of the little dial. */
const SMALL: Dial = { face: 30, tick: 29, numberRadius12: 21.5, numberSize12: 6.6, numberRadius24: 14.5, numberSize24: 3.6, hour: 13, minute: 21, second: 24, lineWidth: 0.7 };
/** The viewBox of every layer of the front (the case's face), the dial's centre on it, and the radius of its hole. */
const VIEW_BOX = 'viewBox="0 0 100 97.5" preserveAspectRatio="none"';
const AT = 'translate(50 51)';
const HOLE = 33.5;
/** The rings that draw the wall of the recess, from the glass back to the dial (its depth: clocks.css --stc-desk-deep). */
const RINGS = 28;

/** The dial of the desk clock as it is drawn: the clock's own, or (in MXL (Media eXchange Layer)) its country's face. */
const OWN_DIAL = () => `<circle r="${SMALL.face}" fill="url(#stcGlass)"/>${dialHtml(SMALL)}`;
/**
 * In MXL the desk clock's dial is the face of the console's language's country, as the MXL desk clock's (user,
 * 2026-12-19: "look at the spok clocks... Big Ben for the English, the cat clock, the cuckoo clock..."; desk-faces.ts).
 * Checked each second: the language or the look changes after the rack is drawn.
 */
function followFace(): void {
  const face = document.body.classList.contains('theme-mxl') ? faceOf(document.documentElement.lang) : 'leitch';
  document.querySelectorAll<SVGGElement>('[data-stc-face]').forEach((layer) => {
    if (layer.dataset.stcFace === face) return;
    layer.dataset.stcFace = face;
    // the hands follow the face (gold on the Swiss watch's black dial: clocks.css)
    const scope = layer.closest<HTMLElement>('[data-stc-hand-scope]');
    if (scope) scope.dataset.stcFace = face;
    layer.innerHTML = face === 'leitch' ? OWN_DIAL() : `<g transform="scale(${(HOLE / 44).toFixed(3)})">${faceDial(face)}</g>`;
  });
}
if (typeof window !== 'undefined') setInterval(() => { if (!document.hidden) followFace(); }, 1000);

/** The world's top 30 business cities, in the order of the Oxford Economics Global Cities Index 2026, with the zone each
 *  keeps: the small digital clocks under the desk clock turn through them (user, 2026-12-29: "maybe 5 digital clocks with
 *  more times", "the international time zones should rotate", and the list). */
const WORLD_CITIES: [string, string][] = [
  ['NEW YORK', 'America/New_York'], ['LONDON', 'Europe/London'], ['PARIS', 'Europe/Paris'], ['SEATTLE', 'America/Los_Angeles'], ['SAN FRANCISCO', 'America/Los_Angeles'],
  ['DUBLIN', 'Europe/Dublin'], ['BOSTON', 'America/New_York'], ['SAN JOSE', 'America/Los_Angeles'], ['TOKYO', 'Asia/Tokyo'], ['ZURICH', 'Europe/Zurich'],
  ['OSLO', 'Europe/Oslo'], ['LOS ANGELES', 'America/Los_Angeles'], ['SYDNEY', 'Australia/Sydney'], ['WASHINGTON', 'America/New_York'], ['STOCKHOLM', 'Europe/Stockholm'],
  ['MELBOURNE', 'Australia/Melbourne'], ['DALLAS', 'America/Chicago'], ['COPENHAGEN', 'Europe/Copenhagen'], ['MUNICH', 'Europe/Berlin'], ['TORONTO', 'America/Toronto'],
  ['AMSTERDAM', 'Europe/Amsterdam'], ['BERLIN', 'Europe/Berlin'], ['GENEVA', 'Europe/Zurich'], ['VANCOUVER', 'America/Vancouver'], ['BRUSSELS', 'Europe/Brussels'],
  ['HELSINKI', 'Europe/Helsinki'], ['LUXEMBOURG', 'Europe/Luxembourg'], ['HOUSTON', 'America/Chicago'], ['SINGAPORE', 'Asia/Singapore'], ['MADRID', 'Europe/Madrid'],
];
/** How many small clocks show at once, and how long before each takes the next city. */
const SHOWN = 5, TURN_MILLISECONDS = 5000;
/** Gives the cities shown at time `now`: the window over WORLD_CITIES moves one city each turn. */
const citiesAt = (now: number) => Array.from({ length: SHOWN }, (_, row) => WORLD_CITIES[(Math.floor(now / TURN_MILLISECONDS) + row) % WORLD_CITIES.length]!);
/** Gives the 24-hour time now in `zone`. */
const timeIn = (zone: string) => { const { hours, minutes, seconds } = wall(zone); return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':'); };
/** Gives the rows of the small digital clocks. */
const cityRows = () => citiesAt(Date.now()).map(([city, zone]) => `<div><dt>${city}</dt><dd>${timeIn(zone)}</dd></div>`).join('');
/** Sets the small digital clocks to the cities of this turn and the time now. */
function paintDeskCities(): void {
  const cities = citiesAt(Date.now());
  document.querySelectorAll<HTMLElement>('.stc-desk-cities').forEach((list) => {
    [...list.children].forEach((row, rowIndex) => {
      const [name, readout] = row.children, [city, zone] = cities[rowIndex]!;
      if (name!.textContent !== city) name!.textContent = city;
      const time = timeIn(zone);
      if (readout!.textContent !== time) readout!.textContent = time;
    });
  });
}
if (typeof window !== 'undefined') setInterval(() => { if (!document.hidden) paintDeskCities(); }, 250);

/** Gives the HTML (HyperText Markup Language) of the M752C-D module. */
export function deskHtml(): string {
  // the front in layers one behind the other, as the real clock is built (user, 2026-12-19: "when off to the side... I
  // want to see the layers of glass. the hands then the face like it's 1\" deep", "in real life with the glowing"):
  // the case's slanted face (a wedge, not a cube: user, 2026-12-19, a photo of an ADC-5105) with the hole of the dial,
  // the glass in the hole, the hands behind it, the recess going back DEPTH and the backlit dial at its bottom. All the
  // layers draw on one viewBox, so they line up face-on. The hands are painted by the analog clock's painter.
  const layer = (depth: string, body: string, attributes = '') => `<svg class="stc-desk-layer" style="--z:${depth}" ${VIEW_BOX} aria-hidden="true"${attributes}>${body}</svg>`;
  const plate = `<svg class="stc-desk-layer stc-desk-plate" ${VIEW_BOX} role="img" aria-label="Desk clock">
      <defs><linearGradient id="stcCaseFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a2b2e"/><stop offset="100%" stop-color="#0c0c0d"/></linearGradient></defs>
      <path fill-rule="evenodd" d="M0.5 0.5H99.5V97H0.5Z M${50 - HOLE} 51a${HOLE} ${HOLE} 0 1 0 ${HOLE * 2} 0a${HOLE} ${HOLE} 0 1 0 ${-HOLE * 2} 0Z" fill="url(#stcCaseFront)" stroke="#55585d" stroke-width="0.7"/>
    </svg>`;
  // the glass: nearly clear, a sheen across it and the dial's light caught in its edge
  const glass = layer('-0.3cqw', `<defs><linearGradient id="stcDeskSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#fff" stop-opacity="0.05"/><stop offset="62%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#cfeaff" stop-opacity="0.08"/></linearGradient></defs>
      <g transform="${AT}"><circle r="${HOLE}" fill="url(#stcDeskSheen)"/><circle r="${HOLE - 0.4}" fill="none" stroke="#d8f0ff" stroke-opacity="0.18" stroke-width="0.5"/><path d="M${-HOLE * 0.62} ${-HOLE * 0.5}A${HOLE * 0.9} ${HOLE * 0.9} 0 0 1 ${HOLE * 0.2} ${-HOLE * 0.86}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/></g>`, ' data-stc-glass');
  // the wall of the recess: rings from the glass back to the dial, darker toward the front, lit by the dial behind
  const wall = Array.from({ length: RINGS }, (_, ringIndex) => {
    const fraction = (ringIndex + 0.5) / RINGS, lit = (front: number, back: number) => Math.round(front + (back - front) * fraction ** 1.6);
    return layer(`calc(var(--stc-desk-deep) * ${(-fraction).toFixed(3)})`, `<circle cx="50" cy="51" r="${HOLE - 0.35}" fill="none" stroke="rgb(${lit(18, 150)} ${lit(19, 186)} ${lit(22, 208)})" stroke-width="1.6"/>`);
  }).reverse().join('');
  // the hands stacked on their shaft, each a thin plate with some thickness (user, 2026-12-19: "the clock hands should
  // be stacked and have some thickness in 3d", "and space in the shaft", "the second hand should be really close to
  // the face of the glass"): the hour hand just off the dial, the minute hand above it, the second hand just behind the
  // glass. Each hand is a few copies a hair apart, the back ones dark (its edge). The shaft: three tubes one inside the
  // other, from the dial up to each hand, the second hand's thinnest and longest. The first layer carries
  // data-stc-dial: the painter turns every copy (data-stc-hand-scope on the front).
  const at = (fraction: number) => `calc(var(--stc-desk-deep) * ${fraction.toFixed(3)})`;
  const HANDS: ['h' | 'm' | 's', number][] = [['h', -0.88], ['m', -0.62], ['s', -0.07]];
  const THICK = 4, STEP = 0.012;
  let first = true;
  const plates = HANDS.map(([hand, depth]) => Array.from({ length: THICK }, (_, copyIndex) => {
    const attributes = (first ? ` data-stc-dial="${ANALOG_ID}" data-stc-motor="m752c-d" data-stc-motor-default="1"` : '') + (copyIndex < THICK - 1 ? ' data-stc-edge' : '');
    first = false;
    return layer(at(depth - (THICK - 1 - copyIndex) * STEP), `<g transform="${AT}">${handHtml(SMALL, hand)}${hand === 's' && copyIndex === THICK - 1 ? pinHtml(SMALL) : ''}</g>`, attributes);
  }).join(''));
  const TUBES: [number, number, string][] = [[-0.88, SMALL.lineWidth * 3.1, '#3a3d42'], [-0.62, SMALL.lineWidth * 2.2, '#5a5f66'], [-0.07, SMALL.lineWidth * 1.1, '#8b929c']];
  const shaft = TUBES.map(([top, radius, colour]) => {
    const ringCount = Math.ceil((1 - -top) / 0.03);
    return Array.from({ length: ringCount }, (_, ringIndex) => layer(at(-1 + (ringIndex + 1) * ((1 + top) / ringCount)), `<circle cx="50" cy="51" r="${radius.toFixed(2)}" fill="${colour}"/>`)).join('');
  });
  // back to front: the outer tube, the hour hand, the middle tube, the minute hand, the inner tube, the second hand
  const hands = `${shaft[0]}${plates[0]}${shaft[1]}${plates[1]}${shaft[2]}${plates[2]}`;
  // in MXL the dial is the face of the console's language's country, as the MXL desk clock (user, 2026-12-19: "look
  // at the spok clocks... Big Ben for the English, the cat clock, the cuckoo clock..."; desk-faces.ts)
  // the dial at the back: lit from behind, its light round the edge of the face
  const dial = layer('calc(var(--stc-desk-deep) * -1)', `<defs>
        <radialGradient id="stcGlass" cx="40%" cy="30%" r="75%"><stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#f1f1ee"/><stop offset="100%" stop-color="#d6d6d2"/></radialGradient>
        <radialGradient id="stcDeskGlow" r="50%"><stop offset="80%" stop-color="#e6f4ff"/><stop offset="100%" stop-color="#7fb4d6"/></radialGradient>
      </defs>
      <g transform="${AT}"><circle r="${HOLE}" fill="url(#stcDeskGlow)"/><g data-stc-face="leitch">${OWN_DIAL()}</g></g>`);
  const front = `${dial}${hands}${wall}${glass}${plate}`;
  return `<section class="wbs-mod stc-mod stc-desk" data-rack-units="2" style="--rack-units:2" data-stc="m752c-d" aria-label="M752C-D desk clock" title="M752C-D: the desk clock, in an open module (the analog clock's time)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="ADC-5112">M752C-D</span></div>
    <div class="stc-well stc-desk-well"><div class="stc-desk-scene" title="Drag to turn the clock; the wheel zooms; double-click sets it back">
      <div class="stc-box-floor"></div>
      <div class="stc-desk-3d">
        <div class="stc-box-face stc-desk-front" data-stc-hand-scope>${front}</div>
        <div class="stc-box-face stc-desk-top"></div>
        <div class="stc-box-face stc-desk-left"></div>
        <div class="stc-box-face stc-desk-right"></div>
        <div class="stc-box-face stc-desk-bottom"></div>
        <div class="stc-box-face stc-desk-back"><span class="stc-box-plate"><b>MR</b><small>ADC-5112 · 120 V 60 Hz</small></span></div>
      </div>
    </div></div>
    <div class="stc-status" data-stc-status></div>
    <dl class="stc-desk-cities">${cityRows()}</dl>
    <div class="wbs-mod-does">Desk Clock</div>
  </section>`;
}

/** How the case stands with no mouse yet (and with reduced motion), degrees. */
const HOME = { tilt: -14, swing: 24 };
/** The turn now, and the turn the user's grab added (eased away once let go). */
const turn = { ...HOME }, grab = { tilt: 0, swing: 0 };
let last = 0, held = false;
/** The mouse on the page, or null before it moves. */
let mouse: { across: number; down: number } | null = null;
/** The most the face turns toward the mouse, each way; how far in front of the screen the mouse is taken to be, in pixels. */
const MOST_DEGREES = 20, DEPTH = 260;
const clamp = (degrees: number) => Math.max(-MOST_DEGREES, Math.min(MOST_DEGREES, degrees));
const degreesOf = (radians: number) => (radians * 180) / Math.PI;
let following = false;

/**
 * Turns every desk case in `root` for time `now` (milliseconds): its face turns slowly to look at the mouse, at most 20° each way
 * (user, 2026-12-19: "should tilt more like 20 degrees and it should be following the mouse slowly pointing the clock
 * face there", "slowly turns there"); about a second to get most of the way. A grab turns it by hand; let go, it eases
 * back to the mouse. Why: index.ts calls it each frame.
 */
export function driftDesk(root: Element, now = performance.now()): void {
  const elapsedSeconds = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = 1 - Math.exp(-elapsedSeconds / 0.3);
  if (!held) { grab.tilt -= grab.tilt * ease; grab.swing -= grab.swing * ease; }
  root.querySelectorAll<HTMLElement>('.stc-desk-3d').forEach((box) => {
    let swing = HOME.swing, tilt = HOME.tilt;
    if (mouse && !still) {
      const bounds = box.getBoundingClientRect();
      swing = clamp(degreesOf(Math.atan2(mouse.across - (bounds.left + bounds.width / 2), DEPTH)));
      tilt = clamp(degreesOf(Math.atan2((bounds.top + bounds.height / 2) - mouse.down, DEPTH)));
    }
    turn.swing += (swing - turn.swing) * ease; turn.tilt += (tilt - turn.tilt) * ease;
    box.style.setProperty('--rx', `${(turn.tilt + grab.tilt).toFixed(2)}deg`); box.style.setProperty('--ry', `${(turn.swing + grab.swing).toFixed(2)}deg`); box.style.setProperty('--rz', '0deg');
  });
}

/**
 * Grab the case to turn it by hand (0.4° a pixel; let go, it eases back to the mouse); the wheel or a pinch of two
 * fingers zooms (1 to 8 times); two fingers moved together move it about the screen; a double-click or a double-tap sets
 * the turn, zoom and place back (user, 2026-12-21: "a full screen little desktop leitch … that can be zoomed in" and "it
 * should also be moveable in 3d space and on a mobile"). A sideways scroll is not a zoom: it is the clock window's
 * step to the next clock (src/time/clock-popup.ts). Why here: index.ts calls it once on its element.
 */
export function wireDesk(element: HTMLElement): void {
  // the mouse, for the face to follow (one listener for the page, from the first desk wired; not at import: the
  // module also loads where there is no page, as in test/check-hands.mjs)
  if (!following) { following = true; addEventListener('pointermove', (pointerEvent) => { mouse = { across: pointerEvent.clientX, down: pointerEvent.clientY }; }, { passive: true }); }
  // the zoom and the place, kept on the stage (--stc-desk-zoom, --stc-desk-across, --stc-desk-down), so a rebuilt module keeps them
  let zoom = 1, placeAcross = 0, placeDown = 0;
  const MOST_ZOOM = 8;
  const setZoom = (value: number) => { zoom = Math.min(MOST_ZOOM, Math.max(1, value)); element.style.setProperty('--stc-desk-zoom', zoom.toFixed(3)); };
  const setPlace = (across: number, down: number) => {
    placeAcross = across; placeDown = down;
    element.style.setProperty('--stc-desk-across', `${across.toFixed(1)}px`); element.style.setProperty('--stc-desk-down', `${down.toFixed(1)}px`);
  };
  const setBack = () => {
    grab.tilt = 0; grab.swing = 0; zoom = 1; placeAcross = 0; placeDown = 0;
    ['--stc-desk-zoom', '--stc-desk-across', '--stc-desk-down'].forEach((property) => element.style.removeProperty(property));
  };
  /** The fingers (or the mouse) down on the scene now, where each is. */
  const touching = new Map<number, { across: number; down: number }>();
  let from: { across: number; down: number; tilt: number; swing: number; id: number } | null = null;
  /** Two fingers: how far apart and where their middle was when the second came down, and the zoom and place then. */
  let pinch: { apart: number; middleAcross: number; middleDown: number; zoom: number; placeAcross: number; placeDown: number } | null = null;
  const twoFingers = () => {
    const [first, second] = [...touching.values()];
    return { apart: Math.hypot(second.across - first.across, second.down - first.down) || 1, middleAcross: (first.across + second.across) / 2, middleDown: (first.down + second.down) / 2 };
  };
  /** The last lift of one finger with no move, for the double-tap. */
  let lastTap = { time: 0, across: 0, down: 0 };
  let moved = false;
  element.addEventListener('pointerdown', (pointerEvent) => {
    const scene = (pointerEvent.target as Element).closest<HTMLElement>('.stc-desk-scene');
    if (!scene || pointerEvent.button !== 0) return;
    if (pointerEvent.isPrimary) touching.clear();
    touching.set(pointerEvent.pointerId, { across: pointerEvent.clientX, down: pointerEvent.clientY });
    scene.setPointerCapture(pointerEvent.pointerId); pointerEvent.preventDefault();
    if (touching.size === 2) {
      // a second finger: the turn by hand ends, the pinch begins
      from = null; held = false;
      pinch = { ...twoFingers(), zoom, placeAcross, placeDown };
      moved = true;
      return;
    }
    if (touching.size > 2) return;
    held = true; moved = false;
    from = { across: pointerEvent.clientX, down: pointerEvent.clientY, tilt: grab.tilt, swing: grab.swing, id: pointerEvent.pointerId };
    scene.classList.add('grab');
  });
  element.addEventListener('pointermove', (pointerEvent) => {
    if (!touching.has(pointerEvent.pointerId)) return;
    touching.set(pointerEvent.pointerId, { across: pointerEvent.clientX, down: pointerEvent.clientY });
    if (pinch && touching.size >= 2) {
      const now = twoFingers();
      setZoom(pinch.zoom * (now.apart / pinch.apart));
      setPlace(pinch.placeAcross + now.middleAcross - pinch.middleAcross, pinch.placeDown + now.middleDown - pinch.middleDown);
      return;
    }
    if (!from || pointerEvent.pointerId !== from.id) return;
    const acrossMoved = pointerEvent.clientX - from.across, downMoved = pointerEvent.clientY - from.down;
    if (Math.hypot(acrossMoved, downMoved) > 6) moved = true;
    // the Shift key with the mouse moves the case about the screen in place of turning it
    if (pointerEvent.shiftKey) { setPlace(placeAcross + pointerEvent.movementX, placeDown + pointerEvent.movementY); return; }
    grab.swing = from.swing + acrossMoved * 0.4;
    grab.tilt = from.tilt - downMoved * 0.4;
  });
  const end = (pointerEvent: PointerEvent) => {
    if (!touching.delete(pointerEvent.pointerId)) return;
    if (touching.size < 2) pinch = null;
    if (from && pointerEvent.pointerId === from.id) {
      from = null; held = false;
      element.querySelectorAll('.stc-desk-scene.grab').forEach((scene) => scene.classList.remove('grab'));
      // a double-tap of a finger sets it back (a phone's browser does not always give a dblclick)
      if (pointerEvent.type === 'pointerup' && pointerEvent.pointerType !== 'mouse' && !moved) {
        const now = performance.now();
        const near = Math.hypot(pointerEvent.clientX - lastTap.across, pointerEvent.clientY - lastTap.down) < 30;
        if (now - lastTap.time < 350 && near) { setBack(); lastTap = { time: 0, across: 0, down: 0 }; }
        else lastTap = { time: now, across: pointerEvent.clientX, down: pointerEvent.clientY };
      }
    }
  };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
  // the mouse wheel zooms into the clock (user, 2026-12-19: "the mouse zoom wheel should zoom into this")
  element.addEventListener('wheel', (wheelEvent) => {
    if (!(wheelEvent.target as Element).closest('.stc-desk-scene')) return;
    if (Math.abs(wheelEvent.deltaX) > Math.abs(wheelEvent.deltaY)) return;
    wheelEvent.preventDefault();
    setZoom(zoom * Math.exp(-wheelEvent.deltaY * 0.0015));
  }, { passive: false });
  element.addEventListener('dblclick', (mouseEvent) => { if ((mouseEvent.target as Element).closest('.stc-desk-scene')) setBack(); });
}

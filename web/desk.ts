/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-D, the desk clock, 2 wide (user, 2026-12-18: first "3 modules wide", then 2 wide so the UDT-5701 fits the bucket of ten): an open
 * module, and in its open space a little desk clock in its black case (user, 2026-12-17: "a cute little clock … it has
 * to have this depth"). The case is six faces in CSS 3D like the M752C-B's box. It turns slowly to look at the mouse,
 * at most 20° each way (user, 2026-12-19: "following the mouse slowly pointing the clock face there"; it drifted round
 * in space before). Grab it to turn it yourself; let go and it eases back to the mouse; double-click sets the zoom back. Its dial is the
 * analog clock's, on the same zone.
 *
 * Why a separate file: one face, one file. index.ts puts it between the LED and the analog clocks.
 */

import { dialHtml, handHtml, pinHtml, type Dial } from './hands';
import { ANALOG_ID } from './analog';
import { faceDial, faceOf } from '../../src/views/xtm/controls/desk-faces';

/** The sizes of the little dial. */
const SMALL: Dial = { face: 30, tick: 29, n12: 21.5, f12: 6.6, n24: 14.5, f24: 3.6, hour: 13, min: 21, sec: 24, w: 0.7 };
/** The viewBox of every layer of the front (the case's face), the dial's centre on it, and the radius of its hole. */
const VB = 'viewBox="0 0 100 97.5" preserveAspectRatio="none"';
const AT = 'translate(50 51)';
const HOLE = 33.5;
/** The rings that draw the wall of the recess, from the glass back to the dial (its depth: clocks.css --stc-desk-deep). */
const RINGS = 28;

/** Gives the HTML of the M752C-D module. */
/** The dial of the desk clock as it is drawn: the clock's own, or (in MXL) its country's face. */
const OWN_DIAL = () => `<circle r="${SMALL.face}" fill="url(#stcGlass)"/>${dialHtml(SMALL)}`;
/**
 * In MXL the desk clock's dial is the face of the console's language's country, as the MXL desk clock's (user,
 * 2026-12-19: "look at the spok clocks... Big Ben for the English, the cat clock, the cuckoo clock..."; desk-faces.ts).
 * Checked each second: the language or the look changes after the rack is drawn.
 */
function followFace(): void {
  const f = document.body.classList.contains('theme-mxl') ? faceOf(document.documentElement.lang) : 'leitch';
  document.querySelectorAll<SVGGElement>('[data-stc-face]').forEach((g) => {
    if (g.dataset.stcFace === f) return;
    g.dataset.stcFace = f;
    // the hands follow the face (gold on the Swiss watch's black dial: clocks.css)
    const scope = g.closest<HTMLElement>('[data-stc-hand-scope]');
    if (scope) scope.dataset.stcFace = f;
    g.innerHTML = f === 'leitch' ? OWN_DIAL() : `<g transform="scale(${(HOLE / 44).toFixed(3)})">${faceDial(f)}</g>`;
  });
}
if (typeof window !== 'undefined') setInterval(() => { if (!document.hidden) followFace(); }, 1000);

export function deskHtml(): string {
  // the front in layers one behind the other, as the real clock is built (user, 2026-12-19: "when off to the side... I
  // want to see the layers of glass. the hands then the face like it's 1\" deep", "in real life with the glowing"):
  // the case's slanted face (a wedge, not a cube: user, 2026-12-19, a photo of an ADC-5105) with the hole of the dial,
  // the glass in the hole, the hands behind it, the recess going back DEPTH and the backlit dial at its bottom. All the
  // layers draw on one viewBox, so they line up face-on. The hands are painted by the analog clock's painter.
  const layer = (z: string, body: string, attrs = '') => `<svg class="stc-desk-layer" style="--z:${z}" ${VB} aria-hidden="true"${attrs}>${body}</svg>`;
  const plate = `<svg class="stc-desk-layer stc-desk-plate" ${VB} role="img" aria-label="Desk clock">
      <defs><linearGradient id="stcCaseFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a2b2e"/><stop offset="100%" stop-color="#0c0c0d"/></linearGradient></defs>
      <path fill-rule="evenodd" d="M0.5 0.5H99.5V97H0.5Z M${50 - HOLE} 51a${HOLE} ${HOLE} 0 1 0 ${HOLE * 2} 0a${HOLE} ${HOLE} 0 1 0 ${-HOLE * 2} 0Z" fill="url(#stcCaseFront)" stroke="#55585d" stroke-width="0.7"/>
    </svg>`;
  // the glass: nearly clear, a sheen across it and the dial's light caught in its edge
  const glass = layer('-0.3cqw', `<defs><linearGradient id="stcDeskSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity="0.22"/><stop offset="38%" stop-color="#fff" stop-opacity="0.05"/><stop offset="62%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="#cfeaff" stop-opacity="0.08"/></linearGradient></defs>
      <g transform="${AT}"><circle r="${HOLE}" fill="url(#stcDeskSheen)"/><circle r="${HOLE - 0.4}" fill="none" stroke="#d8f0ff" stroke-opacity="0.18" stroke-width="0.5"/><path d="M${-HOLE * 0.62} ${-HOLE * 0.5}A${HOLE * 0.9} ${HOLE * 0.9} 0 0 1 ${HOLE * 0.2} ${-HOLE * 0.86}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/></g>`, ' data-stc-glass');
  // the wall of the recess: rings from the glass back to the dial, darker toward the front, lit by the dial behind
  const wall = Array.from({ length: RINGS }, (_, i) => {
    const k = (i + 0.5) / RINGS, lit = (a: number, b: number) => Math.round(a + (b - a) * k ** 1.6);
    return layer(`calc(var(--stc-desk-deep) * ${(-k).toFixed(3)})`, `<circle cx="50" cy="51" r="${HOLE - 0.35}" fill="none" stroke="rgb(${lit(18, 150)} ${lit(19, 186)} ${lit(22, 208)})" stroke-width="1.6"/>`);
  }).reverse().join('');
  // the hands stacked on their shaft, each a thin plate with some thickness (user, 2026-12-19: "the clock hands should
  // be stacked and have some thickness in 3d", "and space in the shaft", "the second hand should be really close to
  // the face of the glass"): the hour hand just off the dial, the minute hand above it, the second hand just behind the
  // glass. Each hand is a few copies a hair apart, the back ones dark (its edge). The shaft: three tubes one inside the
  // other, from the dial up to each hand, the second hand's thinnest and longest. The first layer carries
  // data-stc-dial: the painter turns every copy (data-stc-hand-scope on the front).
  const at = (f: number) => `calc(var(--stc-desk-deep) * ${f.toFixed(3)})`;
  const HANDS: ['h' | 'm' | 's', number][] = [['h', -0.88], ['m', -0.62], ['s', -0.07]];
  const THICK = 4, STEP = 0.012;
  let first = true;
  const plates = HANDS.map(([k, z]) => Array.from({ length: THICK }, (_, i) => {
    const attrs = (first ? ` data-stc-dial="${ANALOG_ID}" data-stc-motor="m752c-d" data-stc-motor-default="1"` : '') + (i < THICK - 1 ? ' data-stc-edge' : '');
    first = false;
    return layer(at(z - (THICK - 1 - i) * STEP), `<g transform="${AT}">${handHtml(SMALL, k)}${k === 's' && i === THICK - 1 ? pinHtml(SMALL) : ''}</g>`, attrs);
  }).join(''));
  const TUBES: [number, number, string][] = [[-0.88, SMALL.w * 3.1, '#3a3d42'], [-0.62, SMALL.w * 2.2, '#5a5f66'], [-0.07, SMALL.w * 1.1, '#8b929c']];
  const shaft = TUBES.map(([top, r, c]) => {
    const n = Math.ceil((1 - -top) / 0.03);
    return Array.from({ length: n }, (_, i) => layer(at(-1 + (i + 1) * ((1 + top) / n)), `<circle cx="50" cy="51" r="${r.toFixed(2)}" fill="${c}"/>`)).join('');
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
    <div class="wbs-mod-does">Desk Clock</div>
  </section>`;
}

/** How the case stands with no mouse yet (and with reduced motion), degrees. */
const HOME = { rx: -14, ry: 24 };
/** The turn now, and the turn the user's grab added (eased away once let go). */
const turn = { ...HOME }, grab = { rx: 0, ry: 0 };
let last = 0, held = false;
/** The mouse on the page, or null before it moves. */
let mouse: { x: number; y: number } | null = null;
/** The most the face turns toward the mouse, each way; how far in front of the screen the mouse is taken to be, px. */
const MAX = 20, DEPTH = 260;
const clamp = (d: number) => Math.max(-MAX, Math.min(MAX, d));
const deg = (r: number) => (r * 180) / Math.PI;
let following = false;

/**
 * Turns every desk case in `root` for time `now` (ms): its face turns slowly to look at the mouse, at most 20° each way
 * (user, 2026-12-19: "should tilt more like 20 degrees and it should be following the mouse slowly pointing the clock
 * face there", "slowly turns there"); about a second to get most of the way. A grab turns it by hand; let go, it eases
 * back to the mouse. Why: index.ts calls it each frame.
 */
export function driftDesk(root: Element, now = performance.now()): void {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = 1 - Math.exp(-dt / 0.3);
  if (!held) { grab.rx -= grab.rx * k; grab.ry -= grab.ry * k; }
  root.querySelectorAll<HTMLElement>('.stc-desk-3d').forEach((b) => {
    let ry = HOME.ry, rx = HOME.rx;
    if (mouse && !still) {
      const r = b.getBoundingClientRect();
      ry = clamp(deg(Math.atan2(mouse.x - (r.left + r.width / 2), DEPTH)));
      rx = clamp(deg(Math.atan2((r.top + r.height / 2) - mouse.y, DEPTH)));
    }
    turn.ry += (ry - turn.ry) * k; turn.rx += (rx - turn.rx) * k;
    b.style.setProperty('--rx', `${(turn.rx + grab.rx).toFixed(2)}deg`); b.style.setProperty('--ry', `${(turn.ry + grab.ry).toFixed(2)}deg`); b.style.setProperty('--rz', '0deg');
  });
}

/** Grab the case to turn it by hand (0.4° a pixel; let go, it eases back to the mouse); a double-click sets the zoom back. Why here: index.ts calls it once on its element. */
export function wireDesk(el: HTMLElement): void {
  // the mouse, for the face to follow (one listener for the page, from the first desk wired; not at import: the
  // module also loads where there is no page, as in test/check-hands.mjs)
  if (!following) { following = true; addEventListener('pointermove', (e) => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true }); }
  let from: { x: number; y: number; rx: number; ry: number; id: number } | null = null;
  el.addEventListener('pointerdown', (e) => {
    const scene = (e.target as Element).closest<HTMLElement>('.stc-desk-scene');
    if (!scene || e.button !== 0) return;
    held = true;
    from = { x: e.clientX, y: e.clientY, rx: grab.rx, ry: grab.ry, id: e.pointerId };
    scene.setPointerCapture(e.pointerId); scene.classList.add('grab'); e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => {
    if (!from || e.pointerId !== from.id) return;
    grab.ry = from.ry + (e.clientX - from.x) * 0.4;
    grab.rx = from.rx - (e.clientY - from.y) * 0.4;
  });
  const end = (e: PointerEvent) => { if (from && e.pointerId === from.id) { from = null; held = false; el.querySelectorAll('.stc-desk-scene.grab').forEach((s) => s.classList.remove('grab')); } };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  // the mouse wheel zooms into the clock, 1 to 5 times (user, 2026-12-19: "the mouse zoom wheel should zoom into this");
  // kept on the stage (--stc-desk-zoom), so a rebuilt module keeps it; a double-click sets it back with the turn
  let zoom = 1;
  el.addEventListener('wheel', (e) => {
    if (!(e.target as Element).closest('.stc-desk-scene')) return;
    e.preventDefault();
    zoom = Math.min(5, Math.max(1, zoom * Math.exp(-e.deltaY * 0.0015)));
    el.style.setProperty('--stc-desk-zoom', zoom.toFixed(3));
  }, { passive: false });
  el.addEventListener('dblclick', (e) => { if ((e.target as Element).closest('.stc-desk-scene')) { grab.rx = 0; grab.ry = 0; zoom = 1; el.style.removeProperty('--stc-desk-zoom'); } });
}

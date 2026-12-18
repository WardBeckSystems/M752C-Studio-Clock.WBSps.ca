/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-D, the desk clock, 1 wide: a blank open module, and in its open space a little desk clock in its wedge case,
 * seen from the front with the depth of the case (user, 2026-12-17: "the size of 1 module … a blank open module and
 * inside the open space is a cute little clock … it has to have this depth"; "the side view not so much"). Its dial is
 * the analog clock's, small, on the same zone.
 *
 * Why a separate file: one face, one file. index.ts puts it between the LED and the analog clocks.
 */

import { dialHtml, handsHtml, type Dial } from './hands';
import { ANALOG_ID } from './analog';

/** The sizes of the little dial. */
const SMALL: Dial = { face: 30, tick: 29, n12: 21.5, f12: 6.6, n24: 14.5, f24: 3.6, hour: 13, min: 21, sec: 24, w: 0.7 };

/** Gives the HTML of the M752C-D module. */
export function deskHtml(): string {
  // The case: the top seen a little from above, the front sloping back, a sliver of its left side for the depth.
  return `<section class="wbs-mod stc-mod stc-desk" data-stc="m752c-d" aria-label="M752C-D desk clock" title="M752C-D: the desk clock, in an open module (the analog clock's time)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="ADC-5112">M752C-D</span></div>
    <div class="stc-well"><svg viewBox="0 0 100 122" role="img" aria-label="Desk clock" data-stc-dial="${ANALOG_ID}" data-stc-motor="m752c-d" data-stc-motor-default="1">
      <defs>
        <linearGradient id="stcCaseFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#222326"/><stop offset="100%" stop-color="#0c0c0d"/></linearGradient>
        <linearGradient id="stcCaseTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a3c40"/><stop offset="100%" stop-color="#26272a"/></linearGradient>
        <radialGradient id="stcGlass" cx="40%" cy="30%" r="75%"><stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#f1f1ee"/><stop offset="100%" stop-color="#d6d6d2"/></radialGradient>
      </defs>
      <ellipse cx="52" cy="114" rx="47" ry="4.5" class="stc-floor"/>
      <polygon points="4,108 9,24 7,23.4 1.5,104" class="stc-case-side"/>
      <polygon points="15,17 91,17 95,24 9,24" fill="url(#stcCaseTop)"/>
      <polygon points="9,24 95,24 99,110 4,110" fill="url(#stcCaseFront)"/>
      <line x1="9" y1="24" x2="95" y2="24" class="stc-case-edge"/>
      <g transform="translate(52 66)">
        <circle r="33.5" class="stc-recess"/>
        <circle r="${SMALL.face}" fill="url(#stcGlass)"/>
        ${dialHtml(SMALL)}
        ${handsHtml(SMALL)}
      </g>
    </svg></div>
    <div class="stc-status" data-stc-status></div>
    <div class="wbs-mod-does">Desk Clock</div>
  </section>`;
}

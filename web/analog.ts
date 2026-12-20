/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752C-A, the analog studio clock, 3 wide: a white dial, 1-12 in black and 13-24 in red, black hour and minute hands
 * and a red second hand, pointed as the Leitch clocks' hands. The second hand steps on the second (touch the dial for SMOOTH,
 * user, 2026-12-17: "SMOOTH HANDS", then "these pointy ones MOVE on the second"). The zone above the centre, the
 * brand below it; a touch on the zone steps the zone.
 *
 * Why a separate file: one face, one file. index.ts puts it in the `LEITCH CLOCKS` bucket.
 */

import { dialHtml, handsHtml, type Dial } from './hands';

/** The id of this face (its zone is kept under it). */
export const ANALOG_ID = 'm752c-a';
/** The sizes of the big dial. */
const BIG: Dial = { face: 93, tick: 90, numberRadius12: 70, numberSize12: 20, numberRadius24: 49, numberSize24: 11, hour: 46, minute: 74, second: 80, lineWidth: 1.9 };

/** Gives the HTML (HyperText Markup Language) of the M752C-A module. */
export function analogHtml(): string {
  return `<section class="wbs-mod stc-mod stc-analog" data-rack-units="3" style="--rack-units:3" data-stc="${ANALOG_ID}" aria-label="M752C-A analog studio clock" title="M752C-A: the analog studio clock, smooth hands, the time of day in its zone (touch the zone to change it)">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="DAC-5000">M752C-A</span></div>
    <div class="stc-sync"><i class="stc-sync-lamp"></i><span data-stc-sync></span></div>
    <div class="stc-face"><svg viewBox="-105 -105 210 210" role="img" aria-label="Analog studio clock" data-stc-dial="${ANALOG_ID}" data-stc-motor="${ANALOG_ID}" data-stc-motor-default="3">
      <defs><radialGradient id="stcCaseA" cx="45%" cy="35%" r="65%"><stop offset="0%" stop-color="#3c4047"/><stop offset="100%" stop-color="#22252a"/></radialGradient></defs>
      <circle r="103" fill="url(#stcCaseA)" stroke="#121417" stroke-width="1.8"/><circle r="98" fill="none" stroke="#525761" stroke-width="0.6"/><circle r="${BIG.face}" class="stc-dial"/>
      ${dialHtml(BIG)}
      <text class="stc-zone stc-zone-red" y="-25" role="button" tabindex="0" data-stc-zone="${ANALOG_ID}"></text>
      ${handsHtml(BIG)}
    </svg></div>
    <div class="stc-status" data-stc-status role="button" tabindex="0" title="1 or 3 motors"></div>
    <div class="wbs-mod-does">Analog Studio Clock · LTC · ANC</div>
  </section>`;
}

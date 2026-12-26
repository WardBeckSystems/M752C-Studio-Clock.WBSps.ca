/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * M752G, the sync pulse generator (user, 2026-12-17: "SPG 120N", the photo of the Leitch SPG-120N and their three
 * drawings of its 1 RU front split into three tall modules), 1 wide each, in bucket 3:
 *   M752G-A  `PHASE & INPUT STATUS`     `CHROMA PHASE, HORIZ PHASE, SC FREQ, CAL SCH ON INT REF`, the `INPUT` / `CORRECT` lamps
 *   M752G-B  `LEVELS & COLOR BLACK`     `SC LEVEL, PULSE OUTPUTS LEVEL, GENLOCK V BL WIDTH, DELETE AUTO KILL, COLOR BLACK OUTPUT`
 *   M752G-C  `ID`                       `SPG-120N SYNC PULSE GENERATOR`
 * The lamps are live: `VIDEO PRES`, `CLR`, `SCH` and `LCKD` while a reader of the bucket locks to timecode (the house reference
 * present and locked); `INT REF` while none does (the generator runs on its own reference).
 *
 * Why a separate file: one face, one file. index.ts puts the three after the clock system driver.
 */

/** A trim pot at x, y. */
const pot = (across: number, down: number) => `<circle cx="${across}" cy="${down}" r="6.5" fill="#0b1620" stroke="#5393c4" stroke-width="1"/><circle cx="${across}" cy="${down}" r="3.6" fill="#273746"/>`;
/** The sun of a lamp legend at x, y. */
const star = (across: number, down: number) => `<g transform="translate(${across} ${down})" style="stroke:var(--wbs-ink,#e4eff8)" stroke-width="1.35" fill="none"><circle r="3.5"/><line y1="-7" y2="-4.3"/><line y1="4.3" y2="7"/><line x1="-7" x2="-4.3"/><line x1="4.3" x2="7"/><line x1="-5" y1="-5" x2="-3" y2="-3"/><line x1="3" y1="3" x2="5" y2="5"/><line x1="-5" y1="5" x2="-3" y2="3"/><line x1="3" y1="-3" x2="5" y2="-5"/></g>`;
/** A lamp at x, y; `k` names it for the paint. */
const lamp = (across: number, down: number, lampName: string) => `<circle cx="${across}" cy="${down}" r="6.5" fill="#0b151e" stroke="#5393c4" stroke-width="1"/><circle cx="${across}" cy="${down}" r="4.2" class="stc-spg-led" data-spg="${lampName}"/><circle cx="${across - 1.3}" cy="${down - 1.3}" r="1.1" fill="#fff" fill-opacity="0.25"/>`;
/** A DIP switch: its rockers' x, up or down. */
const dip = (left: number, top: number, width: number, rockerLefts: number[], up: boolean[], rockerWidth = 14, leverWidth = 10) =>
  `<rect x="${left}" y="${top}" width="${width}" height="24" rx="1" fill="#0a141d" stroke="#5393c4" stroke-width="1"/>` +
  rockerLefts.map((rockerLeft, rockerIndex) => `<rect x="${rockerLeft}" y="${top + 4}" width="${rockerWidth}" height="16" fill="#dce4eb"/><rect x="${rockerLeft + (rockerWidth - leverWidth) / 2}" y="${up[rockerIndex] ? top + 5 : top + 12}" width="${leverWidth}" height="7" fill="#1b3a54"/>`).join('');

const PHASE_FACE = `<svg viewBox="0 0 170 650" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N phase and input status">
  <rect x="8" y="4" width="28" height="36" rx="2" fill="#0d1822" stroke="#5393c4" stroke-width="1"/><rect x="13" y="10" width="18" height="24" rx="1" fill="#1d2730"/><circle cx="22" cy="22" r="5" fill="#374654"/>
  <text x="106" y="26" class="stc-spg-s" font-size="10">AUX / RESET ACCESS</text>
  <polyline points="6,68 6,56 24,56" class="stc-spg-l"/><text x="85" y="60" class="stc-spg-s" font-size="12">CHROMA PHASE</text><polyline points="146,56 164,56 164,68" class="stc-spg-l"/>
  <text x="26" y="84" class="stc-spg-s" font-size="10">VAR</text>${pot(26, 102)}
  ${dip(62, 76, 84, [68, 88, 108, 128], [false, true, false, true])}
  <polyline points="75,102 75,124 70,124" class="stc-spg-l"/><text x="64" y="128" class="stc-spg-s stc-spg-end" font-size="10">90°</text>
  <polyline points="95,102 95,142 90,142" class="stc-spg-l"/><text x="84" y="146" class="stc-spg-s stc-spg-end" font-size="10">180°</text>
  <polyline points="115,102 115,160 110,160" class="stc-spg-l"/><text x="104" y="164" class="stc-spg-s stc-spg-end" font-size="10">LINE ADV</text>
  <polyline points="135,102 135,178 130,178" class="stc-spg-l"/><text x="124" y="182" class="stc-spg-s stc-spg-end" font-size="10">AUTO SC KILL</text>
  <polyline points="6,216 6,204 30,204" class="stc-spg-l"/><text x="85" y="208" class="stc-spg-s" font-size="12">HORIZ PHASE</text><polyline points="140,204 164,204 164,216" class="stc-spg-l"/>
  ${dip(47, 222, 76, [52, 70, 88, 106], [true, false, true, true], 13, 9)}
  <text x="85" y="262" class="stc-spg-s" font-size="10">1 2 4 8 µSEC</text>
  ${star(60, 284)}<circle cx="110" cy="284" r="4" fill="none" style="stroke:var(--wbs-ink,#e4eff8)" stroke-width="1.5"/>${pot(85, 310)}
  <circle cx="60" cy="336" r="4" fill="none" style="stroke:var(--wbs-ink,#e4eff8)" stroke-width="1.5"/>${star(110, 336)}
  <path d="M65,296 A22,22 0 0,0 61,326" class="stc-spg-l"/><path d="M105,296 A22,22 0 0,1 109,326" class="stc-spg-l"/>
  <text x="85" y="364" class="stc-spg-s" font-size="11">SC FREQ</text>${pot(85, 384)}<line x1="85" y1="395" x2="85" y2="416" class="stc-spg-l"/>
  <text x="85" y="432" class="stc-spg-s" font-size="10">CAL SCH ON INT REF</text>
  <text x="85" y="466" class="stc-spg-s" font-size="12">INPUT</text>
  <polyline points="20,488 20,479 48,479" class="stc-spg-l"/><text x="85" y="483" class="stc-spg-s" font-size="10">VIDEO</text><polyline points="122,479 150,479 150,488" class="stc-spg-l"/>
  <text x="35" y="503" class="stc-spg-s" font-size="10">PRES</text><text x="85" y="503" class="stc-spg-s" font-size="10">CLR</text>${star(135, 500)}
  ${lamp(35, 522, 'pres')}${lamp(85, 522, 'clr')}${lamp(135, 522, 'sch')}
  <text x="85" y="558" class="stc-spg-s" font-size="12">CORRECT</text>
  <polyline points="20,580 20,571 45,571" class="stc-spg-l"/><text x="68" y="575" class="stc-spg-s" font-size="10">SCH</text><polyline points="91,571 108,571 108,580" class="stc-spg-l"/>
  <text x="135" y="575" class="stc-spg-s" font-size="10">INT</text>
  ${star(35, 595)}<text x="85" y="598" class="stc-spg-s" font-size="10">LCKD</text><text x="135" y="598" class="stc-spg-s" font-size="10">REF</text>
  ${lamp(35, 620, 'fix')}${lamp(85, 620, 'lckd')}${lamp(135, 620, 'int')}
</svg>`;

const LEVELS_FACE = `<svg viewBox="0 0 170 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N levels and color black">
  <text x="85" y="14" class="stc-spg-s" font-size="11">SC LEVEL</text>${pot(85, 34)}
  <text x="85" y="62" class="stc-spg-s" font-size="11">PULSE OUTPUTS LEVEL</text>${pot(85, 82)}
  <text x="85" y="116" class="stc-spg-s" font-size="10">GENLOCK V BL WIDTH</text><polyline points="30,124 30,142 52,142" class="stc-spg-l"/>
  <text x="85" y="134" class="stc-spg-s" font-size="9.5">1 2 3</text>
  ${dip(57, 138, 56, [63, 79, 95], [false, false, true], 12, 8)}
  <polyline points="69,166 69,176 101,176 101,166" class="stc-spg-l"/><line x1="85" y1="166" x2="85" y2="176" class="stc-spg-l"/>
  <text x="66" y="198" class="stc-spg-s" font-size="9.5">DELETE AUTO KILL</text>${pot(140, 194)}
  <polyline points="6,240 6,228 24,228" class="stc-spg-l"/><text x="85" y="232" class="stc-spg-s" font-size="11">COLOR BLACK</text><text x="85" y="246" class="stc-spg-s" font-size="11">OUTPUT</text><polyline points="146,228 164,228 164,240" class="stc-spg-l"/>
  <polyline points="22,280 22,272 46,272" class="stc-spg-l"/><text x="85" y="276" class="stc-spg-s" font-size="10">REF BURST</text><polyline points="124,272 148,272 148,280" class="stc-spg-l"/>
  <text x="50" y="298" class="stc-spg-s" font-size="10">POSN</text><text x="120" y="298" class="stc-spg-s" font-size="10">WIDTH</text>${pot(50, 318)}${pot(120, 318)}
  <polyline points="22,358 22,350 58,350" class="stc-spg-l"/><text x="85" y="354" class="stc-spg-s" font-size="10">SYNC</text><polyline points="112,350 148,350 148,358" class="stc-spg-l"/>
  <text x="50" y="376" class="stc-spg-s" font-size="10">POSN</text><text x="120" y="376" class="stc-spg-s" font-size="10">WIDTH</text>${pot(50, 396)}${pot(120, 396)}
  <polyline points="22,436 22,428 58,428" class="stc-spg-l"/><text x="85" y="432" class="stc-spg-s" font-size="10">BLKG</text><polyline points="112,428 148,428 148,436" class="stc-spg-l"/>
  <text x="50" y="454" class="stc-spg-s" font-size="10">POSN</text><text x="120" y="454" class="stc-spg-s" font-size="10">WIDTH</text>${pot(50, 474)}${pot(120, 474)}
  <text x="35" y="518" class="stc-spg-s" font-size="10">SETUP</text><text x="35" y="530" class="stc-spg-s" font-size="10">LEVEL</text>${pot(35, 552)}
  <text x="85" y="518" class="stc-spg-s" font-size="10">SYNC</text><text x="85" y="530" class="stc-spg-s" font-size="10">LEVEL</text>${pot(85, 552)}
  <text x="135" y="518" class="stc-spg-s" font-size="10">BURST</text><text x="135" y="530" class="stc-spg-s" font-size="10">LEVEL</text>${pot(135, 552)}
</svg>`;

const screw = (across: number, down: number) => `<g transform="translate(${across} ${down})"><circle r="7" fill="#8b96a0" stroke="#48535c" stroke-width="1.1"/><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="#323b42" transform="rotate(25)"/></g>`;
const IDENTITY_FACE = `<svg viewBox="0 0 170 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N sync pulse generator">
  <g transform="translate(85 260)"><text class="stc-spg-t" font-size="28">SPG-120N</text><text y="30" class="stc-spg-s" font-size="13">SYNC PULSE</text><text y="48" class="stc-spg-s" font-size="13">GENERATOR</text></g>
  ${screw(55, 520)}${screw(115, 520)}
</svg>`;

/** The three faces: model, what it is, its drawing. */
const FACES: [string, string, string][] = [['M752G-A', 'Phase & Input Status', PHASE_FACE], ['M752G-B', 'Levels & Color Black', LEVELS_FACE], ['M752G-C', 'Sync Pulse Generator', IDENTITY_FACE]];

/** Gives the HTML (HyperText Markup Language) of the three M752G modules (SPG (Sync Pulse Generator)). */
export function spgHtml(): string {
  return FACES.map(([model, does, svg]) => `<section class="wbs-mod stc-mod stc-spg" data-stc="${model.toLowerCase()}" aria-label="${model} ${does}" title="${model}: the sync pulse generator, ${does.toLowerCase()}">
    <div class="wbs-mod-top"><span>WBS</span><i class="wbs-screw"></i><span data-homage="SPG-120N">${model}</span></div>
    <div class="stc-spg-face">${svg}</div>
    <div class="wbs-mod-does">${does}</div>
  </section>`).join('');
}

/** The lamps drawn now. Why: a frame draws only what changed. */
let shownKey = '';
/** Lights the lamps from the readers of `root`: locked → `PRES CLR SCH LCKD`, else `INT REF`. Why: index.ts calls it each frame. */
export function paintSpg(root: Element): void {
  const locked = !!root.querySelector('.stc-patch.on'); // a clock patched to timecode (its LTC (Linear Timecode) `IN`)
  const key = String(locked);
  if (key === shownKey && root.querySelector('.stc-spg-led.lit')) return;
  shownKey = key;
  const on: Record<string, boolean> = { pres: locked, clr: locked, sch: locked, fix: false, lckd: locked, int: !locked };
  root.querySelectorAll<SVGCircleElement>('.stc-spg-led').forEach((lampElement) => lampElement.classList.toggle('lit', !!on[lampElement.dataset.spg!]));
}

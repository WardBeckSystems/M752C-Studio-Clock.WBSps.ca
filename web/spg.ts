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

/** The blue of the panel, left to right. */
const blue = (id: string) => `<linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#183f61"/><stop offset="12%" stop-color="#235c8a"/><stop offset="88%" stop-color="#225b88"/><stop offset="100%" stop-color="#133756"/></linearGradient>`;
/** A trim pot at x, y. */
const pot = (across: number, down: number) => `<circle cx="${across}" cy="${down}" r="6.5" fill="#0b1620" stroke="#5393c4" stroke-width="1"/><circle cx="${across}" cy="${down}" r="3.6" fill="#273746"/>`;
/** The sun of a lamp legend at x, y. */
const star = (across: number, down: number) => `<g transform="translate(${across} ${down})" stroke="#e4eff8" stroke-width="1.35" fill="none"><circle r="3.5"/><line y1="-7" y2="-4.3"/><line y1="4.3" y2="7"/><line x1="-7" x2="-4.3"/><line x1="4.3" x2="7"/><line x1="-5" y1="-5" x2="-3" y2="-3"/><line x1="3" y1="3" x2="5" y2="5"/><line x1="-5" y1="5" x2="-3" y2="3"/><line x1="3" y1="-3" x2="5" y2="-5"/></g>`;
/** A lamp at x, y; `k` names it for the paint. */
const lamp = (across: number, down: number, lampName: string) => `<circle cx="${across}" cy="${down}" r="6.5" fill="#0b151e" stroke="#5393c4" stroke-width="1"/><circle cx="${across}" cy="${down}" r="4.2" class="stc-spg-led" data-spg="${lampName}"/><circle cx="${across - 1.3}" cy="${down - 1.3}" r="1.1" fill="#fff" fill-opacity="0.25"/>`;
/** A DIP switch: its rockers' x, up or down. */
const dip = (left: number, top: number, width: number, rockerLefts: number[], up: boolean[], rockerWidth = 14, leverWidth = 10) =>
  `<rect x="${left}" y="${top}" width="${width}" height="24" rx="1" fill="#0a141d" stroke="#5393c4" stroke-width="1"/>` +
  rockerLefts.map((rockerLeft, rockerIndex) => `<rect x="${rockerLeft}" y="${top + 4}" width="${rockerWidth}" height="16" fill="#dce4eb"/><rect x="${rockerLeft + (rockerWidth - leverWidth) / 2}" y="${up[rockerIndex] ? top + 5 : top + 12}" width="${leverWidth}" height="7" fill="#1b3a54"/>`).join('');

const PHASE_FACE = `<svg viewBox="0 0 260 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N phase and input status">
  <defs>${blue('stcSpgA')}</defs>
  <rect width="260" height="640" rx="4" fill="url(#stcSpgA)" stroke="#0f2b42" stroke-width="2"/>
  <rect x="30" y="52" width="28" height="40" rx="2" fill="#0d1822" stroke="#5393c4" stroke-width="1"/><rect x="35" y="59" width="18" height="26" rx="1" fill="#1d2730"/><circle cx="44" cy="72" r="5" fill="#374654"/>
  <text x="145" y="76" class="stc-spg-s" font-size="10.5">AUX / RESET ACCESS</text>
  <polyline points="24,126 24,112 72,112" class="stc-spg-l"/><text x="130" y="116" class="stc-spg-s" font-size="12">CHROMA PHASE</text><polyline points="188,112 236,112 236,126" class="stc-spg-l"/>
  <text x="62" y="144" class="stc-spg-s" font-size="10">VAR</text>${pot(62, 164)}
  ${dip(115, 146, 84, [121, 141, 161, 181], [false, true, false, true])}
  <polyline points="128,172 128,194 112,194" class="stc-spg-l"/><text x="106" y="198" class="stc-spg-s stc-spg-end" font-size="10">90°</text>
  <polyline points="148,172 148,212 112,212" class="stc-spg-l"/><text x="106" y="216" class="stc-spg-s stc-spg-end" font-size="10">180°</text>
  <polyline points="168,172 168,230 112,230" class="stc-spg-l"/><text x="106" y="234" class="stc-spg-s stc-spg-end" font-size="10">LINE ADV</text>
  <polyline points="188,172 188,248 112,248" class="stc-spg-l"/><text x="106" y="252" class="stc-spg-s stc-spg-end" font-size="10">AUTO SC KILL</text>
  <polyline points="24,292 24,278 76,278" class="stc-spg-l"/><text x="130" y="282" class="stc-spg-s" font-size="12">HORIZ PHASE</text><polyline points="184,278 236,278 236,292" class="stc-spg-l"/>
  ${dip(34, 308, 76, [39, 57, 75, 93], [true, false, true, true], 13, 9)}
  <text x="72" y="348" class="stc-spg-s" font-size="10">1 2 4 8 µSEC</text>
  ${star(155, 304)}<circle cx="205" cy="304" r="4" fill="none" stroke="#e4eff8" stroke-width="1.5"/>${pot(180, 330)}
  <circle cx="155" cy="356" r="4" fill="none" stroke="#e4eff8" stroke-width="1.5"/>${star(205, 356)}
  <path d="M160,316 A22,22 0 0,0 156,346" class="stc-spg-l"/><path d="M200,316 A22,22 0 0,1 204,346" class="stc-spg-l"/>
  <text x="68" y="394" class="stc-spg-s" font-size="11">SC FREQ</text>${pot(68, 414)}<line x1="68" y1="425" x2="68" y2="462" class="stc-spg-l"/>
  <text x="155" y="446" class="stc-spg-s" font-size="10">CAL SCH ON INT REF</text>
  <text x="76" y="492" class="stc-spg-s" font-size="11">INPUT</text><text x="188" y="492" class="stc-spg-s" font-size="11">CORRECT</text>
  <polyline points="20,514 20,505 32,505" class="stc-spg-l"/><text x="66" y="509" class="stc-spg-s" font-size="10">VIDEO</text><polyline points="100,505 112,505 112,514" class="stc-spg-l"/>
  <polyline points="122,514 122,505 134,505" class="stc-spg-l"/><text x="156" y="509" class="stc-spg-s" font-size="10">SCH</text><polyline points="178,505 190,505 190,514" class="stc-spg-l"/>
  <text x="224" y="509" class="stc-spg-s" font-size="10">INT</text>
  <text x="34" y="532" class="stc-spg-s" font-size="9">PRES</text><text x="72" y="532" class="stc-spg-s" font-size="9">CLR</text>${star(108, 529)}${star(154, 529)}
  <text x="188" y="532" class="stc-spg-s" font-size="9">LCKD</text><text x="224" y="532" class="stc-spg-s" font-size="9">REF</text>
  ${lamp(34, 566, 'pres')}${lamp(72, 566, 'clr')}${lamp(108, 566, 'sch')}${lamp(154, 566, 'fix')}${lamp(188, 566, 'lckd')}${lamp(224, 566, 'int')}
</svg>`;

const LEVELS_FACE = `<svg viewBox="0 0 280 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N levels and color black">
  <defs>${blue('stcSpgB')}</defs>
  <rect width="280" height="640" rx="4" fill="url(#stcSpgB)" stroke="#0f2b42" stroke-width="2"/>
  <text x="72" y="64" class="stc-spg-s" font-size="11">SC LEVEL</text>${pot(72, 88)}
  <text x="200" y="56" class="stc-spg-s" font-size="10.5">PULSE</text><text x="200" y="69" class="stc-spg-s" font-size="10.5">OUTPUTS LEVEL</text>${pot(200, 88)}
  <text x="72" y="132" class="stc-spg-s" font-size="10">GENLOCK V BL WIDTH</text><polyline points="72,140 72,156 96,156" class="stc-spg-l"/>
  <text x="132" y="148" class="stc-spg-s" font-size="9.5">1 2 3</text>
  ${dip(104, 152, 56, [110, 126, 142], [false, false, true], 12, 8)}
  <polyline points="116,180 116,190 148,190 148,180" class="stc-spg-l"/><line x1="132" y1="180" x2="132" y2="190" class="stc-spg-l"/>
  <polyline points="174,142 174,164 188,164" class="stc-spg-l"/><text x="194" y="162" class="stc-spg-s stc-spg-start" font-size="9.5">DELETE</text><text x="194" y="174" class="stc-spg-s stc-spg-start" font-size="9.5">AUTO KILL</text>${pot(252, 166)}
  <polyline points="18,228 18,214 78,214" class="stc-spg-l"/><text x="140" y="218" class="stc-spg-s" font-size="11.5">COLOR BLACK OUTPUT</text><polyline points="202,214 262,214 262,228" class="stc-spg-l"/>
  <polyline points="22,250 22,242 42,242" class="stc-spg-l"/><text x="72" y="246" class="stc-spg-s" font-size="10">REF BURST</text><polyline points="102,242 122,242 122,250" class="stc-spg-l"/>
  <text x="45" y="268" class="stc-spg-s" font-size="9">POSN</text><text x="100" y="268" class="stc-spg-s" font-size="9">WIDTH</text>${pot(45, 290)}${pot(100, 290)}
  <polyline points="154,250 154,242 178,242" class="stc-spg-l"/><text x="204" y="246" class="stc-spg-s" font-size="10">SYNC</text><polyline points="230,242 254,242 254,250" class="stc-spg-l"/>
  <text x="176" y="268" class="stc-spg-s" font-size="9">POSN</text><text x="232" y="268" class="stc-spg-s" font-size="9">WIDTH</text>${pot(176, 290)}${pot(232, 290)}
  <polyline points="22,334 22,326 48,326" class="stc-spg-l"/><text x="72" y="330" class="stc-spg-s" font-size="10">BLKG</text><polyline points="96,326 122,326 122,334" class="stc-spg-l"/>
  <text x="45" y="352" class="stc-spg-s" font-size="9">POSN</text><text x="100" y="352" class="stc-spg-s" font-size="9">WIDTH</text>${pot(45, 374)}${pot(100, 374)}
  <text x="176" y="342" class="stc-spg-s" font-size="9">SETUP</text><text x="176" y="352" class="stc-spg-s" font-size="9">LEVEL</text>${pot(176, 374)}
  <text x="218" y="342" class="stc-spg-s" font-size="9">SYNC</text><text x="218" y="352" class="stc-spg-s" font-size="9">LEVEL</text>${pot(218, 374)}
  <text x="256" y="342" class="stc-spg-s" font-size="9">BURST</text><text x="256" y="352" class="stc-spg-s" font-size="9">LEVEL</text>${pot(256, 374)}
</svg>`;

const screw = (across: number, down: number) => `<g transform="translate(${across} ${down})"><circle r="7" fill="#8b96a0" stroke="#48535c" stroke-width="1.1"/><rect x="-2.2" y="-2.2" width="4.4" height="4.4" fill="#323b42" transform="rotate(25)"/></g>`;
const IDENTITY_FACE = `<svg viewBox="0 0 260 640" preserveAspectRatio="xMidYMid meet" role="img" aria-label="SPG-120N sync pulse generator">
  <defs>${blue('stcSpgC')}</defs>
  <rect width="260" height="640" rx="4" fill="url(#stcSpgC)" stroke="#0f2b42" stroke-width="2"/>
  <g transform="translate(130 260)"><text class="stc-spg-t" font-size="26">SPG-120N</text><text y="22" class="stc-spg-s" font-size="12">SYNC PULSE GENERATOR</text></g>
  ${screw(95, 540)}${screw(155, 540)}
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

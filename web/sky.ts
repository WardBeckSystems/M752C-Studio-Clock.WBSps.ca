/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The colour of the sky behind the hands of each analog LEITCH (Leitch Technology) clock, by the hour in the city that clock keeps: dawn
 * peach into gold, day sky blue, a gold mark at noon, deep blue into burnt orange for the afternoon and dusk, indigo at
 * night. At night the black hands and figures turn white (clocks.css .stc-night).
 *
 * Why: user, 2026-12-29: "include this in the back ground of the leitch clocks" (the solar colour palette), "night time
 * should invert the black to white hours and minute hands".
 *
 * Used by: index.ts, each frame.
 */
import { wall, zoneOf } from './zone';

/** The colour at an hour of the day; between two hours the colours blend. */
const STOPS: [number, string][] = [
  [0, '#0f172a'], [4.5, '#1a2340'], [5, '#f4a261'], [8, '#ffe082'], [9, '#87ceeb'], [11.5, '#fff8dc'], [12, '#ffd54f'],
  [13, '#4a90e2'], [17, '#4a90e2'], [19, '#e76f51'], [20, '#1a2340'], [24, '#0f172a'],
];
/** Night runs from this hour to the next morning's. */
const NIGHT_FROM = 19, NIGHT_TO = 5;

/** Gives the colour of the sky at `hour` (0 … 24, fractions allowed). */
export function skyAt(hour: number): string {
  const next = Math.max(1, STOPS.findIndex(([stop]) => stop > hour));
  const [from, to] = [STOPS[next - 1]!, STOPS[next] ?? STOPS[STOPS.length - 1]!];
  const share = (hour - from[0]) / (to[0] - from[0] || 1);
  const part = (colour: string, place: number) => parseInt(colour.slice(1 + place * 2, 3 + place * 2), 16);
  return `#${[0, 1, 2].map((place) => Math.round(part(from[1], place) + (part(to[1], place) - part(from[1], place)) * share).toString(16).padStart(2, '0')).join('')}`;
}

/** Sets the sky of every clock module in `root` for time `now`. A clock without a city of its own keeps its own zone. */
export function paintSkies(root: Element, now = Date.now()): void {
  root.querySelectorAll<HTMLElement>('.stc-mod[data-stc]').forEach((module) => {
    const { hours, minutes } = wall(module.dataset.stcSky ?? zoneOf(module.dataset.stc!), now);
    const hour = hours + minutes / 60, colour = skyAt(hour), night = hour >= NIGHT_FROM || hour < NIGHT_TO;
    if (module.style.getPropertyValue('--stc-sky') !== colour) module.style.setProperty('--stc-sky', colour);
    if (module.classList.contains('stc-night') !== night) module.classList.toggle('stc-night', night);
  });
}

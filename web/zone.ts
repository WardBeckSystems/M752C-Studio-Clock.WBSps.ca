/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The time of day of each clock face: its zone, the zone's short name, and the wall clock in it.
 *
 * Why: each M752C face shows the time of its own zone (user, 2026-12-17: both start on local time, `EST`). A touch on
 * the zone name steps the zone round the list. Why a separate file: the LED, the analog and the desk faces read the
 * same time.
 */

/** The zones a face steps through: this computer's own first, then UTC and the broadcast centres. */
export const ZONES = ['local', 'UTC', 'America/Toronto', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Halifax', 'America/St_Johns', 'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Moscow', 'Africa/Johannesburg', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Hong_Kong', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney'];
/** Gives the city a zone is named for, as written on a tape: NEW YORK, HONG KONG; LOCAL, UTC (Coordinated Universal Time). */
export const cityOf = (zone: string): string => (zone === 'local' ? 'LOCAL' : zone === 'UTC' ? 'UTC' : (zone.split('/').pop() ?? zone).replace(/_/g, ' ').toUpperCase());

/** The key in localStorage of the zone of face `id`. Why: each face keeps its zone for the next visit. */
const keyOf = (id: string) => `xtm.clock.${id}.zone`;
/** Gives the zone of face `id` (`fallback`, local unless said, until one is picked). */
export function zoneOf(id: string, fallback = 'local'): string {
  try { const zone = localStorage.getItem(keyOf(id)); if (zone && ZONES.includes(zone)) return zone; } catch { /* storage blocked */ }
  return fallback;
}
/** Steps face `id` to the next zone and keeps it. Why: the touch on the zone name. */
export function nextZone(id: string, fallback = 'local'): string {
  const zone = ZONES[(ZONES.indexOf(zoneOf(id, fallback)) + 1) % ZONES.length]!;
  try { localStorage.setItem(keyOf(id), zone); } catch { /* storage blocked */ }
  offsets.delete(zone);
  return zone;
}

/** The offset of each zone from UTC in milliseconds, and when it was worked out. Why: the `Intl` time-zone formatter is slow; a frame reads the cache. */
const offsets = new Map<string, { offsetMilliseconds: number; at: number; name: string }>();
/** Works out the offset and the short name of zone `zone` now. Why: summer time moves both; each half minute is enough. */
function offsetOf(zone: string, now: number): { offsetMilliseconds: number; name: string } {
  const cached = offsets.get(zone);
  if (cached && now - cached.at < 30_000) return cached;
  const timeZone = zone === 'local' ? undefined : zone;
  let offsetMilliseconds = -new Date(now).getTimezoneOffset() * 60_000, name = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' }).formatToParts(new Date(now));
    const partNumber = (type: string) => +(parts.find((part) => part.type === type)?.value ?? 0);
    if (timeZone) offsetMilliseconds = Date.UTC(partNumber('year'), partNumber('month') - 1, partNumber('day'), partNumber('hour'), partNumber('minute'), partNumber('second')) - (now - (now % 1000));
    name = parts.find((part) => part.type === 'timeZoneName')?.value ?? '';
  } catch { /* an old browser: the local zone */ }
  const offset = { offsetMilliseconds, at: now, name: (name || (timeZone ?? 'LOCAL')).replace(/^GMT$/, 'UTC').toUpperCase() };
  offsets.set(zone, offset);
  return offset;
}

/** The time of day in a zone: hours 0-23, minutes, seconds and the milliseconds of the second; the zone's short name. */
export interface Wall { hours: number; minutes: number; seconds: number; milliseconds: number; name: string }
/** Gives the wall clock of zone `zone` now. Why: every face draws from it, each frame. */
export function wall(zone: string, now = Date.now()): Wall {
  const offset = offsetOf(zone, now);
  const dayMilliseconds = (((now + offset.offsetMilliseconds) % 86_400_000) + 86_400_000) % 86_400_000;
  return { hours: Math.floor(dayMilliseconds / 3_600_000), minutes: Math.floor(dayMilliseconds / 60_000) % 60, seconds: Math.floor(dayMilliseconds / 1000) % 60, milliseconds: dayMilliseconds % 1000, name: offset.name };
}

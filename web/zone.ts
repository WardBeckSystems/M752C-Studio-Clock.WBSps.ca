/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The time of day of each clock face: its zone, the zone's short name, and the wall clock in it.
 *
 * Why: each M752C face shows the time of its own zone (user, 2026-12-17: both start on local time, "EST"). A touch on
 * the zone name steps the zone round the list. Why a separate file: the LED, the analog and the desk faces read the
 * same time.
 */

/** The zones a face steps through: this computer's own first, then UTC and the broadcast centres. */
export const ZONES = ['local', 'UTC', 'America/Toronto', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Halifax', 'America/St_Johns', 'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Moscow', 'Africa/Johannesburg', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Hong_Kong', 'Asia/Shanghai', 'Asia/Tokyo', 'Australia/Sydney'];
/** Gives the city a zone is named for, as written on a tape: NEW YORK, HONG KONG; LOCAL, UTC. */
export const cityOf = (z: string): string => (z === 'local' ? 'LOCAL' : z === 'UTC' ? 'UTC' : (z.split('/').pop() ?? z).replace(/_/g, ' ').toUpperCase());

/** The key in localStorage of the zone of face `id`. Why: each face keeps its zone for the next visit. */
const keyOf = (id: string) => `xtm.clock.${id}.zone`;
/** Gives the zone of face `id` (`dflt`, local unless said, until one is picked). */
export function zoneOf(id: string, dflt = 'local'): string {
  try { const z = localStorage.getItem(keyOf(id)); if (z && ZONES.includes(z)) return z; } catch { /* storage blocked */ }
  return dflt;
}
/** Steps face `id` to the next zone and keeps it. Why: the touch on the zone name. */
export function nextZone(id: string, dflt = 'local'): string {
  const z = ZONES[(ZONES.indexOf(zoneOf(id, dflt)) + 1) % ZONES.length]!;
  try { localStorage.setItem(keyOf(id), z); } catch { /* storage blocked */ }
  offsets.delete(z);
  return z;
}

/** The offset of each zone from UTC in ms, and when it was worked out. Why: Intl is slow; a frame reads the cache. */
const offsets = new Map<string, { ms: number; at: number; name: string }>();
/** Works out the offset and the short name of zone `z` now. Why: summer time moves both; each half minute is enough. */
function offsetOf(z: string, now: number): { ms: number; name: string } {
  const c = offsets.get(z);
  if (c && now - c.at < 30_000) return c;
  const tz = z === 'local' ? undefined : z;
  let ms = -new Date(now).getTimezoneOffset() * 60_000, name = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', timeZoneName: 'short' }).formatToParts(new Date(now));
    const n = (t: string) => +(parts.find((p) => p.type === t)?.value ?? 0);
    if (tz) ms = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - (now - (now % 1000));
    name = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  } catch { /* an old browser: the local zone */ }
  const v = { ms, at: now, name: (name || (tz ?? 'LOCAL')).replace(/^GMT$/, 'UTC').toUpperCase() };
  offsets.set(z, v);
  return v;
}

/** The time of day in a zone: hours 0-23, minutes, seconds and the ms of the second; the zone's short name. */
export interface Wall { h: number; m: number; s: number; ms: number; name: string }
/** Gives the wall clock of zone `z` now. Why: every face draws from it, each frame. */
export function wall(z: string, now = Date.now()): Wall {
  const o = offsetOf(z, now);
  const t = (((now + o.ms) % 86_400_000) + 86_400_000) % 86_400_000;
  return { h: Math.floor(t / 3_600_000), m: Math.floor(t / 60_000) % 60, s: Math.floor(t / 1000) % 60, ms: t % 1000, name: o.name };
}

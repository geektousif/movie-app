import type { WatchEvent } from '@/domain/types';

const TZ = 'Asia/Kolkata';
let n = 0;
const mk = (
  mediaId: string,
  watchedAt: string,
  season: number | null = null,
  episode: number | null = null,
): WatchEvent => ({ id: `e${++n}`, mediaId, season, episode, watchedAt, tz: TZ });
const eps = (
  mediaId: string,
  season: number,
  from: number,
  to: number,
  day0: string,
): WatchEvent[] =>
  Array.from({ length: to - from + 1 }, (_, i) => {
    const d = new Date(day0);
    d.setUTCDate(d.getUTCDate() + i * 2);
    return mk(mediaId, d.toISOString(), season, from + i);
  });

export const events: WatchEvent[] = [
  ...eps('m_hollow_season', 1, 1, 8, '2026-09-01T19:30:00Z'),
  ...eps('m_hollow_season', 2, 1, 3, '2026-11-05T19:30:00Z'),
  ...eps('m_saltwater_hymns', 1, 1, 10, '2026-03-02T20:00:00Z'),
  ...eps('m_paper_cranes', 1, 1, 2, '2026-11-10T18:00:00Z'),
  mk('m_lanterns', '2026-01-18T21:00:00Z'),
  mk('m_salt_orchard', '2026-03-29T20:30:00Z'),
  mk('m_glass_meridian', '2026-05-31T18:45:00Z'), // late evening in IST: June 1 local
  mk('m_long_dusk', '2026-06-14T19:00:00Z'),
  mk('m_quiet_arithmetic', '2026-08-23T17:30:00Z'),
  mk('m_night_ferry', '2026-11-09T20:10:00Z'),
];

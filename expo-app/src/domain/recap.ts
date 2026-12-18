import { localParts } from './dates';
import { seriesProgress } from './progress';
import type { HistoryItem, LibraryItem, Media, Recap } from './types';

/** Yearly stats, derived only from watch events (plus ratings). Months use the user's time zone. */
export function recap(
  year: number,
  history: HistoryItem[],
  entries: LibraryItem[],
  tz: string,
): Recap {
  const inYear = history.filter((h) => localParts(h.event.watchedAt, tz).year === year);
  const byMonth = Array<number>(12).fill(0);
  const titles = new Map<string, Media>();
  const seenEpisodes = new Set<string>();
  let films = 0;
  let minutes = 0;

  for (const h of inYear) {
    byMonth[localParts(h.event.watchedAt, tz).month - 1]! += 1;
    titles.set(h.media.id, h.media);
    if (h.media.type === 'movie') {
      films += 1;
      minutes += h.media.runtimeMin;
    } else {
      const key = `${h.media.id}:${h.event.season}:${h.event.episode}`;
      if (!seenEpisodes.has(key)) {
        seenEpisodes.add(key);
        minutes += h.media.runtimeMin;
      }
    }
  }

  // A series counts as finished in the year of its last episode, once every episode is watched.
  const seriesIds = new Set(
    history.filter((h) => h.media.type === 'series').map((h) => h.media.id),
  );
  let seriesFinished = 0;
  for (const id of seriesIds) {
    const mine = history.filter((h) => h.media.id === id);
    const media = mine[0]!.media;
    if (
      seriesProgress(
        media,
        mine.map((h) => h.event),
      ).fraction < 1
    )
      continue;
    const last = mine
      .map((h) => h.event.watchedAt)
      .sort()
      .at(-1)!;
    if (localParts(last, tz).year === year) seriesFinished += 1;
  }

  const counts = new Map<string, number>();
  for (const m of titles.values())
    for (const g of m.genres) counts.set(g, (counts.get(g) ?? 0) + 1);
  const totalGenres = [...counts.values()].reduce((a, b) => a + b, 0);
  const genres = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([genre, count]) => ({ genre, count, share: totalGenres ? count / totalGenres : 0 }));

  const topRated = entries
    .filter((e) => e.rating !== null && titles.has(e.mediaId))
    .sort((a, b) => b.rating! - a.rating! || a.media.title.localeCompare(b.media.title))
    .slice(0, 5)
    .map((e) => ({ media: e.media, rating: e.rating! }));

  return {
    year,
    films,
    seriesFinished,
    episodes: seenEpisodes.size,
    hours: Math.round(minutes / 60),
    byMonth,
    genres,
    topRated,
  };
}

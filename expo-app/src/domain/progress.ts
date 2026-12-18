import type { Media, WatchEvent } from './types';

export interface SeriesProgress {
  watched: number;
  total: number;
  fraction: number;
  next: { season: number; episode: number } | null;
}

/** Derive series progress from watch events (duplicates from rewatches count once). */
export function seriesProgress(media: Media, events: WatchEvent[]): SeriesProgress {
  const seasons = media.seasons ?? [];
  const seen = new Set(
    events
      .filter((e) => e.mediaId === media.id && e.season !== null && e.episode !== null)
      .map((e) => `${e.season}:${e.episode}`),
  );
  const total = seasons.reduce((n, s) => n + s.episodes, 0);
  let watched = 0;
  let next: SeriesProgress['next'] = null;
  for (const s of seasons) {
    for (let ep = 1; ep <= s.episodes; ep++) {
      if (seen.has(`${s.season}:${ep}`)) watched++;
      else if (!next) next = { season: s.season, episode: ep };
    }
  }
  return { watched, total, fraction: total === 0 ? 0 : watched / total, next };
}

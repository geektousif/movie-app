import { events, media } from '@/data/mock';
import { seriesProgress } from './progress';

describe('seriesProgress', () => {
  const hollow = media.find((m) => m.id === 'm_hollow_season')!;

  it('counts watched episodes and finds the next one', () => {
    const p = seriesProgress(hollow, events);
    expect(p.watched).toBe(11);
    expect(p.total).toBe(16);
    expect(p.next).toEqual({ season: 2, episode: 4 });
  });

  it('ignores duplicate rewatch events', () => {
    const dup = [...events, { ...events.find((e) => e.mediaId === hollow.id)!, id: 'dup' }];
    expect(seriesProgress(hollow, dup).watched).toBe(11);
  });

  it('is complete with no next episode when everything is watched', () => {
    const all = (hollow.seasons ?? []).flatMap((s) =>
      Array.from({ length: s.episodes }, (_, i) => ({
        id: `x${s.season}${i}`,
        mediaId: hollow.id,
        season: s.season,
        episode: i + 1,
        watchedAt: '2026-01-01T00:00:00Z',
        tz: 'UTC',
      })),
    );
    const p = seriesProgress(hollow, all);
    expect(p.fraction).toBe(1);
    expect(p.next).toBeNull();
  });
});

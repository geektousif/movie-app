import { events, library, media } from '@/data/mock';
import { groupByMonth } from './history';
import { recap } from './recap';
import type { HistoryItem, LibraryItem } from './types';

const byId = new Map(media.map((m) => [m.id, m]));
const history: HistoryItem[] = events.map((event) => ({ event, media: byId.get(event.mediaId)! }));
const entries: LibraryItem[] = library.map((e) => ({ ...e, media: byId.get(e.mediaId)! }));
const TZ = 'Asia/Kolkata';

describe('recap', () => {
  const r = recap(2026, history, entries, TZ);

  it('counts films, episodes and finished series', () => {
    expect(r.films).toBe(6);
    expect(r.episodes).toBe(8 + 3 + 10 + 2);
    expect(r.seriesFinished).toBe(1); // Saltwater Hymns; Hollow Season is still in progress
  });

  it('places a late-evening UTC watch in the next month in the user time zone', () => {
    // Glass Meridian: 2026-05-31T18:45Z is 00:15 on 1 June in Asia/Kolkata
    expect(r.byMonth[4]).toBe(0);
    expect(r.byMonth[5]).toBe(2); // Glass Meridian + The Long Dusk
    expect(recap(2026, history, entries, 'UTC').byMonth[4]).toBe(1);
  });

  it('ranks top rated titles from the year', () => {
    expect(r.topRated[0]?.media.id).toBe('m_long_dusk');
    expect(r.topRated[0]?.rating).toBe(5);
  });

  it('returns zeros for a year with no activity', () => {
    const empty = recap(2019, history, entries, TZ);
    expect(empty.films + empty.episodes + empty.hours).toBe(0);
    expect(empty.byMonth.every((n) => n === 0)).toBe(true);
  });
});

describe('groupByMonth', () => {
  it('groups newest first by local month', () => {
    const sections = groupByMonth(history, TZ);
    expect(sections[0]?.key).toBe('2026-11');
    const june = sections.find((s) => s.key === '2026-06');
    expect(june?.data.map((d) => d.media.id)).toContain('m_glass_meridian');
  });
});

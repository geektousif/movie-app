import { mockRepo } from './repository';
import { resetMock } from './store';

beforeEach(() => resetMock());

describe('mock repository', () => {
  it('marks an episode watched once and keeps the entry in sync', async () => {
    const before = (await mockRepo.events.list()).length;
    await mockRepo.events.add([{ mediaId: 'm_hollow_season', season: 2, episode: 4 }]);
    await mockRepo.events.add([{ mediaId: 'm_hollow_season', season: 2, episode: 4 }]); // idempotent
    expect((await mockRepo.events.list()).length).toBe(before + 1);
  });

  it('finishes a series when the last episode is watched', async () => {
    const refs = [4, 5, 6, 7, 8].map((episode) => ({
      mediaId: 'm_hollow_season',
      season: 2,
      episode,
    }));
    await mockRepo.events.add(refs);
    const entry = (await mockRepo.library.entries()).find((e) => e.mediaId === 'm_hollow_season');
    expect(entry?.status).toBe('finished');
    await mockRepo.events.remove(refs[0]!);
    const again = (await mockRepo.library.entries()).find((e) => e.mediaId === 'm_hollow_season');
    expect(again?.status).toBe('watching');
  });

  it('records a watch event when a movie is marked finished', async () => {
    await mockRepo.library.upsert('m_amber_static', { status: 'finished' });
    const history = await mockRepo.events.history();
    expect(history.some((h) => h.media.id === 'm_amber_static')).toBe(true);
  });

  it('removing a title removes its history', async () => {
    await mockRepo.library.remove('m_lanterns');
    expect((await mockRepo.events.history()).some((h) => h.media.id === 'm_lanterns')).toBe(false);
  });

  it('adds to the watchlist when a recommendation is accepted', async () => {
    await mockRepo.recs.respond('r1', 'added', 'Thanks!');
    const item = (await mockRepo.library.entries()).find((e) => e.mediaId === 'm_quiet_machinery');
    expect(item?.status).toBe('want');
    const rec = (await mockRepo.recs.list()).find((r) => r.id === 'r1');
    expect(rec?.status).toBe('added');
    expect(rec?.reply).toBe('Thanks!');
  });

  it('accepting a friend request creates a friendship', async () => {
    await mockRepo.social.respondRequest('q1', true);
    expect((await mockRepo.social.friends()).some((f) => f.id === 'u_noor')).toBe(true);
  });

  it('rejects bad credentials', async () => {
    await expect(mockRepo.auth.login('nope', '123')).rejects.toThrow('Invalid email or password');
  });
});

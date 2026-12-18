import { seriesProgress } from '@/domain/progress';
import { recap } from '@/domain/recap';
import type {
  ActivityItem,
  Friend,
  HistoryItem,
  LibraryItem,
  Media,
  PersonResult,
  RecItem,
  Relation,
  Session,
  User,
  UserList,
  WatchEvent,
} from '@/domain/types';
import type { Repo } from '../repositories/types';
import { catalogue, friends, me, strangers } from './index';
import { resetMock, useMockStore, type StoredList } from './store';

const wait = (ms = 220) => new Promise<void>((r) => setTimeout(r, ms));
const nowIso = () => new Date().toISOString();
const get = () => useMockStore.getState();
const set = useMockStore.setState;

const mediaOf = (id: string): Media => {
  const m = catalogue.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown media ${id}`);
  return m;
};
const everyone: Friend[] = [me, ...friends, ...strangers];
const userOf = (id: string): Friend => everyone.find((u) => u.id === id) ?? me;

const withMedia = (): LibraryItem[] =>
  get().entries.map((e) => ({ ...e, media: mediaOf(e.mediaId) }));
const eventsFor = (mediaId: string) => get().events.filter((e) => e.mediaId === mediaId);

function toList(l: StoredList): UserList {
  return { ...l, items: l.items.map((i) => ({ ...i, media: mediaOf(i.mediaId) })) };
}

/** Keep the entry status consistent with the events (series only). */
function syncSeriesStatus(mediaId: string) {
  const media = mediaOf(mediaId);
  if (media.type !== 'series') return;
  const fraction = seriesProgress(media, eventsFor(mediaId)).fraction;
  const exists = get().entries.some((e) => e.mediaId === mediaId);
  set((s) => {
    if (!exists && fraction > 0) {
      return {
        entries: [
          ...s.entries,
          {
            mediaId,
            status: fraction >= 1 ? 'finished' : 'watching',
            rating: null,
            note: '',
            addedAt: nowIso(),
          },
        ],
      };
    }
    return {
      entries: s.entries.map((e) => {
        if (e.mediaId !== mediaId || e.status === 'dropped') return e;
        if (fraction >= 1) return { ...e, status: 'finished' };
        if (fraction > 0) return { ...e, status: 'watching' };
        return e;
      }),
    };
  });
}

function check(email: string, password: string) {
  if (!email.includes('@') || password.length < 6) throw new Error('Invalid email or password');
}
function sessionFor(user: Partial<User>): Session {
  return {
    token: 'mock-token',
    user: {
      id: me.id,
      name: user.name ?? me.name,
      handle: me.handle,
      email: user.email ?? 'mira@example.com',
      color: me.color,
    },
  };
}

export const mockRepo: Repo = {
  auth: {
    async login(email, password) {
      await wait();
      check(email, password);
      return sessionFor({ email });
    },
    async register(name, email, password) {
      await wait();
      check(email, password);
      if (!name.trim()) throw new Error('Name is required');
      return sessionFor({ name: name.trim(), email });
    },
    async logout() {
      await wait(60);
    },
    async deleteAccount() {
      await wait();
      resetMock();
    },
  },

  catalogue: {
    async search({ query, type, genre }) {
      await wait(180);
      const q = query.trim().toLowerCase();
      const inLibrary = new Set(get().entries.map((e) => e.mediaId));
      return catalogue
        .filter((m) => (type === 'all' || m.type === type) && (!genre || m.genres.includes(genre)))
        .filter((m) =>
          q
            ? [m.title, m.director, ...m.genres].some((f) => f.toLowerCase().includes(q))
            : !inLibrary.has(m.id),
        )
        .slice(0, 30);
    },
    async media(id) {
      await wait(80);
      return mediaOf(id);
    },
  },

  library: {
    async entries() {
      await wait();
      return withMedia();
    },
    async upsert(mediaId, patch) {
      await wait(120);
      const media = mediaOf(mediaId);
      const existing = get().entries.find((e) => e.mediaId === mediaId);
      const status =
        patch.status ??
        existing?.status ??
        (patch.rating != null && media.type === 'movie' ? 'finished' : 'want');
      const entry = {
        mediaId,
        status,
        rating: patch.rating !== undefined ? patch.rating : (existing?.rating ?? null),
        note: patch.note ?? existing?.note ?? '',
        addedAt: existing?.addedAt ?? nowIso(),
      };
      set((s) => {
        let evs = s.events;
        let seq = s.seq;
        if (
          media.type === 'movie' &&
          status === 'finished' &&
          !evs.some((e) => e.mediaId === mediaId)
        ) {
          evs = [
            ...evs,
            {
              id: `e${seq++}`,
              mediaId,
              season: null,
              episode: null,
              watchedAt: nowIso(),
              tz: s.settings.tz,
            },
          ];
        }
        return {
          events: evs,
          seq,
          entries: existing
            ? s.entries.map((e) => (e.mediaId === mediaId ? entry : e))
            : [...s.entries, entry],
        };
      });
      return { ...entry, media };
    },
    async remove(mediaId) {
      await wait(120);
      set((s) => ({
        entries: s.entries.filter((e) => e.mediaId !== mediaId),
        events: s.events.filter((e) => e.mediaId !== mediaId),
      }));
    },
  },

  events: {
    async list() {
      await wait(120);
      return get().events;
    },
    async history() {
      await wait(150);
      return get().events.map((event): HistoryItem => ({ event, media: mediaOf(event.mediaId) }));
    },
    async add(refs) {
      await wait(100);
      const created: WatchEvent[] = [];
      set((s) => {
        let seq = s.seq;
        const next = [...s.events];
        for (const r of refs) {
          const season = 'season' in r ? r.season : null;
          const episode = 'episode' in r ? r.episode : null;
          if (
            next.some(
              (e) => e.mediaId === r.mediaId && e.season === season && e.episode === episode,
            )
          )
            continue;
          const ev: WatchEvent = {
            id: `e${seq++}`,
            mediaId: r.mediaId,
            season,
            episode,
            watchedAt: nowIso(),
            tz: s.settings.tz,
          };
          next.push(ev);
          created.push(ev);
        }
        return { events: next, seq };
      });
      for (const id of new Set(refs.map((r) => r.mediaId))) syncSeriesStatus(id);
      return created;
    },
    async remove(ref) {
      await wait(100);
      set((s) => ({
        events: s.events.filter(
          (e) =>
            !(e.mediaId === ref.mediaId && e.season === ref.season && e.episode === ref.episode),
        ),
      }));
      syncSeriesStatus(ref.mediaId);
    },
  },

  lists: {
    async list() {
      await wait();
      return get().lists.map(toList);
    },
    async create(input) {
      await wait(120);
      const list: StoredList = { id: `l${get().seq}`, ...input, createdAt: nowIso(), items: [] };
      set((s) => ({ lists: [...s.lists, list], seq: s.seq + 1 }));
      return toList(list);
    },
    async update(id, patch) {
      await wait(100);
      set((s) => ({ lists: s.lists.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
      return toList(get().lists.find((l) => l.id === id)!);
    },
    async setItems(id, items) {
      await wait(100);
      set((s) => ({ lists: s.lists.map((l) => (l.id === id ? { ...l, items } : l)) }));
      return toList(get().lists.find((l) => l.id === id)!);
    },
    async remove(id) {
      await wait(100);
      set((s) => ({ lists: s.lists.filter((l) => l.id !== id) }));
    },
  },

  social: {
    async friends() {
      await wait();
      return get().friendIds.map(userOf);
    },
    async people(query) {
      await wait(180);
      const q = query.trim().toLowerCase();
      if (!q) return [];
      const { friendIds, requests } = get();
      return [...friends, ...strangers]
        .filter((u) => u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q))
        .map((user): PersonResult => {
          let relation: Relation = 'none';
          if (friendIds.includes(user.id)) relation = 'friend';
          else {
            const r = requests.find(
              (x) => x.status === 'pending' && (x.fromId === user.id || x.toId === user.id),
            );
            if (r) relation = r.fromId === me.id ? 'pending_out' : 'pending_in';
          }
          return { user, relation };
        });
    },
    async requests() {
      await wait(120);
      return get()
        .requests.filter((r) => r.status === 'pending')
        .map((r) => ({ ...r, from: userOf(r.fromId), to: userOf(r.toId) }));
    },
    async sendRequest(userId) {
      await wait(120);
      set((s) => ({
        requests: [
          ...s.requests,
          { id: `q${s.seq}`, fromId: me.id, toId: userId, status: 'pending', sentAt: nowIso() },
        ],
        seq: s.seq + 1,
      }));
    },
    async respondRequest(id, accept) {
      await wait(120);
      const req = get().requests.find((r) => r.id === id);
      if (!req) return;
      set((s) => ({
        requests: s.requests.map((r) =>
          r.id === id ? { ...r, status: accept ? 'accepted' : 'declined' } : r,
        ),
        friendIds: accept
          ? [...s.friendIds, req.fromId === me.id ? req.toId : req.fromId]
          : s.friendIds,
      }));
    },
    async activity(friendId) {
      await wait(150);
      const seedNum = [...friendId].reduce((a, c) => a + c.charCodeAt(0), 0);
      const kinds: ActivityItem['kind'][] = ['finished', 'rated', 'started', 'finished'];
      return kinds.map((kind, i): ActivityItem => ({
        media: catalogue[(seedNum + i * 5) % catalogue.length]!,
        kind,
        rating: kind === 'rated' ? 4 : undefined,
        at: new Date(Date.UTC(2026, 10, 13 - i * 3, 18, 0)).toISOString(),
      }));
    },
  },

  recs: {
    async list() {
      await wait();
      return get()
        .recs.map((r): RecItem => ({
          ...r,
          media: mediaOf(r.mediaId),
          from: userOf(r.fromId),
          to: userOf(r.toId),
        }))
        .sort((a, b) => b.sentAt.localeCompare(a.sentAt));
    },
    async send(toIds, mediaId, message) {
      await wait(150);
      set((s) => ({
        recs: [
          ...s.recs,
          ...toIds.map((toId, i) => ({
            id: `r${s.seq + i}`,
            fromId: me.id,
            toId,
            mediaId,
            message,
            status: 'sent' as const,
            sentAt: nowIso(),
          })),
        ],
        seq: s.seq + toIds.length,
      }));
    },
    async respond(id, status, reply) {
      await wait(120);
      const rec = get().recs.find((r) => r.id === id);
      if (!rec) return;
      set((s) => ({
        recs: s.recs.map((r) => (r.id === id ? { ...r, status, reply: reply || undefined } : r)),
      }));
      if (status === 'added' && !get().entries.some((e) => e.mediaId === rec.mediaId)) {
        await mockRepo.library.upsert(rec.mediaId, { status: 'want' });
      }
    },
  },

  stats: {
    async recap(year) {
      await wait(180);
      const history = get().events.map((event): HistoryItem => ({
        event,
        media: mediaOf(event.mediaId),
      }));
      return recap(year, history, withMedia(), get().settings.tz);
    },
  },

  settings: {
    async get() {
      await wait(60);
      return get().settings;
    },
    async update(patch) {
      await wait(60);
      set((s) => ({ settings: { ...s.settings, ...patch } }));
      return get().settings;
    },
  },
};

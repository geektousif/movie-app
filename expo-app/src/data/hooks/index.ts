import { seriesProgress } from '@/domain/progress';
import type {
  EpisodeRef,
  ListItemInput,
  SearchFilters,
  Settings,
  Visibility,
  WatchEvent,
  WatchStatus,
} from '@/domain/types';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { repo } from '../repositories';
import { useSession } from '../session';

export const keys = {
  library: ['library'] as const,
  events: ['events'] as const,
  history: ['history'] as const,
  recap: (y: number) => ['recap', y] as const,
  lists: ['lists'] as const,
  friends: ['friends'] as const,
  requests: ['requests'] as const,
  recs: ['recs'] as const,
  people: (q: string) => ['people', q] as const,
  search: (f: SearchFilters) => ['search', f] as const,
  media: (id: string) => ['media', id] as const,
  activity: (id: string) => ['activity', id] as const,
  settings: ['settings'] as const,
};

// ---------- queries ----------
export const useLibrary = () =>
  useQuery({ queryKey: keys.library, queryFn: () => repo.library.entries() });
export const useEvents = () =>
  useQuery({ queryKey: keys.events, queryFn: () => repo.events.list() });
export const useHistory = () =>
  useQuery({ queryKey: keys.history, queryFn: () => repo.events.history() });
export const useRecap = (year: number) =>
  useQuery({ queryKey: keys.recap(year), queryFn: () => repo.stats.recap(year) });
export const useLists = () => useQuery({ queryKey: keys.lists, queryFn: () => repo.lists.list() });
export const useFriends = () =>
  useQuery({ queryKey: keys.friends, queryFn: () => repo.social.friends() });
export const useRequests = () =>
  useQuery({ queryKey: keys.requests, queryFn: () => repo.social.requests() });
export const useRecs = () => useQuery({ queryKey: keys.recs, queryFn: () => repo.recs.list() });
export const usePeople = (q: string) =>
  useQuery({
    queryKey: keys.people(q),
    queryFn: () => repo.social.people(q),
    enabled: q.trim().length > 0,
  });
export const useSearch = (f: SearchFilters) =>
  useQuery({
    queryKey: keys.search(f),
    queryFn: () => repo.catalogue.search(f),
    placeholderData: (prev) => prev,
  });
export const useMedia = (id: string) =>
  useQuery({ queryKey: keys.media(id), queryFn: () => repo.catalogue.media(id) });
export const useActivity = (id: string) =>
  useQuery({ queryKey: keys.activity(id), queryFn: () => repo.social.activity(id) });
export const useSettings = () =>
  useQuery({ queryKey: keys.settings, queryFn: () => repo.settings.get() });

// ---------- helpers ----------
const refreshTracking = (qc: QueryClient) =>
  Promise.all(
    [keys.library, keys.events, keys.history, ['recap'] as const].map((queryKey) =>
      qc.invalidateQueries({ queryKey }),
    ),
  );

// ---------- library ----------
export function useUpsertEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      mediaId: string;
      status?: WatchStatus;
      rating?: number | null;
      note?: string;
    }) => repo.library.upsert(v.mediaId, { status: v.status, rating: v.rating, note: v.note }),
    onSuccess: () => refreshTracking(qc),
  });
}
export function useRemoveEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (mediaId: string) => repo.library.remove(mediaId),
    onSuccess: () => refreshTracking(qc),
  });
}

// ---------- watch events (optimistic: progress bars move instantly) ----------
export function useMarkWatched() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (refs: EpisodeRef[] | { mediaId: string }[]) => repo.events.add(refs),
    onMutate: async (refs) => {
      await qc.cancelQueries({ queryKey: keys.events });
      const prev = qc.getQueryData<WatchEvent[]>(keys.events);
      const temp: WatchEvent[] = refs.map((r, i) => ({
        id: `tmp${Date.now()}${i}`,
        mediaId: r.mediaId,
        season: 'season' in r ? r.season : null,
        episode: 'episode' in r ? r.episode : null,
        watchedAt: new Date().toISOString(),
        tz: 'UTC',
      }));
      qc.setQueryData<WatchEvent[]>(keys.events, (old) => [...(old ?? []), ...temp]);
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx && qc.setQueryData(keys.events, ctx.prev),
    onSettled: () => refreshTracking(qc),
  });
}
export function useUnmarkWatched() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ref: EpisodeRef) => repo.events.remove(ref),
    onMutate: async (ref) => {
      await qc.cancelQueries({ queryKey: keys.events });
      const prev = qc.getQueryData<WatchEvent[]>(keys.events);
      qc.setQueryData<WatchEvent[]>(keys.events, (old) =>
        (old ?? []).filter(
          (e) =>
            !(e.mediaId === ref.mediaId && e.season === ref.season && e.episode === ref.episode),
        ),
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx && qc.setQueryData(keys.events, ctx.prev),
    onSettled: () => refreshTracking(qc),
  });
}

/** Progress for one series from the cached events (null until loaded). */
export function useSeriesProgress(media: Parameters<typeof seriesProgress>[0] | undefined) {
  const { data } = useEvents();
  return media && data ? seriesProgress(media, data) : null;
}

// ---------- lists ----------
export function useListMutations() {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: keys.lists });
  return {
    create: useMutation({
      mutationFn: (v: { name: string; description: string; visibility: Visibility }) =>
        repo.lists.create(v),
      onSuccess: done,
    }),
    update: useMutation({
      mutationFn: (v: {
        id: string;
        patch: { name?: string; description?: string; visibility?: Visibility };
      }) => repo.lists.update(v.id, v.patch),
      onSuccess: done,
    }),
    setItems: useMutation({
      mutationFn: (v: { id: string; items: ListItemInput[] }) => repo.lists.setItems(v.id, v.items),
      onSuccess: done,
    }),
    remove: useMutation({ mutationFn: (id: string) => repo.lists.remove(id), onSuccess: done }),
  };
}

// ---------- social and recommendations ----------
export function useSocialMutations() {
  const qc = useQueryClient();
  const all = () =>
    Promise.all(
      [keys.friends, keys.requests, ['people']].map((k) => qc.invalidateQueries({ queryKey: k })),
    );
  return {
    sendRequest: useMutation({
      mutationFn: (id: string) => repo.social.sendRequest(id),
      onSuccess: all,
    }),
    respond: useMutation({
      mutationFn: (v: { id: string; accept: boolean }) =>
        repo.social.respondRequest(v.id, v.accept),
      onSuccess: all,
    }),
  };
}
export function useRecMutations() {
  const qc = useQueryClient();
  const done = () =>
    Promise.all([qc.invalidateQueries({ queryKey: keys.recs }), refreshTracking(qc)]);
  return {
    send: useMutation({
      mutationFn: (v: { toIds: string[]; mediaId: string; message: string }) =>
        repo.recs.send(v.toIds, v.mediaId, v.message),
      onSuccess: done,
    }),
    respond: useMutation({
      mutationFn: (v: { id: string; status: 'added' | 'seen' | 'declined'; reply?: string }) =>
        repo.recs.respond(v.id, v.status, v.reply),
      onSuccess: done,
    }),
  };
}

// ---------- settings and account ----------
export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Settings>) => repo.settings.update(patch),
    onSuccess: (data) => qc.setQueryData(keys.settings, data),
  });
}
export function useAuth() {
  const qc = useQueryClient();
  const setSession = useSession((s) => s.setSession);
  return {
    login: useMutation({
      mutationFn: (v: { email: string; password: string }) => repo.auth.login(v.email, v.password),
      onSuccess: (s) => setSession(s),
    }),
    register: useMutation({
      mutationFn: (v: { name: string; email: string; password: string }) =>
        repo.auth.register(v.name, v.email, v.password),
      onSuccess: (s) => setSession(s),
    }),
    logout: async () => {
      await repo.auth.logout().catch(() => {});
      setSession(null);
      qc.clear();
    },
    deleteAccount: async () => {
      await repo.auth.deleteAccount();
      setSession(null);
      qc.clear();
    },
  };
}

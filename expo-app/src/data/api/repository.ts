import type {
  ActivityItem,
  Friend,
  FriendRequest,
  HistoryItem,
  LibraryItem,
  Media,
  PersonResult,
  RecItem,
  Recap,
  Session,
  Settings,
  UserList,
  WatchEvent,
} from '@/domain/types';
import type { Repo } from '../repositories/types';
import { request } from './http';

/** Thin HTTP mapping of `Repo`. Endpoints and payloads are specified in docs/API_CONTRACT.md. */
export const apiRepo: Repo = {
  auth: {
    login: (email, password) =>
      request<Session>('POST', '/auth/login', { body: { email, password } }),
    register: (name, email, password) =>
      request<Session>('POST', '/auth/register', { body: { name, email, password } }),
    logout: () => request<void>('POST', '/auth/logout'),
    deleteAccount: () => request<void>('DELETE', '/me'),
  },
  catalogue: {
    search: ({ query, type, genre }) =>
      request<Media[]>('GET', '/catalogue/search', {
        query: { q: query, type: type === 'all' ? undefined : type, genre },
      }),
    media: (id) => request<Media>('GET', `/catalogue/${id}`),
  },
  library: {
    entries: () => request<LibraryItem[]>('GET', '/library'),
    upsert: (mediaId, patch) => request<LibraryItem>('PUT', `/library/${mediaId}`, { body: patch }),
    remove: (mediaId) => request<void>('DELETE', `/library/${mediaId}`),
  },
  events: {
    list: () => request<WatchEvent[]>('GET', '/events'),
    history: () => request<HistoryItem[]>('GET', '/history'),
    add: (refs) => request<WatchEvent[]>('POST', '/events', { body: { items: refs } }),
    remove: (ref) =>
      request<void>('DELETE', '/events', {
        query: { mediaId: ref.mediaId, season: ref.season, episode: ref.episode },
      }),
  },
  lists: {
    list: () => request<UserList[]>('GET', '/lists'),
    create: (input) => request<UserList>('POST', '/lists', { body: input }),
    update: (id, patch) => request<UserList>('PATCH', `/lists/${id}`, { body: patch }),
    setItems: (id, items) => request<UserList>('PUT', `/lists/${id}/items`, { body: { items } }),
    remove: (id) => request<void>('DELETE', `/lists/${id}`),
  },
  social: {
    friends: () => request<Friend[]>('GET', '/friends'),
    people: (query) => request<PersonResult[]>('GET', '/people', { query: { q: query } }),
    requests: () => request<FriendRequest[]>('GET', '/friend-requests'),
    sendRequest: (userId) => request<void>('POST', '/friend-requests', { body: { userId } }),
    respondRequest: (id, accept) =>
      request<void>('POST', `/friend-requests/${id}/respond`, { body: { accept } }),
    activity: (friendId) => request<ActivityItem[]>('GET', `/friends/${friendId}/activity`),
  },
  recs: {
    list: () => request<RecItem[]>('GET', '/recommendations'),
    send: (toIds, mediaId, message) =>
      request<void>('POST', '/recommendations', { body: { toIds, mediaId, message } }),
    respond: (id, status, reply) =>
      request<void>('POST', `/recommendations/${id}/respond`, { body: { status, reply } }),
  },
  stats: {
    recap: (year) => request<Recap>('GET', '/stats/recap', { query: { year } }),
  },
  settings: {
    get: () => request<Settings>('GET', '/settings'),
    update: (patch) => request<Settings>('PATCH', '/settings', { body: patch }),
  },
};

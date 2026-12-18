import type {
  ActivityItem,
  EpisodeRef,
  Friend,
  FriendRequest,
  HistoryItem,
  LibraryEntry,
  LibraryItem,
  ListItemInput,
  Media,
  PersonResult,
  RecItem,
  Recap,
  SearchFilters,
  Session,
  Settings,
  UserList,
  Visibility,
  WatchEvent,
  WatchStatus,
} from '@/domain/types';

/**
 * The only thing screens know about data. `MockRepo` implements it in memory;
 * `ApiRepo` implements it over HTTP (see docs/API_CONTRACT.md). Swap with EXPO_PUBLIC_USE_MOCK.
 */
export interface Repo {
  auth: {
    login(email: string, password: string): Promise<Session>;
    register(name: string, email: string, password: string): Promise<Session>;
    logout(): Promise<void>;
    deleteAccount(): Promise<void>;
  };
  catalogue: {
    /** Empty query returns popular titles. */
    search(filters: SearchFilters): Promise<Media[]>;
    media(id: string): Promise<Media>;
  };
  library: {
    entries(): Promise<LibraryItem[]>;
    /** Creates the entry if missing. A movie set to finished (or rated) records a watch event. */
    upsert(
      mediaId: string,
      patch: Partial<Pick<LibraryEntry, 'status' | 'rating' | 'note'>>,
    ): Promise<LibraryItem>;
    /** Removes the entry and its watch events. */
    remove(mediaId: string): Promise<void>;
  };
  events: {
    list(): Promise<WatchEvent[]>;
    history(): Promise<HistoryItem[]>;
    /** Idempotent per (media, season, episode). Updates the entry status (watching or finished). */
    add(refs: EpisodeRef[] | { mediaId: string }[]): Promise<WatchEvent[]>;
    remove(ref: EpisodeRef): Promise<void>;
  };
  lists: {
    list(): Promise<UserList[]>;
    create(input: { name: string; description: string; visibility: Visibility }): Promise<UserList>;
    update(
      id: string,
      patch: Partial<Pick<UserList, 'name' | 'description' | 'visibility'>>,
    ): Promise<UserList>;
    setItems(id: string, items: ListItemInput[]): Promise<UserList>;
    remove(id: string): Promise<void>;
  };
  social: {
    friends(): Promise<Friend[]>;
    people(query: string): Promise<PersonResult[]>;
    requests(): Promise<FriendRequest[]>;
    sendRequest(userId: string): Promise<void>;
    respondRequest(id: string, accept: boolean): Promise<void>;
    activity(friendId: string): Promise<ActivityItem[]>;
  };
  recs: {
    list(): Promise<RecItem[]>;
    send(toIds: string[], mediaId: string, message: string): Promise<void>;
    respond(id: string, status: 'added' | 'seen' | 'declined', reply?: string): Promise<void>;
  };
  stats: {
    recap(year: number): Promise<Recap>;
  };
  settings: {
    get(): Promise<Settings>;
    update(patch: Partial<Settings>): Promise<Settings>;
  };
}

export type { WatchStatus };

export type MediaType = 'movie' | 'series';
export type WatchStatus = 'want' | 'watching' | 'finished' | 'dropped';
export type RecStatus = 'sent' | 'seen' | 'added' | 'declined';

export interface SeasonInfo {
  season: number;
  episodes: number;
}

export interface Media {
  id: string;
  type: MediaType;
  title: string;
  year: number;
  runtimeMin: number; // per film, or per episode for series
  genres: string[];
  director: string;
  overview: string;
  posterColor: string;
  seasons?: SeasonInfo[];
}

export interface LibraryEntry {
  mediaId: string;
  status: WatchStatus;
  rating: number | null; // 0.5 to 5
  note: string;
  addedAt: string; // ISO, UTC
}

/** Append-only. History, progress and recap are all derived from these. */
export interface WatchEvent {
  id: string;
  mediaId: string;
  season: number | null; // null for movies
  episode: number | null;
  watchedAt: string; // ISO, UTC
  tz: string; // IANA zone of the user when watched
}

export interface Friend {
  id: string;
  name: string;
  handle: string;
  color: string;
}

export interface Recommendation {
  id: string;
  fromId: string;
  toId: string;
  mediaId: string;
  message: string;
  status: RecStatus;
  reply?: string;
  sentAt: string;
}

// ---- joined shapes the API returns (the backend does the joins) ----

export interface User {
  id: string;
  name: string;
  handle: string;
  email: string;
  color: string;
}

export interface Session {
  user: User;
  token: string;
}

export interface LibraryItem extends LibraryEntry {
  media: Media;
}

export interface HistoryItem {
  event: WatchEvent;
  media: Media;
}

export type Visibility = 'private' | 'friends';

export interface ListItem {
  mediaId: string;
  note: string;
  media: Media;
}
export type ListItemInput = Pick<ListItem, 'mediaId' | 'note'>;

export interface UserList {
  id: string;
  name: string;
  description: string;
  visibility: Visibility;
  createdAt: string;
  items: ListItem[];
}

export interface FriendRequest {
  id: string;
  from: Friend;
  to: Friend;
  status: 'pending' | 'accepted' | 'declined';
  sentAt: string;
}

export type Relation = 'none' | 'friend' | 'pending_out' | 'pending_in';
export interface PersonResult {
  user: Friend;
  relation: Relation;
}

export interface RecItem extends Recommendation {
  media: Media;
  from: Friend;
  to: Friend;
}

export interface ActivityItem {
  media: Media;
  kind: 'finished' | 'started' | 'rated';
  rating?: number;
  at: string;
}

export interface Settings {
  profileVisibility: 'everyone' | 'friends' | 'private';
  showRatings: boolean;
  showActivity: boolean;
  tz: string;
}

export interface Recap {
  year: number;
  films: number;
  seriesFinished: number;
  episodes: number;
  hours: number;
  byMonth: number[]; // 12 values, January first
  genres: { genre: string; count: number; share: number }[];
  topRated: { media: Media; rating: number }[];
}

export interface SearchFilters {
  query: string;
  type: 'all' | MediaType;
  genre: string | null;
}

export type EpisodeRef = { mediaId: string; season: number; episode: number };

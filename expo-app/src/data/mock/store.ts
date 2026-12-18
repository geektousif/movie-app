import { deviceTimeZone } from '@/domain/dates';
import type {
  LibraryEntry,
  ListItemInput,
  Recommendation,
  Settings,
  Visibility,
  WatchEvent,
} from '@/domain/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { events } from './events';
import { library } from './library';
import { friends, recommendations } from './social';

export interface StoredList {
  id: string;
  name: string;
  description: string;
  visibility: Visibility;
  createdAt: string;
  items: ListItemInput[];
}
export interface StoredRequest {
  id: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'declined';
  sentAt: string;
}

export interface MockState {
  entries: LibraryEntry[];
  events: WatchEvent[];
  lists: StoredList[];
  friendIds: string[];
  requests: StoredRequest[];
  recs: Recommendation[];
  settings: Settings;
  seq: number;
}

export function seed(): MockState {
  return {
    entries: library,
    events,
    lists: [
      {
        id: 'l1',
        name: 'Rainy Sunday films',
        description: 'For when the window is the best screen.',
        visibility: 'private',
        createdAt: '2026-10-01T10:00:00Z',
        items: [
          { mediaId: 'm_lanterns', note: 'Pairs with tea.' },
          { mediaId: 'm_quiet_machinery', note: 'Headphones on.' },
          { mediaId: 'm_salt_orchard', note: '' },
          { mediaId: 'm_night_ferry', note: '' },
        ],
      },
    ],
    friendIds: friends.map((f) => f.id),
    requests: [
      {
        id: 'q1',
        fromId: 'u_noor',
        toId: 'u_me',
        status: 'pending',
        sentAt: '2026-11-12T10:00:00Z',
      },
    ],
    recs: recommendations,
    settings: {
      profileVisibility: 'friends',
      showRatings: true,
      showActivity: true,
      tz: deviceTimeZone(),
    },
    seq: 1000,
  };
}

/** The whole fake backend lives in this one persisted store, so data survives reloads. */
export const useMockStore = create<MockState>()(
  persist(() => seed(), {
    name: 'reelshelf-mock-v1',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

export const resetMock = () => useMockStore.setState(seed(), true);

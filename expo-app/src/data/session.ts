import type { Session } from '@/domain/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

/** Tokens live in the OS keychain on native; web falls back to AsyncStorage (localStorage). */
const secureStorage: StateStorage = {
  getItem: (name) => SecureStore.getItemAsync(name),
  setItem: (name, value) => SecureStore.setItemAsync(name, value),
  removeItem: (name) => SecureStore.deleteItemAsync(name),
};

interface SessionState {
  session: Session | null;
  setSession: (s: Session | null) => void;
}

export const useSession = create<SessionState>()(
  persist((set) => ({ session: null, setSession: (session) => set({ session }) }), {
    name: 'reelshelf-session',
    storage: createJSONStorage(() => (Platform.OS === 'web' ? AsyncStorage : secureStorage)),
  }),
);

import { env } from '@/config/env';
import { apiRepo } from '../api/repository';
import { mockRepo } from '../mock/repository';
import type { Repo } from './types';

/** The single switch between fake and real data (EXPO_PUBLIC_USE_MOCK). */
export const repo: Repo = env.useMock ? mockRepo : apiRepo;
export type { Repo } from './types';

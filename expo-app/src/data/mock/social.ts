import type { Friend, Recommendation } from '@/domain/types';

export const me: Friend = { id: 'u_me', name: 'Mira', handle: 'mira', color: '#7A1F2B' };

export const friends: Friend[] = [
  { id: 'u_dev', name: 'Dev', handle: 'devwatches', color: '#3A3F5C' },
  { id: 'u_anouk', name: 'Anouk', handle: 'anouk', color: '#2F4A47' },
  { id: 'u_priya', name: 'Priya', handle: 'priya_l', color: '#7A4A2A' },
  { id: 'u_tomas', name: 'Tomás', handle: 'tomas', color: '#5B2A2F' },
];

export const recommendations: Recommendation[] = [
  {
    id: 'r1',
    fromId: 'u_dev',
    toId: 'u_me',
    mediaId: 'm_quiet_machinery',
    status: 'sent',
    sentAt: '2026-11-10T09:00:00Z',
    message: 'Mira, the sound design alone is why I thought of you. Headphones, lights off.',
  },
  {
    id: 'r2',
    fromId: 'u_anouk',
    toId: 'u_me',
    mediaId: 'm_paper_cranes',
    status: 'added',
    sentAt: '2026-11-08T09:00:00Z',
    message: "Short episodes. You'll finish it in a weekend.",
  },
  {
    id: 'r3',
    fromId: 'u_priya',
    toId: 'u_me',
    mediaId: 'm_winter_cartographer',
    status: 'seen',
    sentAt: '2026-11-12T09:00:00Z',
    message: 'Slow for twenty minutes, then it is not. Rainy Sunday film.',
  },
  {
    id: 'r4',
    fromId: 'u_me',
    toId: 'u_tomas',
    mediaId: 'm_lanterns',
    status: 'added',
    sentAt: '2026-10-02T09:00:00Z',
    reply: 'Watched it twice already, thank you.',
    message: 'You said you wanted something gentle. This is it.',
  },
];

/** Users that exist in the demo world but are not friends of the signed-in user. */
export const strangers: Friend[] = [
  { id: 'u_noor', name: 'Noor', handle: 'noor.reads', color: '#2F4A47' },
  { id: 'u_kai', name: 'Kai', handle: 'kai_frames', color: '#3A3F5C' },
  { id: 'u_elio', name: 'Elio', handle: 'elio', color: '#6B5A3A' },
];

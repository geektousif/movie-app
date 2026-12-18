import type { LibraryEntry } from '@/domain/types';

const e = (
  mediaId: string,
  status: LibraryEntry['status'],
  rating: number | null,
  note: string,
  addedAt: string,
): LibraryEntry => ({ mediaId, status, rating, note, addedAt });

export const library: LibraryEntry[] = [
  e(
    'm_hollow_season',
    'watching',
    null,
    'Episode 3 rewired the whole show.',
    '2026-08-20T10:00:00Z',
  ),
  e('m_lanterns', 'finished', 4.5, 'Quietly devastating.', '2026-01-10T10:00:00Z'),
  e('m_salt_orchard', 'finished', 4, '', '2026-03-20T10:00:00Z'),
  e('m_glass_meridian', 'finished', 3.5, 'Gorgeous, slow.', '2026-05-20T10:00:00Z'),
  e('m_long_dusk', 'finished', 5, 'One of the best things I have seen.', '2026-06-01T10:00:00Z'),
  e('m_quiet_arithmetic', 'finished', 3, '', '2026-08-01T10:00:00Z'),
  e('m_night_ferry', 'finished', 4, 'Tense till the last minute.', '2026-11-01T10:00:00Z'),
  e('m_saltwater_hymns', 'finished', 4.5, '', '2026-02-20T10:00:00Z'),
  e('m_paper_cranes', 'watching', null, '', '2026-11-08T10:00:00Z'),
  e('m_quiet_machinery', 'want', null, '', '2026-11-12T10:00:00Z'),
  e('m_ember_court', 'want', null, '', '2026-11-13T10:00:00Z'),
  e('m_winter_cartographer', 'want', null, '', '2026-11-14T10:00:00Z'),
];

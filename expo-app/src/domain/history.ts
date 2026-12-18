import { localParts, monthLabel } from './dates';
import type { HistoryItem } from './types';

export interface HistorySection {
  key: string;
  label: string;
  data: HistoryItem[];
}

/** Newest first, grouped by the month the user saw it in (their time zone, not UTC). */
export function groupByMonth(items: HistoryItem[], tz: string): HistorySection[] {
  const sorted = [...items].sort((a, b) => b.event.watchedAt.localeCompare(a.event.watchedAt));
  const sections: HistorySection[] = [];
  for (const item of sorted) {
    const { year, month } = localParts(item.event.watchedAt, tz);
    const key = `${year}-${String(month).padStart(2, '0')}`;
    let last = sections[sections.length - 1];
    if (!last || last.key !== key) {
      last = { key, label: monthLabel(year, month), data: [] };
      sections.push(last);
    }
    last.data.push(item);
  }
  return sections;
}

export function eventLabel(item: HistoryItem) {
  const { season, episode } = item.event;
  return season !== null && episode !== null ? `S${season} E${episode}` : 'Film';
}

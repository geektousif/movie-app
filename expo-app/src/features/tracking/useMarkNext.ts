import { useMarkWatched, useUnmarkWatched } from '@/data/hooks';
import type { SeriesProgress } from '@/domain/progress';
import type { Media } from '@/domain/types';
import { useToast } from '@/ui';

/** Mark the next unwatched episode in one tap. Reports `true` when that finished the series. */
export function useMarkNext() {
  const mark = useMarkWatched();
  const unmark = useUnmarkWatched();
  const toast = useToast();
  return (media: Media, progress: SeriesProgress, onFinished?: () => void) => {
    if (!progress.next) return;
    const ref = { mediaId: media.id, season: progress.next.season, episode: progress.next.episode };
    mark.mutate([ref], { onError: () => toast.show({ message: 'Couldn’t save. Try again.' }) });
    toast.show({
      message: `Marked S${ref.season} E${ref.episode} watched`,
      actionLabel: 'Undo',
      onAction: () => unmark.mutate(ref),
    });
    if (progress.watched + 1 >= progress.total) onFinished?.();
  };
}

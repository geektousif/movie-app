import { useRemoveEntry, useUpsertEntry } from '@/data/hooks';
import type { Media, WatchStatus } from '@/domain/types';
import { AppText, PosterCard, Sheet, SheetOption, colors, space, useToast } from '@/ui';
import { View } from 'react-native';

const OPTIONS: { status: WatchStatus; title: string; subtitle: string; toast: string }[] = [
  {
    status: 'want',
    title: 'Want to watch',
    subtitle: 'Save it for later',
    toast: 'Added to Want to watch',
  },
  {
    status: 'watching',
    title: 'Watching now',
    subtitle: 'Track it as you go',
    toast: 'Added to Watching',
  },
  {
    status: 'finished',
    title: 'Already watched',
    subtitle: 'Log it, then rate it',
    toast: 'Added to Watched',
  },
];

/** The fast add flow: one tap picks a status, a toast offers Undo. */
export function AddSheet({
  media,
  visible,
  onClose,
  onAdded,
}: {
  media: Media | null;
  visible: boolean;
  onClose: () => void;
  onAdded?: (status: WatchStatus) => void;
}) {
  const upsert = useUpsertEntry();
  const remove = useRemoveEntry();
  const toast = useToast();
  if (!media) return null;
  const pick = (o: (typeof OPTIONS)[number]) => {
    onClose();
    upsert.mutate(
      { mediaId: media.id, status: o.status },
      {
        onSuccess: () => {
          toast.show({
            message: o.toast,
            actionLabel: 'Undo',
            onAction: () => remove.mutate(media.id),
          });
          onAdded?.(o.status);
        },
        onError: () => toast.show({ message: 'Couldn’t add. Try again.' }),
      },
    );
  };
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.s12,
          marginBottom: space.s16,
        }}
      >
        <PosterCard title={media.title} color={media.posterColor} width={44} />
        <View style={{ flex: 1 }}>
          <AppText variant="title">{media.title}</AppText>
          <AppText variant="caption" color={colors.muted}>
            {media.type === 'movie' ? `Film · ${media.runtimeMin} min` : 'Series'}
          </AppText>
        </View>
      </View>
      {OPTIONS.map((o) => (
        <SheetOption key={o.status} title={o.title} subtitle={o.subtitle} onPress={() => pick(o)} />
      ))}
    </Sheet>
  );
}

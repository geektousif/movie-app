import type { Media } from '@/domain/types';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { AppText } from './AppText';
import { PosterCard } from './PosterCard';
import { colors, space } from './tokens';

export const mediaMeta = (m: Media) =>
  `${m.type === 'movie' ? 'Film' : 'Series'} · ${m.year} · ${m.genres.slice(0, 2).join(', ')}`;

export function MediaRow({
  media,
  subtitle,
  right,
  onPress,
}: {
  media: Media;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={media.title}
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.s12 }}
    >
      <PosterCard title={media.title} color={media.posterColor} width={56} />
      <View style={{ flex: 1 }}>
        <AppText variant="title" style={{ fontSize: 18, lineHeight: 22 }} numberOfLines={2}>
          {media.title}
        </AppText>
        <AppText variant="caption" color={colors.muted}>
          {subtitle ?? mediaMeta(media)}
        </AppText>
      </View>
      {right}
    </Pressable>
  );
}

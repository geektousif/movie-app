import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, radius } from './tokens';

type Props = {
  title: string;
  color: string; // typographic placeholder background
  width?: number;
  uri?: string; // real poster when available
  onPress?: () => void;
};

/** 2:3 poster. Falls back to typographic art when there is no image or it fails to load. */
export function PosterCard({ title, color, width = 100, uri, onPress }: Props) {
  const [failed, setFailed] = useState(false);
  const showImage = !!uri && !failed;
  const pad = Math.max(4, width * 0.08);

  const body = (
    <View style={[styles.frame, { width, height: width * 1.5, backgroundColor: color }]}>
      {showImage ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          onError={() => setFailed(true)}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.textWrap, { padding: pad }]}>
          <AppText
            numberOfLines={4}
            color={colors.ivory}
            style={{
              fontFamily: fonts.serifSemi,
              fontSize: Math.max(10, width * 0.15),
              lineHeight: Math.max(11, width * 0.16),
            }}
          >
            {title}
          </AppText>
        </View>
      )}
    </View>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`Poster: ${title}`}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => pressed && { opacity: 0.85 }}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: radius.poster, overflow: 'hidden' },
  textWrap: { flex: 1, justifyContent: 'flex-end' },
});
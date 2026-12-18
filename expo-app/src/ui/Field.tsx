import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, hit, radius, space } from './tokens';

type Props = TextInputProps & { label?: string; error?: string | null };

export function Field({ label, error, style, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: space.s4 }}>
      {label ? (
        <AppText variant="caption" color={colors.muted}>
          {label}
        </AppText>
      ) : null}
      <TextInput
        accessibilityLabel={label ?? rest.placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.burgundyLit}
        {...rest}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        style={[
          {
            minHeight: hit,
            paddingHorizontal: space.s12,
            paddingVertical: space.s8,
            color: colors.ivory,
            fontFamily: fonts.sans,
            fontSize: 15,
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            borderWidth: 1,
            borderColor: error ? colors.burgundyLit : focused ? colors.burgundyLit : colors.border,
          },
          style,
        ]}
      />
      {error ? (
        <AppText variant="caption" color={colors.burgundyLit}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

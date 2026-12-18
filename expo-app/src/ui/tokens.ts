export const colors = {
  bg: '#121110',
  surface: '#1A1816',
  raised: '#242019',
  line: '#3A342B', // dividers only
  border: '#6B6254', // component outlines, empty stars (about 3:1 on bg)
  ivory: '#F2EBDD',
  muted: '#A59C8C',
  burgundy: '#7A1F2B', // fills only, with ivory text on top
  burgundyLit: '#C9566A', // text, icons, focus rings on dark
  copper: '#C47F4E', // ratings, progress, highlights
  paper: '#E9DFC9',
  paperInk: '#2A2118',
} as const;

export const space = {
  s4: 4,
  s8: 8,
  s12: 12,
  s16: 16,
  s20: 20,
  s24: 24,
  s32: 32,
  s48: 48,
} as const;
export const radius = { poster: 3, card: 4, pill: 999, sheet: 20 } as const;
export const hit = 44; // minimum touch target
export const TAB_BAR_HEIGHT = 64;
export const motion = { fast: 150, base: 200 } as const;

export const fonts = {
  serif: 'Newsreader_500Medium',
  serifSemi: 'Newsreader_600SemiBold',
  serifItalic: 'Newsreader_400Regular_Italic',
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansBold: 'DMSans_700Bold',
} as const;

export const type = {
  display: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 42 },
  title: { fontFamily: fonts.serifSemi, fontSize: 22, lineHeight: 28 },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.sansMedium, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18 },
  note: { fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 23 },
  stat: { fontFamily: fonts.serif, fontSize: 56, lineHeight: 58 },
} as const;

export type TypeVariant = keyof typeof type;

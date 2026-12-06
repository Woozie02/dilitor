import { Platform } from 'react-native';

export const palette = {
  background: '#0D0E11',
  surface: '#16181D',
  surfaceSubtle: '#1C1E24',
  elevated: '#20232B',
  border: '#262831',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',

  // Signature vibrant fluorescent lime green from design
  lime: '#D2F827',
  limeSoft: 'rgba(210, 248, 39, 0.12)',
  limeDark: '#1E2514',

  // Green aliases mapped to lime
  green: '#D2F827',
  greenSoft: 'rgba(210, 248, 39, 0.12)',

  red: '#EF4444',
  redSoft: 'rgba(239, 68, 68, 0.15)',
  blue: '#38BDF8',

  text: '#FFFFFF',
  secondary: '#8E929A',
  muted: '#5E626D',
  white: '#FFFFFF',
  black: '#000000',
  ink: '#FFFFFF',
  canvasMuted: '#121317',
};

export const radius = {
  card: 22,
  panel: 14,
  pill: 999,
};

// San Francisco (SF Pro) Native iOS Font System
export const fontFamilies = {
  sfPro: Platform.select({
    ios: 'System',
    web: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "SF Pro", "Helvetica Neue", Helvetica, Arial, sans-serif',
    default: 'sans-serif',
  }),
};

export const typography = {
  fontFamily: fontFamilies.sfPro,
  largeTitle: {
    fontFamily: fontFamilies.sfPro,
    fontWeight: '800' as const,
    letterSpacing: -0.8,
  },
  title: {
    fontFamily: fontFamilies.sfPro,
    fontWeight: '700' as const,
    letterSpacing: -0.6,
  },
  headline: {
    fontFamily: fontFamilies.sfPro,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
  },
  body: {
    fontFamily: fontFamilies.sfPro,
    letterSpacing: -0.2,
  },
  caption: {
    fontFamily: fontFamilies.sfPro,
    letterSpacing: 0.1,
  },
  tag: {
    fontFamily: fontFamilies.sfPro,
    fontWeight: '700' as const,
    letterSpacing: 0.8,
  },
};

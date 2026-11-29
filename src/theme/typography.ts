import { TextStyle } from 'react-native';

export const TYPOGRAPHY: Record<string, TextStyle> = {
  splashBrand: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  heroTitle: {
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  h1: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.35,
  },
  h2: {
    fontSize: 17.5,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 15,
    fontWeight: '800',
  },
  body: {
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 19,
  },
  bodyBold: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
  microLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  badge: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
};

export interface ThemePalette {
  isDark: boolean;
  brandOrange: string;
  brandOrangeDark: string;
  heroOrange: string;
  brandDeep: string;
  badgeYellowBg: string;
  badgeYellowText: string;
  screenBg: string;
  surfaceAlt: string;
  cardBg: string;
  inputBg: string;
  inputBorder: string;
  inputBorderFocused: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  buttonBg: string;
  buttonText: string;
  divider: string;
  accentSoft: string;
  accentBorder: string;
  chipBg: string;
  chipSelectedBg: string;
  chipBorder: string;
  success: string;
  successSoft: string;
  error: string;
  errorSoft: string;
  vegGreen: string;
  nonVegRed: string;
  ratingGold: string;
  overlayBackdrop: string;
  surfaceElevated: string;
  heroDeep: string;
  warning: string;
  warningSoft: string;
  goldSoft: string;
  borderStrong: string;
  shadowColor: string;
}

export const FOOD_APP_THEME: ThemePalette = {
  isDark: false,
  brandOrange: '#FC4C02',
  brandOrangeDark: '#D93D00',
  heroOrange: '#FE600D',
  brandDeep: '#1C1917',
  badgeYellowBg: '#FDE047',
  badgeYellowText: '#422006',
  screenBg: '#FFFFFF',
  surfaceAlt: '#F7F5F2',
  cardBg: '#FFFFFF',
  inputBg: '#FFFFFF',
  inputBorder: '#DCD9D3',
  inputBorderFocused: '#FC4C02',
  textPrimary: '#18181B',
  textSecondary: '#5E5852',
  textMuted: '#9B958E',
  buttonBg: '#FC4C02',
  buttonText: '#FFFFFF',
  divider: '#EBE7E0',
  accentSoft: '#FFF4ED',
  accentBorder: '#FCD5BC',
  chipBg: '#F6F4F0',
  chipSelectedBg: '#FFF1E8',
  chipBorder: '#E5E0D8',
  success: '#15803D',
  successSoft: '#DCFCE7',
  error: '#DC2626',
  errorSoft: '#FEF2F2',
  vegGreen: '#16A34A',
  nonVegRed: '#DC2626',
  ratingGold: '#EAB308',
  overlayBackdrop: 'rgba(24, 24, 27, 0.56)',
  surfaceElevated: '#FFFDFB',
  heroDeep: '#241B17',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  goldSoft: '#FEF9C3',
  borderStrong: '#D3CCC3',
  shadowColor: '#18181B',
};

export const DARK_APP_THEME: ThemePalette = {
  isDark: true,
  brandOrange: '#FF6B2B',
  brandOrangeDark: '#FC4C02',
  heroOrange: '#E04F0C',
  brandDeep: '#1D1916',
  badgeYellowBg: '#FDE047',
  badgeYellowText: '#422006',
  screenBg: '#0F0E0D',
  surfaceAlt: '#151312',
  cardBg: '#1D1A18',
  inputBg: '#1D1A18',
  inputBorder: '#36312D',
  inputBorderFocused: '#FF6B2B',
  textPrimary: '#F5F5F4',
  textSecondary: '#B8B0A8',
  textMuted: '#8A827A',
  buttonBg: '#FF6B2B',
  buttonText: '#FFFFFF',
  divider: '#2D2824',
  accentSoft: '#2A1A12',
  accentBorder: '#6B2F14',
  chipBg: '#24201D',
  chipSelectedBg: '#351F14',
  chipBorder: '#3A342F',
  success: '#22C55E',
  successSoft: '#132A1B',
  error: '#F87171',
  errorSoft: '#2E1616',
  vegGreen: '#22C55E',
  nonVegRed: '#F87171',
  ratingGold: '#FACC15',
  overlayBackdrop: 'rgba(0, 0, 0, 0.74)',
  surfaceElevated: '#26221F',
  heroDeep: '#1B1613',
  warning: '#FBBF24',
  warningSoft: '#2B210B',
  goldSoft: '#2A250B',
  borderStrong: '#47403A',
  shadowColor: '#000000',
};

/**
 * Converts light-mode pastel tint hexes (e.g. `#FFF7ED`, `#ECFDF5`, `#EFF6FF`)
 * into rich, low-glare dark-tinted surfaces when Dark Mode is active so white text
 * and category illustrations retain strong contrast.
 */
export function resolveTintBg(lightTintHex: string, isDark: boolean): string {
  if (!isDark) {
    return lightTintHex;
  }
  const clean = lightTintHex.trim();
  const match6 = /^#([0-9a-f]{6})$/i.exec(clean);
  const match3 = /^#([0-9a-f]{3})$/i.exec(clean);
  let r = 255;
  let g = 247;
  let b = 237;
  if (match6) {
    const hex = match6[1];
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else if (match3) {
    const hex = match3[1];
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else {
    return DARK_APP_THEME.cardBg;
  }

  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  // If the tint is already dark, return it directly
  if (maxC < 96) {
    return clean;
  }
  const baseR = 27;
  const baseG = 25;
  const baseB = 23;
  const scale = maxC - minC > 0 ? Math.min(1.8, 34 / (maxC - minC)) : 0;
  const dr = Math.round(baseR + (r - minC) * scale);
  const dg = Math.round(baseG + (g - minC) * scale);
  const db = Math.round(baseB + (b - minC) * scale);
  const toHex = (n: number) =>
    Math.min(72, Math.max(20, n)).toString(16).padStart(2, '0');
  return `#${toHex(dr)}${toHex(dg)}${toHex(db)}`;
}

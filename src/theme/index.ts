import { DARK_APP_THEME, FOOD_APP_THEME, ThemePalette } from './colors';
import { RADII, SHADOWS, SPACING } from './spacing';
import { TYPOGRAPHY } from './typography';

export { DARK_APP_THEME, FOOD_APP_THEME, resolveTintBg } from './colors';
export type { ThemePalette } from './colors';
export {
  computeResponsiveMetrics,
  getDeviceClass,
  getGridCardWidth,
  MODAL_SUPPORTED_ORIENTATIONS,
  RESPONSIVE_BREAKPOINTS,
  useResponsive,
} from './responsive';
export type {
  ResponsiveDeviceClass,
  ResponsiveMetrics,
} from './responsive';
export { RADII, SHADOWS, SPACING } from './spacing';
export { TYPOGRAPHY } from './typography';

export interface AppTheme {
  colors: ThemePalette;
  darkColors: ThemePalette;
  spacing: typeof SPACING;
  radii: typeof RADII;
  shadows: typeof SHADOWS;
  typography: typeof TYPOGRAPHY;
}

export const APP_THEME: AppTheme = {
  colors: FOOD_APP_THEME,
  darkColors: DARK_APP_THEME,
  spacing: SPACING,
  radii: RADII,
  shadows: SHADOWS,
  typography: TYPOGRAPHY,
};

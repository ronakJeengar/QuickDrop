import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type ResponsiveDeviceClass =
  | 'compact'
  | 'phone'
  | 'duo'
  | 'tablet'
  | 'largeTablet';

export const RESPONSIVE_BREAKPOINTS = {
  compactMax: 359,
  phoneMax: 539,
  duoMax: 767,
  tabletMax: 1023,
  shortHeightMax: 540,
} as const;

export interface ResponsiveMetrics {
  width: number;
  height: number;
  usableWidth: number;
  isLandscape: boolean;
  isShortHeight: boolean;
  deviceClass: ResponsiveDeviceClass;
  isCompact: boolean;
  isPhone: boolean;
  isDuo: boolean;
  isTablet: boolean;
  isLargeTablet: boolean;
  isTabletOrDuo: boolean;
  pageMaxWidth: number;
  narrowMaxWidth: number;
  sheetMaxWidth: number;
  dialogMaxWidth: number;
  tabBarMaxWidth: number | undefined;
  floatingBarMaxWidth: number | undefined;
  pagePaddingX: number;
  gridGap: number;
  homeCategoryColumns: number;
  homeCategoryTileWidthPct: `${number}%`;
  productGridColumns: number;
  productCardWidth: number;
  storeColumns: number;
  storeCardWidth: number;
  categoriesRailWidth: number;
  categoriesPanePadding: number;
  categoriesColumns: number;
  categoriesCardWidth: number;
  railCardWidth: number;
  compactRailCardWidth: number;
  bannerCardWidth: number;
  comboCardWidth: number;
  sheetMaxHeight: `${number}%`;
  detailHeroHeight: number;
  detailHeroArtSize: number;
  productCardImageHeight: number;
  tabLabelFontSize: number;
  mapCanvasHeight: number;
  splashRingLarge: number;
  splashRingSmall: number;
  scaleFactor: number;
  fs: (size: number) => number;
  sp: (size: number) => number;
  sheetGridCardWidth: (horizontalPaddingTotal: number) => number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Calculates exact integer-safe item width for multi-column flex-wrap grids.
 */
export function getGridCardWidth(
  containerWidth: number,
  columns: number,
  gap: number,
): number {
  const safeCols = Math.max(1, columns);
  const totalGap = gap * (safeCols - 1);
  return Math.max(110, Math.floor((containerWidth - totalGap) / safeCols));
}

export function getDeviceClass(usableWidth: number): ResponsiveDeviceClass {
  if (usableWidth <= RESPONSIVE_BREAKPOINTS.compactMax) {
    return 'compact';
  }
  if (usableWidth <= RESPONSIVE_BREAKPOINTS.phoneMax) {
    return 'phone';
  }
  if (usableWidth <= RESPONSIVE_BREAKPOINTS.duoMax) {
    return 'duo';
  }
  if (usableWidth <= RESPONSIVE_BREAKPOINTS.tabletMax) {
    return 'tablet';
  }
  return 'largeTablet';
}

/**
 * Computes responsive layout metrics cleanly for any screen width/height across
 * compact phones, standard iPhones/Androids, Surface Duo / foldables, and tablets.
 */
export function computeResponsiveMetrics(
  width: number,
  height: number,
  safeLeft = 0,
  safeRight = 0,
): ResponsiveMetrics {
  const safeWidth = Math.max(280, width || 390);
  const safeHeight = Math.max(320, height || 844);
  const usableWidth = Math.max(280, safeWidth - safeLeft - safeRight);

  const isLandscape = safeWidth > safeHeight;
  const isShortHeight = safeHeight < RESPONSIVE_BREAKPOINTS.shortHeightMax;
  const deviceClass = getDeviceClass(usableWidth);

  const isCompact = deviceClass === 'compact';
  const isPhone = deviceClass === 'phone';
  const isDuo = deviceClass === 'duo';
  const isTablet = deviceClass === 'tablet' || deviceClass === 'largeTablet';
  const isLargeTablet = deviceClass === 'largeTablet';
  const isTabletOrDuo = usableWidth > RESPONSIVE_BREAKPOINTS.phoneMax;

  const pageMaxWidth =
    usableWidth >= 1024
      ? Math.min(usableWidth, 980)
      : usableWidth >= 768
        ? Math.min(usableWidth, 820)
        : usableWidth > RESPONSIVE_BREAKPOINTS.phoneMax
          ? Math.min(usableWidth, 680)
          : usableWidth;

  const narrowMaxWidth =
    usableWidth >= 768
      ? 680
      : usableWidth > RESPONSIVE_BREAKPOINTS.phoneMax
        ? Math.min(usableWidth, 600)
        : usableWidth;

  const sheetMaxWidth = isTabletOrDuo
    ? Math.min(usableWidth - 32, 560)
    : usableWidth;

  const dialogMaxWidth = Math.min(
    usableWidth - 32,
    isTablet ? 440 : 372,
  );

  const tabBarMaxWidth = isTabletOrDuo
    ? Math.min(usableWidth, 700)
    : undefined;

  const floatingBarMaxWidth = isTabletOrDuo
    ? Math.min(usableWidth - 28, 660)
    : undefined;

  const pagePaddingX = isCompact ? 12 : isTabletOrDuo ? 20 : 16;
  const gridGap = isCompact ? 8 : isTabletOrDuo ? 12 : 10;

  const contentWidth = Math.min(usableWidth, pageMaxWidth);
  const contentInnerWidth = Math.max(240, contentWidth - pagePaddingX * 2);

  const homeCategoryColumns = usableWidth >= 540 ? 6 : 4;
  const homeCategoryTileWidthPct =
    `${Number((100 / homeCategoryColumns).toFixed(4))}%` as `${number}%`;

  const productGridColumns =
    usableWidth >= 900 ? 4 : usableWidth >= 540 ? 3 : 2;
  const productCardWidth = getGridCardWidth(
    contentInnerWidth,
    productGridColumns,
    gridGap,
  );

  const storeColumns = usableWidth >= 900 ? 4 : usableWidth >= 540 ? 3 : 2;
  const storeCardWidth = getGridCardWidth(
    contentInnerWidth,
    storeColumns,
    gridGap,
  );

  const categoriesRailWidth = isCompact
    ? 72
    : isTablet
      ? 116
      : isDuo
        ? 98
        : 84;
  const categoriesPanePadding = isCompact ? 8 : isTabletOrDuo ? 14 : 10;
  const categoriesRightWidth = Math.max(
    180,
    contentWidth - categoriesRailWidth - categoriesPanePadding * 2,
  );
  const categoriesColumns =
    categoriesRightWidth >= 740
      ? 4
      : categoriesRightWidth >= 460
        ? 3
        : categoriesRightWidth >= 220
          ? 2
          : 1;
  const categoriesCardWidth = getGridCardWidth(
    categoriesRightWidth,
    categoriesColumns,
    gridGap,
  );

  const railCardWidth = isCompact ? 138 : isTablet ? 176 : isDuo ? 166 : 156;
  const compactRailCardWidth = isCompact ? 132 : isTabletOrDuo ? 162 : 148;

  const bannerRatio = isTabletOrDuo ? 0.52 : isLandscape ? 0.48 : 0.8;
  const bannerCardWidth = Math.min(
    Math.round(contentInnerWidth * bannerRatio),
    360,
  );

  const comboCardWidth = isCompact ? 194 : isTabletOrDuo ? 238 : 214;

  const sheetMaxHeight = (
    isShortHeight ? '94%' : isTabletOrDuo ? '84%' : '88%'
  ) as `${number}%`;

  const detailHeroHeight = isShortHeight
    ? 142
    : isTabletOrDuo
      ? 236
      : isCompact
        ? 176
        : 206;

  const detailHeroArtSize = isShortHeight
    ? 78
    : isTabletOrDuo
      ? 116
      : isCompact
        ? 88
        : 104;

  const productCardImageHeight = isCompact ? 94 : isTabletOrDuo ? 116 : 108;
  const tabLabelFontSize = isCompact ? 10 : 11;

  const mapCanvasHeight = isShortHeight ? 164 : isTabletOrDuo ? 216 : 192;

  const minSide = Math.min(safeWidth, safeHeight);
  const splashRingLarge = Math.min(Math.round(minSide * 0.84), 420);
  const splashRingSmall = Math.min(Math.round(minSide * 0.56), 280);

  const scaleFactor = clamp(Math.min(usableWidth, 720) / 390, 0.9, 1.12);
  const spacingFactor = clamp(usableWidth / 390, 0.88, 1.2);

  const fs = (size: number) => Math.round(size * scaleFactor * 2) / 2;
  const sp = (size: number) => Math.round(size * spacingFactor);

  const sheetGridCardWidth = (horizontalPaddingTotal: number) => {
    const inner = Math.max(220, sheetMaxWidth - horizontalPaddingTotal);
    const cols = inner >= 450 ? 3 : 2;
    return getGridCardWidth(inner, cols, gridGap);
  };

  return {
    width: safeWidth,
    height: safeHeight,
    usableWidth,
    isLandscape,
    isShortHeight,
    deviceClass,
    isCompact,
    isPhone,
    isDuo,
    isTablet,
    isLargeTablet,
    isTabletOrDuo,
    pageMaxWidth,
    narrowMaxWidth,
    sheetMaxWidth,
    dialogMaxWidth,
    tabBarMaxWidth,
    floatingBarMaxWidth,
    pagePaddingX,
    gridGap,
    homeCategoryColumns,
    homeCategoryTileWidthPct,
    productGridColumns,
    productCardWidth,
    storeColumns,
    storeCardWidth,
    categoriesRailWidth,
    categoriesPanePadding,
    categoriesColumns,
    categoriesCardWidth,
    railCardWidth,
    compactRailCardWidth,
    bannerCardWidth,
    comboCardWidth,
    sheetMaxHeight,
    detailHeroHeight,
    detailHeroArtSize,
    productCardImageHeight,
    tabLabelFontSize,
    mapCanvasHeight,
    splashRingLarge,
    splashRingSmall,
    scaleFactor,
    fs,
    sp,
    sheetGridCardWidth,
  };
}

/**
 * Reactive viewport hook driving responsive layouts across compact phones,
 * standard phones, foldables / Surface Duo, and portrait/landscape tablets.
 */
export function useResponsive(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return useMemo(
    () => computeResponsiveMetrics(width, height, insets.left, insets.right),
    [width, height, insets.left, insets.right],
  );
}

import { useMemo } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const MODAL_SUPPORTED_ORIENTATIONS: (
  | 'portrait'
  | 'portrait-upside-down'
  | 'landscape'
  | 'landscape-left'
  | 'landscape-right'
)[] = ['portrait', 'landscape', 'landscape-left', 'landscape-right'];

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
  safeLeft: number;
  safeRight: number;
  headerSafeLeft: number;
  headerSafeRight: number;
  headerPaddingLeft: number;
  headerPaddingRight: number;
  headerTopPadding: (topInset: number, extra?: number) => number;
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
  // Reserve 2px subpixel buffer so 2.5x/3x DPI rounding never wraps or overflows rows
  return Math.max(110, Math.floor((containerWidth - totalGap - 2) / safeCols));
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
  rawSafeLeft = 0,
  rawSafeRight = 0,
  rawSafeBottom = 0,
  platformOS: string = Platform.OS,
): ResponsiveMetrics {
  const safeWidth = Math.max(280, width || 390);
  const safeHeight = Math.max(320, height || 844);
  const isLandscape = safeWidth > safeHeight;

  const headerSafeLeft = Math.max(0, rawSafeLeft);
  const headerSafeRight = Math.max(0, rawSafeRight);
  const isShortHeight = safeHeight < RESPONSIVE_BREAKPOINTS.shortHeightMax;
  // Full-height side insets only apply to short landscape screens (e.g. Dynamic Island/notch
  // iPhones in landscape, or rare Android phones with a side nav bar when rawSafeBottom === 0).
  // Foldables & tablets (!isShortHeight) only report corner punch-hole cutouts in insets.left/right,
  // so applying them to body/BottomTabBar leaves an empty white strip down the entire right edge.
  const hasFullHeightSideInset =
    platformOS === 'ios'
      ? isLandscape && isShortHeight
      : isLandscape && isShortHeight && rawSafeBottom === 0;
  const safeLeft = hasFullHeightSideInset ? headerSafeLeft : 0;
  const safeRight = hasFullHeightSideInset ? headerSafeRight : 0;

  const usableWidth = Math.max(280, safeWidth - safeLeft - safeRight);

  const deviceClass = getDeviceClass(usableWidth);

  const isCompact = deviceClass === 'compact';
  const isPhone = deviceClass === 'phone';
  const isDuo = deviceClass === 'duo';
  const isTablet = deviceClass === 'tablet' || deviceClass === 'largeTablet';
  const isLargeTablet = deviceClass === 'largeTablet';
  const isTabletOrDuo = usableWidth > RESPONSIVE_BREAKPOINTS.phoneMax;

  const pageMaxWidth = usableWidth;

  const narrowMaxWidth = pageMaxWidth;

  const sheetMaxWidth = isTabletOrDuo
    ? Math.min(usableWidth - 32, 600)
    : usableWidth;

  const dialogMaxWidth = Math.min(
    usableWidth - 32,
    isTablet ? 460 : 372,
  );

  const tabBarMaxWidth = undefined;

  const floatingBarMaxWidth = undefined;

  const pagePaddingX = isCompact ? 12 : isTabletOrDuo ? 20 : 16;
  const gridGap = isCompact ? 8 : isTabletOrDuo ? 12 : 10;

  // In landscape, topInset can be small or 0 while device corners may be rounded;
  // reserve horizontal corner clearance on top app bars in addition to any cutout inset.
  const headerCornerInset = isLandscape ? 8 : 0;
  const headerPaddingLeft =
    pagePaddingX + Math.max(headerSafeLeft, headerCornerInset);
  const headerPaddingRight =
    pagePaddingX + Math.max(headerSafeRight, headerCornerInset);
  const headerTopPadding = (topInset: number, extra = 10): number =>
    Math.max(Math.max(0, topInset) + extra, 18);

  const contentWidth = Math.min(usableWidth, pageMaxWidth);
  const contentInnerWidth = Math.max(240, contentWidth - pagePaddingX * 2);

  const homeCategoryColumns = usableWidth >= 540 ? 6 : 4;
  // Keep sum strictly below 100% so Android/iOS subpixel rounding never wraps the 6th tile onto a new line
  const homeCategoryTileWidthPct = `${
    Math.floor((10000 - 40) / homeCategoryColumns) / 100
  }%` as `${number}%`;

  const productGridColumns =
    usableWidth >= 1024 ? 5 : usableWidth >= 820 ? 4 : usableWidth >= 540 ? 3 : 2;
  const productCardWidth = getGridCardWidth(
    contentInnerWidth,
    productGridColumns,
    gridGap,
  );

  const storeColumns = usableWidth >= 540 ? 3 : 2;
  const storeCardWidth = getGridCardWidth(
    contentInnerWidth,
    storeColumns,
    gridGap,
  );

  const categoriesRailWidth = isCompact
    ? 72
    : isTablet
      ? 112
      : isDuo
        ? 96
        : 84;
  const categoriesPanePadding = isCompact ? 8 : isTabletOrDuo ? 14 : 10;
  // Subtract 1px for leftRail borderRightWidth so 2/3/4-column cards never wrap or leave a right gap
  const categoriesRightWidth = Math.max(
    180,
    contentWidth - categoriesRailWidth - 1 - categoriesPanePadding * 2,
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
    420,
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
    safeLeft,
    safeRight,
    headerSafeLeft,
    headerSafeRight,
    headerPaddingLeft,
    headerPaddingRight,
    headerTopPadding,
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
    () =>
      computeResponsiveMetrics(
        width,
        height,
        insets.left,
        insets.right,
        insets.bottom,
        Platform.OS,
      ),
    [width, height, insets.left, insets.right, insets.bottom],
  );
}

import React, { useState } from 'react';
import {
  Image,
  ImageResizeMode,
  ImageSourcePropType,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  APP_RASTER_LOGOS,
  APP_SVG_LOGOS,
  AppRasterLogoKey,
  AppSvgLogoKey,
} from '../core/constants/logos';
import { FOOD_APP_THEME } from '../theme/colors';
import { ProductSvgArt } from './svg/ProductSvgArt';
import { QuickDropIcon, QuickDropIconName } from './svg/QuickDropIcons';
import {
  EmptyStateSvg,
  MysteryBoxSvg,
  QuickDropBrandMarkSvg,
} from './svg/QuickDropIllustrations';

export interface AppImageProps {
  /** Standard React Native image source (local PNG or remote URL `{ uri }`) */
  source?: ImageSourcePropType;
  /** Named SVG asset from src/core/constants/logos.ts */
  svgLogo?: AppSvgLogoKey;
  /** Named PNG asset from src/core/constants/logos.ts */
  rasterLogo?: AppRasterLogoKey;
  /** Product artwork selector delegating to ProductSvgArt */
  product?: { productId: string; categoryId: string };
  /** Built-in vector illustration presets */
  illustration?:
    | 'brandMarkWhite'
    | 'brandMarkOrange'
    | 'brandMarkAppIcon'
    | 'emptyBasket'
    | 'emptySearch'
    | 'emptyOrders'
    | 'mysteryBox';
  /** Vector icon mode delegating to QuickDropIcon */
  icon?: {
    name: QuickDropIconName;
    color?: string;
    filled?: boolean;
    strokeWidth?: number;
  };
  /** Uniform square size when width/height aren't overridden */
  size?: number;
  width?: number;
  height?: number;
  resizeMode?: ImageResizeMode;
  rounded?: boolean;
  borderRadius?: number;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

/**
 * Unified single image/media component for QuickDrop.
 * Supports remote URIs (with graceful vector fallback), local PNGs,
 * brand SVGs, product SVG artwork, illustrations, and UI icons.
 */
export const AppImage = React.memo(function AppImageInner({
  source,
  svgLogo,
  rasterLogo,
  product,
  illustration,
  icon,
  size = 40,
  width,
  height,
  resizeMode = 'contain',
  rounded = false,
  borderRadius,
  backgroundColor,
  style,
  testID,
  accessibilityLabel,
}: AppImageProps) {
  const [hasError, setHasError] = useState(false);
  const w = width ?? size;
  const h = height ?? size;
  const effectiveRadius =
    typeof borderRadius === 'number'
      ? borderRadius
      : rounded
        ? Math.round(Math.min(w, h) / 2)
        : undefined;

  const containerStyle: StyleProp<ViewStyle> = [
    styles.container,
    {
      width: w,
      height: h,
      borderRadius: effectiveRadius,
      backgroundColor,
    },
    effectiveRadius !== undefined && styles.clipped,
    style,
  ];

  const renderContent = () => {
    if (product) {
      return (
        <ProductSvgArt
          productId={product.productId}
          categoryId={product.categoryId}
          size={Math.min(w, h)}
        />
      );
    }

    if (icon) {
      return (
        <QuickDropIcon
          name={icon.name}
          size={Math.min(w, h)}
          color={icon.color}
          filled={icon.filled}
          strokeWidth={icon.strokeWidth}
        />
      );
    }

    if (svgLogo) {
      const SvgAsset = APP_SVG_LOGOS[svgLogo];
      return <SvgAsset width={w} height={h} />;
    }

    if (illustration) {
      switch (illustration) {
        case 'brandMarkWhite':
          return <QuickDropBrandMarkSvg size={Math.min(w, h)} variant="white" />;
        case 'brandMarkOrange':
          return <QuickDropBrandMarkSvg size={Math.min(w, h)} variant="orange" />;
        case 'brandMarkAppIcon':
          return (
            <QuickDropBrandMarkSvg size={Math.min(w, h)} variant="appIcon" />
          );
        case 'emptyBasket':
          return <EmptyStateSvg kind="basket" size={Math.min(w, h)} />;
        case 'emptySearch':
          return <EmptyStateSvg kind="search" size={Math.min(w, h)} />;
        case 'emptyOrders':
          return <EmptyStateSvg kind="orders" size={Math.min(w, h)} />;
        case 'mysteryBox':
          return <MysteryBoxSvg size={Math.min(w, h)} />;
      }
    }

    const resolvedSource = rasterLogo ? APP_RASTER_LOGOS[rasterLogo] : source;
    if (resolvedSource && !hasError) {
      return (
        <Image
          source={resolvedSource}
          resizeMode={resizeMode}
          onError={() => setHasError(true)}
          style={{ width: w, height: h }}
        />
      );
    }

    // Fallback graphic if remote image fails or no source provided
    return (
      <QuickDropIcon
        name="bag"
        size={Math.round(Math.min(w, h) * 0.55)}
        color={FOOD_APP_THEME.brandOrange}
        filled
      />
    );
  };

  return (
    <View
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      style={containerStyle}>
      {renderContent()}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clipped: {
    overflow: 'hidden',
  },
});

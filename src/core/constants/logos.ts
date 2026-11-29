import React from 'react';
import { ImageSourcePropType } from 'react-native';
import { SvgProps } from 'react-native-svg';
import DeliveryScooterHeroSvg from '../../assets/svg/delivery-scooter-hero.svg';
import EmptyOrdersBoxSvg from '../../assets/svg/empty-orders-box.svg';
import MysteryRewardBoxSvg from '../../assets/svg/mystery-reward-box.svg';
import QuickDropAppIconSvg from '../../assets/svg/quickdrop-app-icon.svg';
import QuickDropLogoSvg from '../../assets/svg/quickdrop-logo.svg';

export type AppSvgLogoKey =
  | 'logo'
  | 'appIcon'
  | 'deliveryHero'
  | 'emptyOrders'
  | 'mysteryBox';

export type AppRasterLogoKey = 'appIconPng' | 'brandMarkPng';

export const APP_SVG_LOGOS: Record<AppSvgLogoKey, React.ComponentType<SvgProps>> = {
  logo: QuickDropLogoSvg,
  appIcon: QuickDropAppIconSvg,
  deliveryHero: DeliveryScooterHeroSvg,
  emptyOrders: EmptyOrdersBoxSvg,
  mysteryBox: MysteryRewardBoxSvg,
};

export const APP_RASTER_LOGOS: Record<AppRasterLogoKey, ImageSourcePropType> = {
  appIconPng: require('../../assets/app-icon.png'),
  brandMarkPng: require('../../assets/brand-mark.png'),
};

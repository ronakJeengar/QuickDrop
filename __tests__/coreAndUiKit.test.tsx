import React from 'react';
import { Text } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import { AppImage } from '../src/components/AppImage';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  return {
    ...actual,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});
import {
  APP_CONSTANTS,
  APP_RASTER_LOGOS,
  APP_STRINGS,
  APP_SVG_LOGOS,
} from '../src/core/constants';
import {
  formatCountdown,
  formatCurrency,
  formatIndianPhone,
  getInitials,
  isValidDemoOtp,
  isValidEmail,
  isValidIndianMobile,
  isValidReferralCode,
} from '../src/core/utils';
import {
  APP_THEME,
  computeResponsiveMetrics,
  DARK_APP_THEME,
  FOOD_APP_THEME,
  resolveTintBg,
} from '../src/theme';
import { createMockFetch } from './helpers/mockApiFetch';

describe('Core Constants, Theme, Utils & Unified AppImage', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = createMockFetch();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });
  test('exposes centralized constants, logos, strings, and theme tokens', () => {
    expect(APP_CONSTANTS.APP_NAME).toBe('QuickDrop');
    expect(APP_CONSTANTS.DEMO_OTP_CODE).toBe('1234');
    expect(APP_STRINGS.brand.name).toBe('QuickDrop');
    expect(Object.keys(APP_SVG_LOGOS)).toContain('logo');
    expect(Object.keys(APP_RASTER_LOGOS)).toContain('appIconPng');
    expect(APP_THEME.colors.brandOrange).toBe(FOOD_APP_THEME.brandOrange);
    expect(FOOD_APP_THEME.isDark).toBe(false);
    expect(DARK_APP_THEME.isDark).toBe(true);
    expect(DARK_APP_THEME.screenBg).not.toBe(FOOD_APP_THEME.screenBg);
    expect(DARK_APP_THEME.cardBg).not.toBe(DARK_APP_THEME.screenBg);
    expect(resolveTintBg('#FFF7ED', false)).toBe('#FFF7ED');
    const darkMint = resolveTintBg('#ECFDF5', true);
    expect(darkMint).not.toBe('#ECFDF5');
    expect(darkMint).toMatch(/^#[0-9a-f]{6}$/i);
    expect(parseInt(darkMint.slice(1, 3), 16)).toBeLessThan(80);
    expect(APP_THEME.spacing.lg).toBe(16);
    expect(APP_THEME.radii.pill).toBe(999);
  });

  test('validates phone numbers, emails, OTPs, and formats display helpers', () => {
    expect(isValidIndianMobile('98765 43210')).toBe(true);
    expect(isValidIndianMobile('1234567890')).toBe(false);
    expect(isValidEmail('rohan@quickdrop.in')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidDemoOtp('1234')).toBe(true);
    expect(isValidDemoOtp('0000')).toBe(false);
    expect(isValidReferralCode('quickref50')).toBe(true);
    expect(formatIndianPhone('9876543210')).toBe('98765 43210');
    expect(formatCurrency(149)).toBe('₹149');
    expect(formatCountdown(3661)).toBe('01:01:01');
    expect(getInitials('Aarav Mehta')).toBe('AM');
  });

  test('AppImage renders svgLogo, rasterLogo, product, illustration, icon, and URI fallback', () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <>
          <AppImage testID="img-svg" svgLogo="logo" size={28} />
          <AppImage testID="img-raster" rasterLogo="appIconPng" size={32} rounded />
          <AppImage
            testID="img-product"
            product={{ productId: 'prod-amul-milk', categoryId: 'dairy-bread' }}
            size={48}
          />
          <AppImage testID="img-ill" illustration="emptyBasket" size={64} />
          <AppImage
            testID="img-icon"
            icon={{ name: 'bolt', color: '#FC4C02', filled: true }}
            size={20}
          />
          <AppImage
            testID="img-remote"
            source={{ uri: 'https://example.com/item.png' }}
            size={40}
            borderRadius={10}
          />
        </>,
      );
    });

    const root = renderer.root;
    expect(root.findByProps({ testID: 'img-svg' })).toBeTruthy();
    expect(root.findByProps({ testID: 'img-raster' })).toBeTruthy();
    expect(root.findByProps({ testID: 'img-product' })).toBeTruthy();
    expect(root.findByProps({ testID: 'img-ill' })).toBeTruthy();
    expect(root.findByProps({ testID: 'img-icon' })).toBeTruthy();
    expect(root.findByProps({ testID: 'img-remote' })).toBeTruthy();

    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('ErrorBoundary catches render crash and recovers when Reload Screen is pressed', () => {
    let shouldThrow = true;
    function BuggyWidget() {
      if (shouldThrow) {
        throw new Error('Simulated render crash');
      }
      return <Text testID="recovered-child">Recovered</Text>;
    }

    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    let renderer!: ReactTestRenderer.ReactTestRenderer;
    ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <ErrorBoundary>
          <BuggyWidget />
        </ErrorBoundary>,
      );
    });

    expect(
      renderer.root.findByProps({ testID: 'app-error-boundary' }),
    ).toBeTruthy();

    shouldThrow = false;
    ReactTestRenderer.act(() => {
      renderer.root
        .findByProps({ testID: 'error-boundary-retry-btn' })
        .props.onPress();
    });
    expect(renderer.root.findByProps({ testID: 'recovered-child' })).toBeTruthy();

    consoleSpy.mockRestore();
    ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('Dark Mode switch toggles live dark palette in AccountScreen', async () => {
    let renderer!: ReactTestRenderer.ReactTestRenderer;
    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
      await Promise.resolve();
      await Promise.resolve();
    });

    await ReactTestRenderer.act(() => {
      renderer.root.findByProps({ testID: 'tab-account' }).props.onPress();
    });

    const toggle = renderer.root.findByProps({
      testID: 'account-dark-mode-switch',
    });
    expect(toggle.props.value).toBe(false);

    await ReactTestRenderer.act(() => {
      toggle.props.onValueChange(true);
    });

    expect(
      renderer.root.findByProps({ testID: 'account-dark-mode-switch' }).props
        .value,
    ).toBe(true);

    await ReactTestRenderer.act(() => {
      renderer.unmount();
    });
  });

  test('computeResponsiveMetrics adapts across compact iPhone SE, standard phone, iPhone landscape, Surface Duo, and tablets without right-side overflow', () => {
    const se = computeResponsiveMetrics(320, 568);
    expect(se.deviceClass).toBe('compact');
    expect(se.isCompact).toBe(true);
    expect(se.homeCategoryColumns).toBe(4);
    expect(se.productGridColumns).toBe(2);
    expect(se.categoriesColumns).toBe(2);
    expect(se.categoriesCardWidth * 2 + se.gridGap).toBeLessThanOrEqual(
      se.width - se.categoriesRailWidth - 1 - se.categoriesPanePadding * 2,
    );

    const iphone = computeResponsiveMetrics(390, 844);
    expect(iphone.deviceClass).toBe('phone');
    expect(iphone.productGridColumns).toBe(2);
    expect(iphone.storeColumns).toBe(2);
    expect(iphone.pageMaxWidth).toBe(390);
    expect(iphone.categoriesCardWidth * 2 + iphone.gridGap).toBeLessThanOrEqual(
      iphone.usableWidth - iphone.categoriesRailWidth - 1 - iphone.categoriesPanePadding * 2,
    );

    const iphoneLandscape = computeResponsiveMetrics(932, 430, 59, 59, 21, 'ios');
    expect(iphoneLandscape.usableWidth).toBe(814);
    expect(iphoneLandscape.safeLeft).toBe(59);
    expect(iphoneLandscape.safeRight).toBe(59);
    expect(iphoneLandscape.headerSafeRight).toBe(59);
    expect(iphoneLandscape.isLandscape).toBe(true);
    expect(iphoneLandscape.pageMaxWidth).toBe(814);
    expect(iphoneLandscape.narrowMaxWidth).toBe(814);
    expect(
      iphoneLandscape.categoriesCardWidth * iphoneLandscape.categoriesColumns +
        iphoneLandscape.gridGap * (iphoneLandscape.categoriesColumns - 1),
    ).toBeLessThanOrEqual(
      iphoneLandscape.usableWidth -
        iphoneLandscape.categoriesRailWidth -
        1 -
        iphoneLandscape.categoriesPanePadding * 2,
    );

    // Android foldable with top-right camera cutout (insets.right=88, insets.bottom=24):
    // top headers clear the corner cutout while body & BottomTabBar stay full-bleed (no right white bar).
    const androidFolded = computeResponsiveMetrics(412, 915, 0, 88, 24, 'android');
    expect(androidFolded.headerSafeRight).toBe(88);
    expect(androidFolded.headerPaddingRight).toBe(16 + 88);
    expect(androidFolded.headerTopPadding(0)).toBe(18);
    expect(androidFolded.headerTopPadding(41)).toBe(51);
    expect(androidFolded.safeRight).toBe(0);
    expect(androidFolded.usableWidth).toBe(412);
    expect(androidFolded.pageMaxWidth).toBe(412);

    // Pixel 6 Pro landscape: left camera cutout (41dp), rounded top-right corner (8dp extra corner pad)
    const pixelLandscape = computeResponsiveMetrics(891, 411, 41, 0, 24, 'android');
    expect(pixelLandscape.headerPaddingLeft).toBe(20 + 41);
    expect(pixelLandscape.headerPaddingRight).toBe(20 + 8);
    expect(pixelLandscape.headerTopPadding(24)).toBe(34);
    expect(pixelLandscape.safeRight).toBe(0);

    // Android foldable unfolded with top-right camera cutout (insets.right=88, even when insets.bottom=0):
    // top headers clear the corner cutout while body & BottomTabBar stretch 100% full width.
    const androidUnfolded = computeResponsiveMetrics(840, 720, 0, 88, 0, 'android');
    expect(androidUnfolded.headerSafeRight).toBe(88);
    expect(androidUnfolded.safeRight).toBe(0);
    expect(androidUnfolded.usableWidth).toBe(840);
    expect(androidUnfolded.pageMaxWidth).toBe(840);
    expect(androidUnfolded.narrowMaxWidth).toBe(840);
    expect(androidUnfolded.tabBarMaxWidth).toBeUndefined();
    expect(androidUnfolded.floatingBarMaxWidth).toBeUndefined();

    const duo = computeResponsiveMetrics(540, 720);
    expect(duo.deviceClass).toBe('duo');
    expect(duo.isTabletOrDuo).toBe(true);
    expect(duo.homeCategoryColumns).toBe(6);
    expect(duo.productGridColumns).toBe(3);
    expect(duo.storeColumns).toBe(3);
    expect(duo.pageMaxWidth).toBe(540);
    expect(duo.categoriesCardWidth * 2 + duo.gridGap).toBeLessThanOrEqual(
      duo.usableWidth - duo.categoriesRailWidth - 1 - duo.categoriesPanePadding * 2,
    );

    const duoSpanned = computeResponsiveMetrics(1114, 720);
    expect(duoSpanned.pageMaxWidth).toBe(1114);
    expect(duoSpanned.narrowMaxWidth).toBe(1114);
    expect(duoSpanned.tabBarMaxWidth).toBeUndefined();
    expect(duoSpanned.floatingBarMaxWidth).toBeUndefined();
    expect(duoSpanned.productGridColumns).toBe(5);
    expect(duoSpanned.storeColumns).toBe(3);

    const ipadPortrait = computeResponsiveMetrics(768, 1024);
    expect(ipadPortrait.deviceClass).toBe('tablet');
    expect(ipadPortrait.isTablet).toBe(true);
    expect(ipadPortrait.pageMaxWidth).toBe(768);
    expect(ipadPortrait.narrowMaxWidth).toBe(768);
    expect(ipadPortrait.sheetMaxWidth).toBe(600);

    const ipadProLandscape = computeResponsiveMetrics(1194, 834);
    expect(ipadProLandscape.deviceClass).toBe('largeTablet');
    expect(ipadProLandscape.isLandscape).toBe(true);
    expect(ipadProLandscape.productGridColumns).toBe(5);
    expect(ipadProLandscape.storeColumns).toBe(3);
    expect(ipadProLandscape.categoriesColumns).toBe(4);
    expect(ipadProLandscape.pageMaxWidth).toBe(1194);
    expect(ipadProLandscape.narrowMaxWidth).toBe(1194);
    expect(ipadProLandscape.tabBarMaxWidth).toBeUndefined();
    expect(ipadProLandscape.floatingBarMaxWidth).toBeUndefined();
  });
});

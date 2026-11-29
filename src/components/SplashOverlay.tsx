import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { APP_CONSTANTS, APP_STRINGS } from '../core/constants';
import { ThemePalette, useResponsive } from '../theme';
import { AppImage } from './AppImage';

interface SplashOverlayProps {
  theme: ThemePalette;
}

export function SplashOverlay({ theme }: SplashOverlayProps) {
  const r = useResponsive();
  const [done, setDone] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.94)).current;

  useEffect(() => {
    let isMounted = true;
    const enterAnim = Animated.spring(scale, {
      toValue: 1,
      friction: 7,
      tension: 80,
      useNativeDriver: true,
    });
    enterAnim.start();

    const timer = setTimeout(() => {
      if (!isMounted) {
        return;
      }
      Animated.timing(opacity, {
        toValue: 0,
        duration: APP_CONSTANTS.SPLASH_FADE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && isMounted) {
          setDone(true);
        }
      });
    }, APP_CONSTANTS.SPLASH_DURATION_MS);

    if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
      (timer as { unref: () => void }).unref();
    }

    return () => {
      isMounted = false;
      clearTimeout(timer);
      enterAnim.stop();
      opacity.stopAnimation();
    };
  }, [opacity, scale]);

  if (done) {
    return null;
  }

  return (
    <Animated.View
      testID="splash-overlay"
      pointerEvents="none"
      style={[
        styles.overlay,
        {
          backgroundColor: theme.heroOrange,
          opacity,
        },
      ]}>
      <View
        pointerEvents="none"
        style={[
          styles.ringLarge,
          {
            width: r.splashRingLarge,
            height: r.splashRingLarge,
            borderRadius: r.splashRingLarge / 2,
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ringSmall,
          {
            width: r.splashRingSmall,
            height: r.splashRingSmall,
            borderRadius: r.splashRingSmall / 2,
          },
        ]}
      />
      <Animated.View style={[styles.centerGroup, { transform: [{ scale }] }]}>
        <View style={styles.logoWrap}>
          <AppImage illustration="brandMarkWhite" size={92} />
        </View>
        <Text style={styles.brandTitle}>{APP_STRINGS.splash.brandTitle}</Text>
        <View
          style={[
            styles.promisePill,
            { backgroundColor: theme.badgeYellowBg },
          ]}>
          <Text
            style={[styles.promisePillText, { color: theme.badgeYellowText }]}>
            {APP_STRINGS.splash.badge}
          </Text>
        </View>
        <Text style={styles.brandTagline}>{APP_STRINGS.splash.tagline}</Text>
      </Animated.View>
      <Text style={styles.bottomStamp}>{APP_STRINGS.splash.footerStamp}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ringLarge: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  ringSmall: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  centerGroup: {
    alignItems: 'center',
  },
  logoWrap: {
    marginBottom: 14,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginBottom: 8,
  },
  promisePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 8,
  },
  promisePillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  brandTagline: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 14,
    fontWeight: '600',
  },
  bottomStamp: {
    position: 'absolute',
    bottom: 42,
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
});

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { QuickDropBrandMarkSvg } from './svg/QuickDropIllustrations';
import { ThemePalette } from '../theme/colors';

interface SplashOverlayProps {
  theme: ThemePalette;
}

export function SplashOverlay({ theme }: SplashOverlayProps) {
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
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && isMounted) {
          setDone(true);
        }
      });
    }, 850);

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
      <Animated.View style={[styles.centerGroup, { transform: [{ scale }] }]}>
        <View style={styles.logoWrap}>
          <QuickDropBrandMarkSvg size={88} variant="white" />
        </View>
        <Text style={styles.brandTitle}>QuickDrop</Text>
        <Text style={styles.brandTagline}>Express delivery in 10 mins</Text>
      </Animated.View>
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
  },
  centerGroup: {
    alignItems: 'center',
  },
  logoWrap: {
    marginBottom: 14,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginBottom: 4,
  },
  brandTagline: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
  },
});

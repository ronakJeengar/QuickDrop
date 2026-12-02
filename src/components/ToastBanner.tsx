import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useToastMessage } from '../presentation/state';
import { ThemePalette, useResponsive } from '../theme';
import { QuickDropIcon } from './svg/QuickDropIcons';

interface ToastBannerProps {
  theme: ThemePalette;
  topInset: number;
}

export const ToastBanner = React.memo(function ToastBannerInner({
  theme,
  topInset,
}: ToastBannerProps) {
  const r = useResponsive();
  const toastMessage = useToastMessage();

  if (!toastMessage) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      testID="toast-banner"
      style={[
        styles.container,
        {
          top: r.headerTopPadding(topInset, 12),
          left: r.headerPaddingLeft,
          right: r.headerPaddingRight,
        },
      ]}>
      <View
        style={[
          styles.pill,
          {
            backgroundColor: theme.brandDeep,
            borderColor: theme.isDark ? theme.borderStrong : theme.brandDeep,
            borderWidth: theme.isDark ? 1 : 0,
          },
        ]}>
        <QuickDropIcon
          name="check"
          size={14}
          color={theme.badgeYellowBg}
          strokeWidth={2.5}
        />
        <Text style={styles.text}>{toastMessage}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignSelf: 'center',
    zIndex: 60,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 8,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

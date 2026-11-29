import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { ThemePalette } from '../theme';
import { QuickDropIcon, QuickDropIconName } from './svg/QuickDropIcons';

export interface AuthPromptCardProps {
  theme: ThemePalette;
  eyebrow: string;
  title: string;
  subtitle?: string;
  primaryLabel: string;
  secondaryLabel: string;
  iconName?: QuickDropIconName;
  layout?: 'inline' | 'stacked';
  testID?: string;
  loginTestID?: string;
  signupTestID?: string;
  onLogin: () => void;
  onSignUp: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Shared dark obsidian Guest Login / Sign Up callout card used across Home, Account, and Checkout.
 */
export const AuthPromptCard = React.memo(function AuthPromptCardInner({
  theme,
  eyebrow,
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  iconName = 'sparkles',
  layout = 'stacked',
  testID,
  loginTestID,
  signupTestID,
  onLogin,
  onSignUp,
  style,
}: AuthPromptCardProps) {
  const isInline = layout === 'inline';

  return (
    <View
      testID={testID}
      style={[
        styles.card,
        isInline && styles.cardInline,
        {
          backgroundColor: theme.heroDeep,
          borderColor: theme.brandOrange,
        },
        style,
      ]}>
      <View style={[styles.textCol, isInline && styles.textColInline]}>
        <View style={styles.eyebrowRow}>
          <QuickDropIcon
            name={iconName}
            size={12}
            color={theme.badgeYellowBg}
            filled
          />
          <Text style={[styles.eyebrowText, { color: theme.badgeYellowBg }]}>
            {eyebrow}
          </Text>
        </View>
        <Text
          style={[
            isInline ? styles.titleCompact : styles.titleLarge,
          ]}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={[styles.actionsRow, isInline && styles.actionsInline]}>
        <Pressable
          testID={loginTestID}
          onPress={onLogin}
          style={[
            isInline ? styles.primaryCompact : styles.primaryLarge,
            { backgroundColor: theme.brandOrange },
          ]}>
          <Text
            style={
              isInline ? styles.btnTextCompact : styles.btnTextLarge
            }>
            {primaryLabel}
          </Text>
        </Pressable>
        <Pressable
          testID={signupTestID}
          onPress={onSignUp}
          style={
            isInline ? styles.secondaryCompact : styles.secondaryLarge
          }>
          <Text
            style={
              isInline ? styles.btnTextCompact : styles.btnTextLarge
            }>
            {secondaryLabel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 15,
    gap: 12,
  },
  cardInline: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  textCol: {
    gap: 4,
  },
  textColInline: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  eyebrowText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  titleLarge: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  titleCompact: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 12,
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionsInline: {
    gap: 6,
    flexShrink: 0,
  },
  primaryLarge: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLarge: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCompact: {
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryCompact: {
    paddingHorizontal: 11,
    height: 34,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnTextLarge: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  btnTextCompact: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});

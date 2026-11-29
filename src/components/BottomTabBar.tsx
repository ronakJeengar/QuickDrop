import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QuickDropIcon, QuickDropIconName } from './svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import { ThemePalette, useResponsive } from '../theme';
import { MainTab } from '../types/commerce';

interface BottomTabBarProps {
  theme: ThemePalette;
  bottomInset: number;
}

const TABS: { id: MainTab; label: string; icon: QuickDropIconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'categories', label: 'Categories', icon: 'categories' },
  { id: 'orders', label: 'Orders', icon: 'orders' },
  { id: 'account', label: 'Account', icon: 'account' },
];

export function BottomTabBar({ theme, bottomInset }: BottomTabBarProps) {
  const r = useResponsive();
  const { activeTab, setActiveTab, orders, totals, setCartOpen } =
    useAppStore();
  const liveOrdersCount = orders.filter(
    o => o.stage !== 'delivered' && o.stage !== 'cancelled',
  ).length;

  return (
    <View
      testID="bottom-tab-bar"
      style={[
        styles.container,
        {
          backgroundColor: theme.screenBg,
          borderTopColor: theme.divider,
          paddingBottom: Math.max(bottomInset, 8),
          paddingLeft: r.safeLeft,
          paddingRight: r.safeRight,
        },
      ]}>
      <View style={[styles.innerRow, { maxWidth: r.tabBarMaxWidth }]}>
      {TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            testID={`tab-${tab.id}`}
            onPress={() => setActiveTab(tab.id)}
            style={styles.tabItem}>
            {isActive ? (
              <View
                style={[
                  styles.activeTopIndicator,
                  { backgroundColor: theme.brandOrange },
                ]}
              />
            ) : (
              <View style={styles.activeTopSpacer} />
            )}
            <View
              style={[
                styles.iconCapsule,
                isActive && { backgroundColor: theme.chipSelectedBg },
              ]}>
              <QuickDropIcon
                name={tab.icon}
                size={20}
                color={isActive ? theme.brandOrange : theme.textSecondary}
                filled={isActive}
              />
              {tab.id === 'orders' && liveOrdersCount > 0 ? (
                <View
                  style={[
                    styles.liveDot,
                    { backgroundColor: theme.brandOrange },
                  ]}>
                  <Text style={styles.liveDotText}>{liveOrdersCount}</Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[
                styles.label,
                isActive ? styles.labelActive : styles.labelInactive,
                {
                  fontSize: r.tabLabelFontSize,
                  color: isActive ? theme.brandOrange : theme.textSecondary,
                },
              ]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}

      {/* Always-visible Cart Launcher */}
      <Pressable
        testID="tab-cart"
        onPress={() => setCartOpen(true)}
        style={styles.tabItem}>
        <View style={styles.activeTopSpacer} />
        <View
          style={[
            styles.iconCapsule,
            totals.itemCount > 0 && { backgroundColor: theme.chipSelectedBg },
          ]}>
          <QuickDropIcon
            name="bag"
            size={20}
            color={
              totals.itemCount > 0 ? theme.brandOrange : theme.textSecondary
            }
            filled={totals.itemCount > 0}
          />
          {totals.itemCount > 0 ? (
            <View
              style={[
                styles.liveDot,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.liveDotText}>{totals.itemCount}</Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            styles.label,
            totals.itemCount > 0 ? styles.labelActive : styles.labelInactive,
            {
              fontSize: r.tabLabelFontSize,
              color:
                totals.itemCount > 0 ? theme.brandOrange : theme.textSecondary,
            },
          ]}>
          Cart
        </Text>
      </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingTop: 0,
    alignItems: 'center',
    shadowColor: '#18181B',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  innerRow: {
    flexDirection: 'row',
    width: '100%',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 2,
  },
  activeTopIndicator: {
    width: 24,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    marginBottom: 4,
  },
  activeTopSpacer: {
    height: 3,
    marginBottom: 4,
  },
  iconCapsule: {
    position: 'relative',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveDot: {
    position: 'absolute',
    top: -1,
    right: 4,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  liveDotText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  label: {
    fontSize: 11,
  },
  labelActive: {
    fontWeight: '800',
  },
  labelInactive: {
    fontWeight: '600',
  },
});

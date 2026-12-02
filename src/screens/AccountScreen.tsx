import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { AuthPromptCard } from '../components/AuthPromptCard';
import { QuickDropIcon, QuickDropIconName } from '../components/svg/QuickDropIcons';
import { APP_STRINGS } from '../core/constants';
import { getInitials } from '../core/utils';
import { formatIndianPhoneInput } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import { ThemePalette, useResponsive } from '../theme';

interface AccountLinkRow {
  id: string;
  kind: 'link';
  testID?: string;
  icon: QuickDropIconName;
  filled: boolean;
  title: string;
  sub: string;
  onPress: () => void;
}

interface AccountSwitchRow {
  id: string;
  kind: 'switch';
  testID?: string;
  icon: QuickDropIconName;
  iconBg: string;
  iconColor: string;
  title: string;
  sub: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
}

type AccountRowEntry = AccountLinkRow | AccountSwitchRow;

interface AccountScreenProps {
  theme: ThemePalette;
  topInset: number;
}

export function AccountScreen({ theme, topInset }: AccountScreenProps) {
  const r = useResponsive();
  const {
    user,
    orders,
    addresses,
    favoriteIds,
    setAddressModalOpen,
    setCouponModalOpen,
    openAuthModal,
    setFavoritesModalOpen,
    setWalletModalOpen,
    setPassModalOpen,
    setSupportModalOpen,
    setListsModalOpen,
    setSubscriptionsModalOpen,
    setRewardsModalOpen,
    subscriptions,
    shoppingLists,
    dailyRewardClaimed,
    referralClaimed,
    claimReferralBonus,
    notificationPrefs,
    toggleNotificationPref,
    setActiveTab,
    vegOnly,
    setVegOnly,
    isDarkMode,
    toggleDarkMode,
    apiBaseUrl,
    apiSyncStatus,
    syncWithBackend,
    logout,
  } = useAppStore();

  const [infoNote, setInfoNote] = useState<string>('');
  const initials = getInitials(user.fullName, APP_STRINGS.brand.shortCode);

  return (
    <ScrollView
      testID="account-screen"
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="never"
      overScrollMode="never"
      scrollEventThrottle={16}
      style={{ backgroundColor: theme.surfaceAlt }}
      contentContainerStyle={styles.scrollContent}>
      {/* Hero Profile Banner */}
      <View
        style={[
          styles.hero,
          {
            backgroundColor: theme.heroOrange,
            paddingTop: r.headerTopPadding(topInset, 14),
            paddingLeft: r.headerPaddingLeft,
            paddingRight: r.headerPaddingRight,
          },
        ]}>
        <View pointerEvents="none" style={styles.heroGlow} />
        <View pointerEvents="none" style={styles.heroGlowLeft} />
        <View style={[styles.profileRow, styles.responsiveShell]}>
          <View style={styles.profileIdentity}>
            <View style={styles.avatarRing}>
              <Text style={styles.avatarMonogram}>
                {user.isLoggedIn ? initials || 'QD' : 'QD'}
              </Text>
            </View>
            <View style={styles.profileTextCol}>
              <View style={styles.nameRow}>
                <Text numberOfLines={1} style={styles.name}>
                  {user.isLoggedIn ? user.fullName : 'Guest Shopper'}
                </Text>
                {user.isLoggedIn && user.isPassMember ? (
                  <View
                    style={[
                      styles.passBadge,
                      { backgroundColor: theme.badgeYellowBg },
                    ]}>
                    <Text
                      style={[
                        styles.passBadgeText,
                        { color: theme.badgeYellowText },
                      ]}>
                      PASS ACTIVE
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text numberOfLines={1} style={styles.contact}>
                {user.isLoggedIn
                  ? `+91 ${formatIndianPhoneInput(user.phone)} · ${user.email}`
                  : 'Login or sign up to sync wallet & rewards'}
              </Text>
              {user.isLoggedIn ? (
                <View style={styles.verifiedRow}>
                  <QuickDropIcon name="shield" size={12} color="#FFFFFF" filled />
                  <Text style={styles.verifiedText}>
                    Verified QuickDrop Member
                    {user.preferredHub
                      ? ` · ${user.preferredHub.split(',')[0]}`
                      : ''}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {user.isLoggedIn ? (
            <Pressable
              testID="edit-profile-btn"
              onPress={() => openAuthModal('edit')}
              style={styles.editBtn}>
              <Text style={styles.editBtnText}>Edit</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* White Rounded Sheet */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: theme.surfaceAlt,
            paddingLeft: r.pagePaddingX + r.safeLeft,
            paddingRight: r.pagePaddingX + r.safeRight,
          },
        ]}>
        <View style={styles.sheetInner}>
        {!user.isLoggedIn ? (
          <AuthPromptCard
            theme={theme}
            testID="account-guest-auth-card"
            loginTestID="account-login-btn"
            signupTestID="account-signup-btn"
            eyebrow={APP_STRINGS.account.guestUnlockEyebrow}
            title={APP_STRINGS.account.guestUnlockTitle}
            subtitle={APP_STRINGS.account.guestUnlockSub}
            primaryLabel={APP_STRINGS.account.loginCta}
            secondaryLabel={APP_STRINGS.account.createAccountCta}
            onLogin={() => openAuthModal('login')}
            onSignUp={() => openAuthModal('signup')}
          />
        ) : null}
        {/* Wallet & Stats Strip */}
        <View
          style={[
            styles.statsCard,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.divider,
            },
          ]}>
          <Pressable
            testID="account-wallet-stat"
            onPress={() => setWalletModalOpen(true)}
            style={styles.statCell}>
            <Text style={[styles.statValue, { color: theme.brandOrange }]}>
              ₹{user.walletBalance}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              QuickDrop Cash ›
            </Text>
          </Pressable>
          <View style={[styles.statSep, { backgroundColor: theme.divider }]} />
          <Pressable
            onPress={() => setActiveTab('orders')}
            style={styles.statCell}>
            <Text style={[styles.statValue, { color: theme.textPrimary }]}>
              {orders.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Orders
            </Text>
          </Pressable>
          <View style={[styles.statSep, { backgroundColor: theme.divider }]} />
          <Pressable
            onPress={() => setRewardsModalOpen(true)}
            style={styles.statCell}>
            <Text style={[styles.statValue, { color: theme.brandOrangeDark }]}>
              {user.loyaltyCoins}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              QuickCoins ›
            </Text>
          </Pressable>
        </View>

        {/* Refer & Earn Banner */}
        <View
          style={[
            styles.referCard,
            {
              backgroundColor: theme.accentSoft,
              borderColor: theme.accentBorder,
            },
          ]}>
          <View style={styles.referMeta}>
            <View style={styles.referTitleRow}>
              <QuickDropIcon
                name="gift"
                size={16}
                color={theme.brandOrange}
                filled
              />
              <Text style={[styles.referTitle, { color: theme.textPrimary }]}>
                Refer & Earn ₹50 QuickDrop Cash
              </Text>
            </View>
            <Text style={[styles.referSub, { color: theme.textSecondary }]}>
              Code: QUICKREF50 · Instant wallet credit
            </Text>
          </View>
          <Pressable
            testID="claim-referral-btn"
            onPress={claimReferralBonus}
            style={[
              styles.referBtn,
              {
                backgroundColor: referralClaimed
                  ? theme.success
                  : theme.brandOrange,
              },
            ]}>
            <Text style={styles.referBtnText}>
              {referralClaimed ? 'Claimed' : 'Claim ₹50'}
            </Text>
          </Pressable>
        </View>

        {/* Grouped Menu Box */}
        <View
          style={[
            styles.groupedMenu,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.divider,
            },
          ]}>
          {(
            [
              {
                id: 'orders',
                kind: 'link',
                icon: 'orders',
                filled: true,
                title: 'Your Orders',
                sub: 'Track deliveries or reorder in 1 tap',
                onPress: () => setActiveTab('orders'),
              },
              {
                id: 'favorites',
                kind: 'link',
                testID: 'account-favorites-row',
                icon: 'heart',
                filled: true,
                title: 'Saved Items',
                sub: `${favoriteIds.length} favourite items for 1-tap reorder`,
                onPress: () => setFavoritesModalOpen(true),
              },
              {
                id: 'addresses',
                kind: 'link',
                testID: 'account-addresses-row',
                icon: 'pin',
                filled: true,
                title: 'Saved Addresses',
                sub: `${addresses.length} delivery hubs configured`,
                onPress: () => setAddressModalOpen(true),
              },
              {
                id: 'coupons',
                kind: 'link',
                icon: 'tag',
                filled: true,
                title: 'Coupons & Offers',
                sub: 'QUICK50, FIRSTDROP & weekend deals',
                onPress: () => setCouponModalOpen(true),
              },
              {
                id: 'veg-switch',
                kind: 'switch',
                icon: 'leaf',
                iconBg: theme.successSoft,
                iconColor: theme.vegGreen,
                title: 'Pure Veg Mode',
                sub: 'Hide non-vegetarian items across catalog',
                value: vegOnly,
                onValueChange: setVegOnly,
              },
              {
                id: 'dark-mode-switch',
                kind: 'switch',
                testID: 'account-dark-mode-switch',
                icon: 'sparkles',
                iconBg: theme.accentSoft,
                iconColor: theme.brandOrange,
                title: 'Dark Mode',
                sub: isDarkMode ? 'Obsidian dark theme active' : 'Switch to dark slate theme',
                value: isDarkMode,
                onValueChange: toggleDarkMode,
              },
              {
                id: 'wallet',
                kind: 'link',
                testID: 'account-wallet-row',
                icon: 'wallet',
                filled: true,
                title: 'QuickDrop Wallet',
                sub: `Balance ₹${user.walletBalance} · Top up & passbook`,
                onPress: () => setWalletModalOpen(true),
              },
              {
                id: 'pass',
                kind: 'link',
                testID: 'account-pass-row',
                icon: 'bolt',
                filled: true,
                title: 'QuickDrop Pass',
                sub: user.isPassMember
                  ? 'Active · Free delivery on orders ₹99+'
                  : 'Subscribe for ₹49/mo · Free delivery',
                onPress: () => setPassModalOpen(true),
              },
              {
                id: 'lists',
                kind: 'link',
                testID: 'account-lists-row',
                icon: 'list',
                filled: true,
                title: 'Smart Shopping Lists',
                sub: `${shoppingLists.length} curated & saved 1-tap baskets`,
                onPress: () => setListsModalOpen(true),
              },
              {
                id: 'subscriptions',
                kind: 'link',
                testID: 'account-subscriptions-row',
                icon: 'milk',
                filled: true,
                title: 'Daily Morning Subscriptions',
                sub: `${subscriptions.length} active morning drop plans`,
                onPress: () => setSubscriptionsModalOpen(true),
              },
              {
                id: 'rewards',
                kind: 'link',
                testID: 'account-rewards-row',
                icon: 'gift',
                filled: true,
                title: 'Daily Drop Rewards',
                sub: dailyRewardClaimed
                  ? 'Today’s mystery box opened'
                  : 'Tap to win QuickDrop Cash or QuickCoins',
                onPress: () => setRewardsModalOpen(true),
              },
              {
                id: 'support',
                kind: 'link',
                testID: 'account-support-row',
                icon: 'chat',
                filled: true,
                title: 'Help & Support',
                sub: 'Order issues, instant refunds & FAQs',
                onPress: () => setSupportModalOpen(true),
              },
              {
                id: 'datasource',
                kind: 'link',
                testID: 'account-datasource-row',
                icon: 'plug',
                filled: false,
                title: 'PostgreSQL API Sync',
                sub: `Live API (${apiSyncStatus}) · ${apiBaseUrl}`,
                onPress: () => {
                  syncWithBackend()
                    .then(ok => {
                      if (ok) {
                        setInfoNote('Synced fresh catalog & customer data from PostgreSQL.');
                      } else {
                        setInfoNote('Could not reach backend server. Ensure Node API is running.');
                      }
                    })
                    .catch(() => {});
                },
              },
            ] as AccountRowEntry[]
          ).map((entry, idx) => (
            <React.Fragment key={entry.id}>
              {idx > 0 ? (
                <View
                  style={[styles.divider, { backgroundColor: theme.divider }]}
                />
              ) : null}
              {entry.kind === 'switch' ? (
                <View style={styles.menuRow}>
                  <View
                    style={[
                      styles.menuIconBox,
                      { backgroundColor: entry.iconBg },
                    ]}>
                    <QuickDropIcon
                      name={entry.icon}
                      size={18}
                      color={entry.iconColor}
                      filled
                    />
                  </View>
                  <View style={styles.menuTextCol}>
                    <Text
                      style={[styles.menuTitle, { color: theme.textPrimary }]}>
                      {entry.title}
                    </Text>
                    <Text
                      style={[styles.menuSub, { color: theme.textSecondary }]}>
                      {entry.sub}
                    </Text>
                  </View>
                  <Switch
                    testID={entry.testID}
                    value={entry.value}
                    onValueChange={entry.onValueChange}
                    thumbColor={
                      entry.value || !theme.isDark ? '#FFFFFF' : '#D6D3D1'
                    }
                    trackColor={{
                      false: theme.chipBorder,
                      true: theme.brandOrange,
                    }}
                  />
                </View>
              ) : (
                <Pressable
                  testID={entry.testID}
                  onPress={entry.onPress}
                  style={styles.menuRow}>
                  <View
                    style={[
                      styles.menuIconBox,
                      { backgroundColor: theme.accentSoft },
                    ]}>
                    <QuickDropIcon
                      name={entry.icon}
                      size={18}
                      color={theme.brandOrange}
                      filled={entry.filled}
                    />
                  </View>
                  <View style={styles.menuTextCol}>
                    <Text
                      style={[styles.menuTitle, { color: theme.textPrimary }]}>
                      {entry.title}
                    </Text>
                    <Text
                      style={[styles.menuSub, { color: theme.textSecondary }]}>
                      {entry.sub}
                    </Text>
                  </View>
                  <QuickDropIcon
                    name="chevron-right"
                    size={17}
                    color={theme.textMuted}
                  />
                </Pressable>
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Notification Preferences */}
        <View
          style={[
            styles.groupedMenu,
            {
              backgroundColor: theme.cardBg,
              borderColor: theme.divider,
            },
          ]}>
          {(
            [
              {
                key: 'orderUpdates' as const,
                icon: 'bell' as QuickDropIconName,
                title: 'Live Order Alerts',
                sub: 'Rider arrival & doorstep OTP notifications',
                value: notificationPrefs.orderUpdates,
              },
              {
                key: 'dealAlerts' as const,
                icon: 'flame' as QuickDropIconName,
                title: 'Flash Deal Drops',
                sub: 'Weekend discounts & restock alerts',
                value: notificationPrefs.dealAlerts,
              },
            ] as const
          ).map((pref, idx) => (
            <React.Fragment key={pref.key}>
              {idx > 0 ? (
                <View
                  style={[styles.divider, { backgroundColor: theme.divider }]}
                />
              ) : null}
              <View style={styles.menuRow}>
                <View
                  style={[
                    styles.menuIconBox,
                    { backgroundColor: theme.accentSoft },
                  ]}>
                  <QuickDropIcon
                    name={pref.icon}
                    size={18}
                    color={theme.brandOrange}
                    filled
                  />
                </View>
                <View style={styles.menuTextCol}>
                  <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                    {pref.title}
                  </Text>
                  <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                    {pref.sub}
                  </Text>
                </View>
                <Switch
                  value={pref.value}
                  onValueChange={() => toggleNotificationPref(pref.key)}
                  thumbColor={
                    pref.value || !theme.isDark ? '#FFFFFF' : '#D6D3D1'
                  }
                  trackColor={{
                    false: theme.chipBorder,
                    true: theme.brandOrange,
                  }}
                />
              </View>
            </React.Fragment>
          ))}
        </View>

        {infoNote ? (
          <View
            style={[
              styles.noteBox,
              {
                backgroundColor: theme.accentSoft,
                borderColor: theme.accentBorder,
              },
            ]}>
            <Text style={[styles.noteText, { color: theme.brandOrangeDark }]}>
              {infoNote}
            </Text>
          </View>
        ) : null}

        {user.isLoggedIn ? (
          <Pressable
            testID="account-logout-btn"
            onPress={logout}
            style={[
              styles.logoutBtn,
              {
                backgroundColor: theme.cardBg,
                borderColor: theme.divider,
              },
            ]}>
            <Text style={[styles.logoutText, { color: theme.error }]}>
              Sign Out
            </Text>
          </Pressable>
        ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
  },
  responsiveShell: {
    width: '100%',
    alignSelf: 'center',
  },
  sheetInner: {
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  hero: {
    paddingHorizontal: 18,
    paddingBottom: 34,
    position: 'relative',
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  heroGlowLeft: {
    position: 'absolute',
    bottom: -48,
    left: -34,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  profileIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  avatarRing: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarMonogram: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  profileTextCol: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  passBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  passBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  contact: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 3,
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  verifiedText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '700',
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  sheet: {
    marginTop: -18,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  statsCard: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    paddingVertical: 14,
    alignItems: 'center',
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statSep: {
    width: 1,
    height: 28,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  groupedMenu: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  menuIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextCol: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  menuSub: {
    fontSize: 12,
    marginTop: 1,
  },
  divider: {
    height: 1,
  },
  noteBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  noteText: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
  },
  logoutBtn: {
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  referCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  referMeta: {
    flex: 1,
    minWidth: 0,
  },
  referTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  referTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  referSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  referBtn: {
    borderRadius: 10,
    paddingHorizontal: 13,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  referBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
});

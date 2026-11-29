import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import { formatIndianPhoneInput } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';

interface AccountScreenProps {
  theme: ThemePalette;
  topInset: number;
}

export function AccountScreen({ theme, topInset }: AccountScreenProps) {
  const {
    user,
    orders,
    addresses,
    favoriteIds,
    setAddressModalOpen,
    setCouponModalOpen,
    setAuthModalOpen,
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
    logout,
  } = useAppStore();

  const [infoNote, setInfoNote] = useState<string>('');

  return (
    <ScrollView
      testID="account-screen"
      showsVerticalScrollIndicator={false}
      style={{ backgroundColor: theme.surfaceAlt }}
      contentContainerStyle={styles.scrollContent}>
      {/* Hero Profile Banner */}
      <View
        style={[
          styles.hero,
          {
            backgroundColor: theme.heroOrange,
            paddingTop: topInset + 14,
          },
        ]}>
        <View pointerEvents="none" style={styles.heroGlow} />
        <View style={styles.profileRow}>
          <View>
            <View style={styles.nameRow}>
              <Text style={styles.name}>
                {user.isLoggedIn ? user.fullName : 'Guest Shopper'}
              </Text>
              {user.isPassMember ? (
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
            <Text style={styles.contact}>
              {user.isLoggedIn
                ? `+91 ${formatIndianPhoneInput(user.phone)} · ${user.email}`
                : 'Sign in to sync orders & wallet'}
            </Text>
          </View>

          <Pressable
            testID="edit-profile-btn"
            onPress={() => setAuthModalOpen(true)}
            style={styles.editBtn}>
            <Text style={styles.editBtnText}>
              {user.isLoggedIn ? 'Edit' : 'Sign In'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* White Rounded Sheet */}
      <View style={[styles.sheet, { backgroundColor: theme.surfaceAlt }]}>
        {/* Wallet & Stats Strip */}
        <View
          style={[
            styles.statsCard,
            {
              backgroundColor: theme.screenBg,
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
          <View style={styles.statCell}>
            <Text style={[styles.statValue, { color: theme.brandOrangeDark }]}>
              {user.loyaltyCoins}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              QuickCoins
            </Text>
          </View>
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

        {/* Grouped Menu Box (DemoApp style) */}
        <View
          style={[
            styles.groupedMenu,
            {
              backgroundColor: theme.screenBg,
              borderColor: theme.divider,
            },
          ]}>
          <Pressable
            onPress={() => setActiveTab('orders')}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="orders" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Your Orders
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Track deliveries or reorder in 1 tap
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-favorites-row"
            onPress={() => setFavoritesModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="heart" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Saved Items
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {favoriteIds.length} favourite items for 1-tap reorder
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-addresses-row"
            onPress={() => setAddressModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="pin" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Saved Addresses
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {addresses.length} delivery hubs configured
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            onPress={() => setCouponModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="tag" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Coupons & Offers
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                QUICK50, FIRSTDROP & weekend deals
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <View style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.successSoft }]}>
              <QuickDropIcon name="leaf" size={18} color={theme.vegGreen} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Pure Veg Mode
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Hide non-vegetarian items across catalog
              </Text>
            </View>
            <Switch
              value={vegOnly}
              onValueChange={setVegOnly}
              trackColor={{ false: theme.chipBorder, true: theme.brandOrange }}
            />
          </View>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-wallet-row"
            onPress={() => setWalletModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="wallet" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                QuickDrop Wallet
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Balance ₹{user.walletBalance} · Top up & passbook
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-pass-row"
            onPress={() => setPassModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="bolt" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                QuickDrop Pass
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {user.isPassMember
                  ? 'Active · Free delivery on orders ₹99+'
                  : 'Subscribe for ₹49/mo · Free delivery'}
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-lists-row"
            onPress={() => setListsModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="list" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Smart Shopping Lists
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {shoppingLists.length} curated & saved 1-tap baskets
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-subscriptions-row"
            onPress={() => setSubscriptionsModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="milk" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Daily Morning Subscriptions
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {subscriptions.length} active morning drop plans
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-rewards-row"
            onPress={() => setRewardsModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="gift" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Daily Drop Rewards
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                {dailyRewardClaimed
                  ? 'Today’s mystery box opened'
                  : 'Tap to win QuickDrop Cash or QuickCoins'}
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            testID="account-support-row"
            onPress={() => setSupportModalOpen(true)}
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="chat" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Help & Support
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Order issues, instant refunds & FAQs
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>

          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          <Pressable
            onPress={() =>
              setInfoNote(
                'Running on static mock data via src/services/quickDropApi.ts. Swap service handlers when backend is ready.',
              )
            }
            style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="plug" size={18} color={theme.brandOrange} />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Data Source Mode
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Static Mock Catalog · Backend-ready services
              </Text>
            </View>
            <QuickDropIcon name="chevron-right" size={17} color={theme.textMuted} />
          </Pressable>
        </View>

        {/* Notification Preferences */}
        <View
          style={[
            styles.groupedMenu,
            {
              backgroundColor: theme.screenBg,
              borderColor: theme.divider,
            },
          ]}>
          <View style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="bell" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Live Order Alerts
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Rider arrival & doorstep OTP notifications
              </Text>
            </View>
            <Switch
              value={notificationPrefs.orderUpdates}
              onValueChange={() => toggleNotificationPref('orderUpdates')}
              trackColor={{ false: theme.chipBorder, true: theme.brandOrange }}
            />
          </View>
          <View style={[styles.divider, { backgroundColor: theme.divider }]} />
          <View style={styles.menuRow}>
            <View style={[styles.menuIconBox, { backgroundColor: theme.accentSoft }]}>
              <QuickDropIcon name="flame" size={18} color={theme.brandOrange} filled />
            </View>
            <View style={styles.menuTextCol}>
              <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
                Flash Deal Drops
              </Text>
              <Text style={[styles.menuSub, { color: theme.textSecondary }]}>
                Weekend discounts & restock alerts
              </Text>
            </View>
            <Switch
              value={notificationPrefs.dealAlerts}
              onValueChange={() => toggleNotificationPref('dealAlerts')}
              trackColor={{ false: theme.chipBorder, true: theme.brandOrange }}
            />
          </View>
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
            onPress={logout}
            style={[
              styles.logoutBtn,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            <Text style={[styles.logoutText, { color: theme.error }]}>
              Sign Out
            </Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 32,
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
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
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
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
    fontWeight: '500',
    marginTop: 4,
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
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
  },
  referTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  referTitle: {
    fontSize: 13.5,
    fontWeight: '800',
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
  },
  referBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
});

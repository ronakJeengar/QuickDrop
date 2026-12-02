import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface PassModalProps {
  theme: ThemePalette;
}

const BENEFITS = [
  'FREE delivery on every order above ₹99 (vs ₹199)',
  'Priority picking & packing at dark stores',
  'Zero late-night or rain surge delivery fees',
  'Exclusive member flash drops every weekend',
];

export function PassModal({ theme }: PassModalProps) {
  const r = useResponsive();
  const {
    isPassModalOpen,
    setPassModalOpen,
    user,
    togglePassMembership,
    storefrontConfig,
  } = useAppStore();
  const passPlanPrice = storefrontConfig.pricing.passPlanPrice;

  return (
    <Modal
      visible={isPassModalOpen}
      transparent
      animationType="fade"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setPassModalOpen(false)}>
      <View
        style={[
          styles.backdrop,
          {
            backgroundColor: theme.overlayBackdrop,
            paddingLeft: r.safeLeft,
            paddingRight: r.safeRight,
          },
        ]}>
        <View
          testID="pass-modal"
          style={[
            styles.card,
            { backgroundColor: theme.screenBg, maxWidth: r.dialogMaxWidth },
          ]}>
          <View
            style={[styles.heroBanner, { backgroundColor: theme.heroOrange }]}>
            <View style={styles.heroTop}>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.badgeYellowBg },
                ]}>
                <Text
                  style={[styles.badgeText, { color: theme.badgeYellowText }]}>
                  QUICKDROP PASS
                </Text>
              </View>
              <Pressable onPress={() => setPassModalOpen(false)}>
                <QuickDropIcon name="close" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={styles.heroTitle}>
              {user.isPassMember
                ? 'Your Pass is Active!'
                : `Unlock Free Delivery at ₹${passPlanPrice}/mo`}
            </Text>
            <Text style={styles.heroSub}>
              Save up to ₹650 every month on quick grocery runs
            </Text>
          </View>

          <View style={styles.body}>
            {BENEFITS.map(item => (
              <View key={item} style={styles.benefitRow}>
                <QuickDropIcon name="check" size={14} color={theme.success} />
                <Text
                  style={[styles.benefitText, { color: theme.textPrimary }]}>
                  {item}
                </Text>
              </View>
            ))}

            <Pressable
              testID="toggle-pass-btn"
              onPress={() => {
                togglePassMembership();
                setPassModalOpen(false);
              }}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: user.isPassMember
                    ? theme.chipBg
                    : theme.brandOrange,
                  borderColor: user.isPassMember
                    ? theme.chipBorder
                    : theme.brandOrange,
                },
              ]}>
              <Text
                style={[
                  styles.actionBtnText,
                  user.isPassMember
                    ? { color: theme.textPrimary }
                    : styles.actionTextWhite,
                ]}>
                {user.isPassMember
                  ? 'Pause Auto-Renewal'
                  : `Activate Pass · ₹${passPlanPrice}/mo`}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    overflow: 'hidden',
  },
  heroBanner: {
    padding: 18,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 4,
  },
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
  },
  body: {
    padding: 18,
    gap: 10,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  benefitText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  actionBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  actionTextWhite: {
    color: '#FFFFFF',
  },
});

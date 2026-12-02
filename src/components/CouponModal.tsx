import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { computeCouponDiscount } from '../services/quickDropApi';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface CouponModalProps {
  theme: ThemePalette;
}

export function CouponModal({ theme }: CouponModalProps) {
  const r = useResponsive();
  const {
    isCouponModalOpen,
    setCouponModalOpen,
    coupons,
    totals,
    appliedCouponCode,
    applyCoupon,
  } = useAppStore();

  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');

  const handleApplyInput = () => {
    const clean = codeInput.trim().toUpperCase();
    const coupon = coupons.find(c => c.code.toUpperCase() === clean);
    if (!coupon) {
      setError('Invalid promo code. Try FIRSTDROP, QUICK50, or WEEKEND20');
      return;
    }
    if (totals.itemTotal < coupon.minOrder) {
      setError(`Add ₹${coupon.minOrder - totals.itemTotal} more to apply ${coupon.code}`);
      return;
    }
    applyCoupon(coupon.code);
    setCodeInput('');
    setError('');
    setCouponModalOpen(false);
  };

  return (
    <Modal
      visible={isCouponModalOpen}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setCouponModalOpen(false)}>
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
          testID="coupon-modal"
          style={[
            styles.sheet,
            {
              backgroundColor: theme.screenBg,
              maxWidth: r.sheetMaxWidth,
              maxHeight: r.sheetMaxHeight,
            },
          ]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Coupons & Offers
            </Text>
            <Pressable
              testID="close-coupon-modal"
              onPress={() => setCouponModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
              <QuickDropIcon
                name="close"
                size={15}
                color={theme.textPrimary}
              />
            </Pressable>
          </View>

          <View style={styles.inputRow}>
            <TextInput
              testID="coupon-code-input"
              value={codeInput}
              onChangeText={val => {
                setCodeInput(val.toUpperCase());
                setError('');
              }}
              placeholder="Enter promo code (e.g. FIRSTDROP)"
              placeholderTextColor={theme.textMuted}
              autoCapitalize="characters"
              style={[
                styles.input,
                {
                  borderColor: error ? theme.error : theme.inputBorder,
                  color: theme.textPrimary,
                },
              ]}
            />
            <Pressable
              testID="apply-coupon-input-btn"
              onPress={handleApplyInput}
              style={[
                styles.applyBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.applyBtnText}>APPLY</Text>
            </Pressable>
          </View>

          {error ? (
            <Text style={[styles.errorText, { color: theme.error }]}>
              {error}
            </Text>
          ) : null}

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}>
            {coupons.map(coupon => {
              const eligible = totals.itemTotal >= coupon.minOrder;
              const isApplied = appliedCouponCode === coupon.code;
              const saving = computeCouponDiscount(coupon, totals.itemTotal);
              return (
                <View
                  key={coupon.code}
                  style={[
                    styles.couponCard,
                    {
                      borderColor: isApplied
                        ? theme.brandOrange
                        : theme.divider,
                      backgroundColor: isApplied
                        ? theme.accentSoft
                        : theme.screenBg,
                    },
                  ]}>
                  <View style={styles.couponTop}>
                    <View
                      style={[
                        styles.codeBadge,
                        { backgroundColor: theme.badgeYellowBg },
                      ]}>
                      <Text
                        style={[
                          styles.codeText,
                          { color: theme.badgeYellowText },
                        ]}>
                        {coupon.code}
                      </Text>
                    </View>

                    <Pressable
                      testID={`apply-coupon-${coupon.code}`}
                      disabled={!eligible}
                      onPress={() => {
                        applyCoupon(coupon.code);
                        setCouponModalOpen(false);
                      }}
                      style={[
                        styles.cardApplyBtn,
                        {
                          backgroundColor: eligible
                            ? theme.brandOrange
                            : theme.chipBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.cardApplyText,
                          eligible ? styles.cardApplyTextActive : { color: theme.textMuted },
                        ]}>
                        {isApplied ? 'APPLIED' : 'APPLY'}
                      </Text>
                    </Pressable>
                  </View>

                  <Text
                    style={[styles.couponTitle, { color: theme.textPrimary }]}>
                    {coupon.title}
                  </Text>
                  <Text
                    style={[
                      styles.couponDesc,
                      { color: theme.textSecondary },
                    ]}>
                    {eligible
                      ? `Save ₹${saving} on this order · ${coupon.description}`
                      : `Add ₹${coupon.minOrder - totals.itemTotal} more to unlock this offer`}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 18,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    height: 46,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '600',
  },
  applyBtn: {
    borderRadius: 12,
    paddingHorizontal: 18,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 18,
    marginTop: 6,
  },
  list: {
    padding: 18,
    gap: 10,
  },
  couponCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
  },
  couponTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  codeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  codeText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  cardApplyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  cardApplyText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  cardApplyTextActive: {
    color: '#FFFFFF',
  },
  couponTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    marginBottom: 3,
  },
  couponDesc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
});

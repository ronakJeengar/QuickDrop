import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductSvgArt } from './svg/ProductSvgArt';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { EmptyStateSvg } from './svg/QuickDropIllustrations';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface SubscriptionsModalProps {
  theme: ThemePalette;
}

export function SubscriptionsModal({ theme }: SubscriptionsModalProps) {
  const r = useResponsive();
  const {
    isSubscriptionsModalOpen,
    setSubscriptionsModalOpen,
    subscriptions,
    products,
    toggleSubscriptionPause,
    cancelSubscription,
  } = useAppStore();

  return (
    <Modal
      visible={isSubscriptionsModalOpen}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setSubscriptionsModalOpen(false)}>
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
          testID="subscriptions-modal"
          style={[
            styles.sheet,
            {
              backgroundColor: theme.screenBg,
              maxWidth: r.sheetMaxWidth,
              maxHeight: r.sheetMaxHeight,
            },
          ]}>
          <View style={styles.header}>
            <View style={styles.headerMeta}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Daily Morning Subscriptions
              </Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Auto-delivered by 7:00 AM · Pause or edit anytime
              </Text>
            </View>
            <Pressable
              testID="close-subscriptions-modal"
              onPress={() => setSubscriptionsModalOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.chipBg }]}>
              <QuickDropIcon
                name="close"
                size={15}
                color={theme.textPrimary}
              />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}>
            {subscriptions.length === 0 ? (
              <View style={styles.emptyBox}>
                <EmptyStateSvg kind="daily" size={98} />
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                  No active subscriptions
                </Text>
                <Text
                  style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Open any daily essential like milk, bread, or eggs and tap
                  Subscribe Daily.
                </Text>
              </View>
            ) : (
              subscriptions.map(sub => {
                const product = products.find(p => p.id === sub.productId);
                const variant = product?.variants.find(
                  v => v.id === sub.variantId,
                );
                if (!product || !variant) {
                  return null;
                }
                return (
                  <View
                    key={sub.id}
                    testID={`sub-card-${sub.id}`}
                    style={[
                      styles.subCard,
                      {
                        borderColor: sub.paused
                          ? theme.divider
                          : theme.brandOrange,
                        backgroundColor: theme.screenBg,
                      },
                    ]}>
                    <View style={styles.subTop}>
                      <ProductSvgArt
                        productId={product.id}
                        categoryId={product.categoryId}
                        size={34}
                      />
                      <View style={styles.subMeta}>
                        <Text
                          style={[
                            styles.subName,
                            { color: theme.textPrimary },
                          ]}>
                          {product.name} ({variant.label})
                        </Text>
                        <Text
                          style={[
                            styles.subInfo,
                            { color: theme.textSecondary },
                          ]}>
                          {sub.frequency} · {sub.slotLabel} · ₹{variant.price}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          {
                            backgroundColor: sub.paused
                              ? theme.chipBg
                              : theme.successSoft,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.statusText,
                            {
                              color: sub.paused
                                ? theme.textSecondary
                                : theme.success,
                            },
                          ]}>
                          {sub.paused ? 'PAUSED' : 'ACTIVE'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.actionsRow}>
                      <Pressable
                        testID={`toggle-sub-${sub.id}`}
                        onPress={() => toggleSubscriptionPause(sub.id)}
                        style={[
                          styles.btn,
                          {
                            backgroundColor: theme.chipBg,
                            borderColor: theme.chipBorder,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.btnText,
                            { color: theme.textPrimary },
                          ]}>
                          {sub.paused ? 'Resume' : 'Pause'}
                        </Text>
                      </Pressable>
                      <Pressable
                        testID={`cancel-sub-${sub.id}`}
                        onPress={() => cancelSubscription(sub.id)}
                        style={[
                          styles.btn,
                          {
                            backgroundColor: theme.errorSoft,
                            borderColor: theme.error,
                          },
                        ]}>
                        <Text
                          style={[styles.btnText, { color: theme.error }]}>
                          Cancel
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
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
    maxHeight: '84%',
    paddingTop: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    paddingHorizontal: 18,
    paddingBottom: 28,
    gap: 12,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
  },
  subCard: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 14,
  },
  subTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  subMeta: {
    flex: 1,
  },
  subName: {
    fontSize: 14,
    fontWeight: '800',
  },
  subInfo: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  btn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

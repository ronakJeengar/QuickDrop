import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DeliveryScooterHeroSvg from '../assets/svg/delivery-scooter-hero.svg';
import { LiveDeliveryMap } from '../components/LiveDeliveryMap';
import { ProductSvgArt } from '../components/svg/ProductSvgArt';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';
import { OrderStage } from '../types/commerce';

interface OrderTrackingScreenProps {
  theme: ThemePalette;
  topInset: number;
  bottomInset: number;
}

const STAGES: { key: OrderStage; title: string; subtitle: string }[] = [
  {
    key: 'confirmed',
    title: 'Order Confirmed',
    subtitle: 'Dark store received your order',
  },
  {
    key: 'packing',
    title: 'Packing Your Bag',
    subtitle: 'Items picked & quality-checked',
  },
  {
    key: 'assigned',
    title: 'Delivery Partner Assigned',
    subtitle: 'Rider picked up bag from dark store',
  },
  {
    key: 'out_for_delivery',
    title: 'Out for Delivery',
    subtitle: 'Zipping through your neighbourhood',
  },
  {
    key: 'delivered',
    title: 'Delivered',
    subtitle: 'Handed over at your doorstep',
  },
];

export function OrderTrackingScreen({
  theme,
  topInset,
  bottomInset,
}: OrderTrackingScreenProps) {
  const r = useResponsive();
  const {
    activeTrackingOrder,
    setActiveTrackingOrderId,
    advanceOrderStage,
    cancelOrder,
    setSupportModalOpen,
    rateOrder,
    sendRiderMessage,
    updateOrderDeliveryNote,
    addPostOrderTip,
    setInvoiceOrder,
    showToast,
    storefrontConfig,
  } = useAppStore();
  const deliveryChips = storefrontConfig.deliveryInstructionChips;
  const riderQuickMessages = storefrontConfig.riderQuickMessages;
  const tipAmounts = storefrontConfig.tipAmounts;

  const [riderFeedback, setRiderFeedback] = useState<string>('');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(540);
  const [autoSimulate, setAutoSimulate] = useState<boolean>(false);
  const [showChat, setShowChat] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');

  useEffect(() => {
    if (activeTrackingOrder) {
      setSecondsRemaining(Math.max(60, activeTrackingOrder.etaMins * 60));
    }
  }, [activeTrackingOrder]);

  useEffect(() => {
    if (
      !activeTrackingOrder ||
      activeTrackingOrder.stage === 'delivered' ||
      activeTrackingOrder.stage === 'cancelled'
    ) {
      setAutoSimulate(false);
      return;
    }
    const timer = setInterval(() => {
      setSecondsRemaining(prev => (prev > 15 ? prev - 1 : 15));
    }, 1000);
    if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
      (timer as { unref: () => void }).unref();
    }
    return () => clearInterval(timer);
  }, [activeTrackingOrder]);

  useEffect(() => {
    if (
      !autoSimulate ||
      !activeTrackingOrder ||
      activeTrackingOrder.stage === 'delivered' ||
      activeTrackingOrder.stage === 'cancelled'
    ) {
      return;
    }
    const simTimer = setInterval(() => {
      advanceOrderStage(activeTrackingOrder.id);
    }, 3500);
    if (typeof simTimer === 'object' && simTimer !== null && 'unref' in simTimer) {
      (simTimer as { unref: () => void }).unref();
    }
    return () => clearInterval(simTimer);
  }, [autoSimulate, activeTrackingOrder, advanceOrderStage]);

  if (!activeTrackingOrder) {
    return null;
  }

  const mm = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
  const ss = String(secondsRemaining % 60).padStart(2, '0');
  const currentIdx = STAGES.findIndex(s => s.key === activeTrackingOrder.stage);
  const isDelivered = activeTrackingOrder.stage === 'delivered';
  const isCancelled = activeTrackingOrder.stage === 'cancelled';
  const canCancel =
    activeTrackingOrder.stage === 'confirmed' ||
    activeTrackingOrder.stage === 'packing';

  const handleSendChat = () => {
    if (!chatInput.trim()) {
      return;
    }
    sendRiderMessage(activeTrackingOrder.id, chatInput);
    setChatInput('');
  };

  return (
    <Modal
      visible={Boolean(activeTrackingOrder)}
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setActiveTrackingOrderId(null)}>
      <View
        testID="order-tracking-screen"
        style={[styles.root, { backgroundColor: theme.surfaceAlt }]}>
        {/* Hero ETA Header */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: theme.heroOrange,
              paddingTop: topInset + 10,
              paddingLeft: r.pagePaddingX + r.headerSafeLeft,
              paddingRight: r.pagePaddingX + r.headerSafeRight,
            },
          ]}>
          <View style={[styles.responsiveShell, { maxWidth: r.narrowMaxWidth }]}>
          <View style={styles.topRow}>
            <Pressable
              testID="close-tracking-btn"
              onPress={() => setActiveTrackingOrderId(null)}
              style={styles.backBtn}>
              <QuickDropIcon
                name="arrow-left"
                size={21}
                color="#FFFFFF"
                strokeWidth={2.3}
              />
            </Pressable>
            <View style={styles.headerMeta}>
              <Text style={styles.orderCode}>
                Order #{activeTrackingOrder.orderNumber}
              </Text>
              <Text style={styles.hubSub}>{activeTrackingOrder.hubName}</Text>
            </View>
            <Pressable
              testID="share-tracking-btn"
              onPress={() =>
                showToast(
                  `Live tracking link copied for #${activeTrackingOrder.orderNumber}`,
                )
              }
              style={styles.shareBtn}>
              <Text style={styles.shareBtnText}>Share</Text>
            </Pressable>
            <View
              style={[
                styles.otpBadge,
                { backgroundColor: theme.badgeYellowBg },
              ]}>
              <Text
                style={[styles.otpText, { color: theme.badgeYellowText }]}>
                PIN: {activeTrackingOrder.otp}
              </Text>
            </View>
          </View>

          <Text style={[styles.etaHeadline, { fontSize: r.fs(24) }]}>
            {isCancelled
              ? 'Order Cancelled'
              : isDelivered
                ? 'Order Delivered! 🎉'
                : `Arriving in ${mm}:${ss}`}
          </Text>
          <Text style={styles.etaSub}>
            {isCancelled
              ? activeTrackingOrder.cancelReason ?? 'Refund processed if prepaid'
              : STAGES[currentIdx]?.subtitle ?? 'Preparing your order'}
          </Text>
          </View>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          overScrollMode="never"
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.body,
            styles.responsiveShell,
            {
              maxWidth: r.narrowMaxWidth,
              paddingLeft: r.pagePaddingX + r.safeLeft,
              paddingRight: r.pagePaddingX + r.safeRight,
              paddingBottom: Math.max(bottomInset, 16) + 16,
            },
          ]}>
          {/* Animated Live Delivery Map */}
          <LiveDeliveryMap
            theme={theme}
            stage={activeTrackingOrder.stage}
            riderName={activeTrackingOrder.riderName}
            riderVehicle={activeTrackingOrder.riderVehicle}
            distanceKm={activeTrackingOrder.riderDistanceKm}
            checkpoint={activeTrackingOrder.riderCheckpoint}
            etaMins={activeTrackingOrder.etaMins}
            autoSimulate={autoSimulate}
            onToggleAutoSimulate={() => setAutoSimulate(prev => !prev)}
          />

          {/* Simulation & Quick Action Controls */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            {!isDelivered && !isCancelled ? (
              <View style={styles.trackingActionsRow}>
                <Pressable
                  testID="advance-stage-btn"
                  onPress={() => advanceOrderStage(activeTrackingOrder.id)}
                  style={[
                    styles.demoAdvanceBtn,
                    {
                      backgroundColor: theme.accentSoft,
                      borderColor: theme.accentBorder,
                    },
                  ]}>
                  <QuickDropIcon
                    name="bolt"
                    size={13}
                    color={theme.brandOrangeDark}
                    filled
                  />
                  <Text
                    style={[
                      styles.demoAdvanceText,
                      { color: theme.brandOrangeDark },
                    ]}>
                    Next Step (Demo)
                  </Text>
                </Pressable>
                {canCancel ? (
                  <Pressable
                    testID="tracking-cancel-btn"
                    onPress={() => {
                      cancelOrder(activeTrackingOrder.id);
                      setActiveTrackingOrderId(null);
                    }}
                    style={[
                      styles.cancelSmallBtn,
                      {
                        backgroundColor: theme.errorSoft,
                        borderColor: theme.error,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.cancelSmallText,
                        { color: theme.error },
                      ]}>
                      Cancel
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : isDelivered ? (
              <View
                style={[
                  styles.podBanner,
                  { backgroundColor: theme.successSoft },
                ]}>
                <QuickDropIcon name="check" size={14} color={theme.success} />
                <Text style={[styles.podText, { color: theme.success }]}>
                  Handed over safely · Security PIN {activeTrackingOrder.otp}{' '}
                  verified
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => setSupportModalOpen(true)}
              style={[
                styles.helpLinkBtn,
                { borderTopColor: theme.divider },
              ]}>
              <QuickDropIcon
                name="chat"
                size={14}
                color={theme.brandOrange}
              />
              <Text style={[styles.helpLinkText, { color: theme.brandOrange }]}>
                Need help with this order?
              </Text>
            </Pressable>
          </View>

          {/* Delivery Partner Card + Live Chat */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            <View style={styles.riderRow}>
              <View
                style={[
                  styles.riderAvatar,
                  { backgroundColor: theme.accentSoft },
                ]}>
                <DeliveryScooterHeroSvg width={36} height={28} />
              </View>
              <View style={styles.riderMeta}>
                <Text style={[styles.riderName, { color: theme.textPrimary }]}>
                  {activeTrackingOrder.riderName}
                </Text>
                <View style={styles.riderSubRow}>
                  <QuickDropIcon
                    name="star"
                    size={11}
                    color={theme.ratingGold}
                    filled
                  />
                  <Text
                    style={[styles.riderSub, { color: theme.textSecondary }]}>
                    {activeTrackingOrder.riderRating} · Verified Delivery
                    Partner
                  </Text>
                </View>
              </View>
              <Pressable
                testID="toggle-rider-chat-btn"
                onPress={() => setShowChat(prev => !prev)}
                style={[
                  styles.chatToggleBtn,
                  {
                    backgroundColor: showChat
                      ? theme.chipSelectedBg
                      : theme.chipBg,
                    borderColor: showChat
                      ? theme.brandOrange
                      : theme.chipBorder,
                  },
                ]}>
                <Text
                  style={[
                    styles.chatToggleText,
                    {
                      color: showChat
                        ? theme.brandOrangeDark
                        : theme.textPrimary,
                    },
                  ]}>
                  Chat
                </Text>
              </Pressable>
              <Pressable
                testID="call-rider-btn"
                onPress={() =>
                  setRiderFeedback(
                    `Calling ${activeTrackingOrder.riderName} (${activeTrackingOrder.riderPhone}) — static demo`,
                  )
                }
                style={[
                  styles.callBtn,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.callBtnText}>Call</Text>
              </Pressable>
            </View>

            {riderFeedback ? (
              <Text style={[styles.feedback, { color: theme.success }]}>
                {riderFeedback}
              </Text>
            ) : null}

            {/* Expandable Rider Chat Thread */}
            {showChat ? (
              <View
                testID="rider-chat-box"
                style={[
                  styles.chatBox,
                  {
                    borderTopColor: theme.divider,
                    backgroundColor: theme.surfaceAlt,
                  },
                ]}>
                {(activeTrackingOrder.riderMessages ?? []).map(msg => {
                  const isUser = msg.sender === 'user';
                  return (
                    <View
                      key={msg.id}
                      style={[
                        styles.msgBubble,
                        isUser ? styles.msgUser : styles.msgRider,
                        {
                          backgroundColor: isUser
                            ? theme.brandOrange
                            : theme.screenBg,
                          borderColor: theme.divider,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.msgText,
                          isUser
                            ? styles.msgTextUser
                            : { color: theme.textPrimary },
                        ]}>
                        {msg.text}
                      </Text>
                    </View>
                  );
                })}

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.quickMsgsRow}>
                  {riderQuickMessages.map(quick => (
                    <Pressable
                      key={quick}
                      testID={`quick-msg-${quick}`}
                      onPress={() =>
                        sendRiderMessage(activeTrackingOrder.id, quick)
                      }
                      style={[
                        styles.quickMsgChip,
                        {
                          backgroundColor: theme.screenBg,
                          borderColor: theme.chipBorder,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.quickMsgText,
                          { color: theme.brandOrangeDark },
                        ]}>
                        {quick}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                <View style={styles.chatInputRow}>
                  <TextInput
                    testID="rider-chat-input"
                    value={chatInput}
                    onChangeText={setChatInput}
                    onSubmitEditing={handleSendChat}
                    placeholder="Message delivery partner..."
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.chatInput,
                      {
                        backgroundColor: theme.screenBg,
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <Pressable
                    testID="send-rider-chat-btn"
                    onPress={handleSendChat}
                    style={[
                      styles.sendBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.sendBtnText}>Send</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>

          {/* Mid-Order Instructions & Tip */}
          {!isCancelled ? (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: theme.screenBg,
                  borderColor: theme.divider,
                },
              ]}>
              {!isDelivered ? (
                <>
                  <Text
                    style={[styles.cardTitle, { color: theme.textPrimary }]}>
                    Update Doorstep Instructions
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.quickMsgsRow}>
                    {deliveryChips.map(chip => {
                      const active = activeTrackingOrder.deliveryNote === chip;
                      return (
                        <Pressable
                          key={chip}
                          onPress={() =>
                            updateOrderDeliveryNote(
                              activeTrackingOrder.id,
                              chip,
                            )
                          }
                          style={[
                            styles.quickMsgChip,
                            {
                              backgroundColor: active
                                ? theme.chipSelectedBg
                                : theme.chipBg,
                              borderColor: active
                                ? theme.brandOrange
                                : theme.chipBorder,
                            },
                          ]}>
                          <Text
                            style={[
                              styles.quickMsgText,
                              {
                                color: active
                                  ? theme.brandOrangeDark
                                  : theme.textSecondary,
                              },
                            ]}>
                            {chip}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </>
              ) : null}

              <Text
                style={[
                  styles.cardTitle,
                  !isDelivered && styles.tipTitleSpacing,
                  { color: theme.textPrimary },
                ]}>
                Tip {activeTrackingOrder.riderName.split(' ')[0]} for Speedy
                Delivery
              </Text>
              <View style={styles.tipsRow}>
                {tipAmounts.slice(0, 3).map(amt => (
                  <Pressable
                    key={amt}
                    testID={`post-tip-${amt}`}
                    onPress={() =>
                      addPostOrderTip(activeTrackingOrder.id, amt)
                    }
                    style={[
                      styles.tipBtn,
                      {
                        backgroundColor: theme.accentSoft,
                        borderColor: theme.accentBorder,
                      },
                    ]}>
                    <Text
                      style={[styles.tipBtnText, { color: theme.brandOrange }]}>
                      +₹{amt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* 5-Stage Timeline */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Live Status Timeline
            </Text>

            {STAGES.map((stage, idx) => {
              const completed = idx <= currentIdx;
              const isCurrent = idx === currentIdx;
              return (
                <View key={stage.key} style={styles.stageRow}>
                  <View style={styles.timelineCol}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: completed
                            ? theme.brandOrange
                            : theme.chipBg,
                          borderColor: isCurrent
                            ? theme.badgeYellowBg
                            : completed
                              ? theme.brandOrange
                              : theme.chipBorder,
                        },
                      ]}
                    />
                    {idx < STAGES.length - 1 ? (
                      <View
                        style={[
                          styles.line,
                          {
                            backgroundColor:
                              idx < currentIdx
                                ? theme.brandOrange
                                : theme.divider,
                          },
                        ]}
                      />
                    ) : null}
                  </View>

                  <View style={styles.stageInfo}>
                    <Text
                      style={[
                        styles.stageTitle,
                        isCurrent
                          ? styles.stageTitleCurrent
                          : styles.stageTitleDefault,
                        {
                          color: completed
                            ? theme.textPrimary
                            : theme.textMuted,
                        },
                      ]}>
                      {stage.title}
                    </Text>
                    <Text
                      style={[
                        styles.stageSub,
                        { color: theme.textSecondary },
                      ]}>
                      {stage.subtitle}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Interactive 5-Star Rating when delivered */}
          {isDelivered ? (
            <View
              testID="order-rating-card"
              style={[
                styles.card,
                {
                  backgroundColor: theme.screenBg,
                  borderColor: theme.brandOrange,
                },
              ]}>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                Rate Your 10-Min Delivery
              </Text>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map(star => {
                  const active = (activeTrackingOrder.ratingGiven ?? 0) >= star;
                  return (
                    <Pressable
                      key={star}
                      testID={`rate-star-${star}`}
                      onPress={() => rateOrder(activeTrackingOrder.id, star)}
                      style={[
                        styles.starBtn,
                        {
                          backgroundColor: active
                            ? theme.badgeYellowBg
                            : theme.chipBg,
                          borderColor: active
                            ? theme.brandOrange
                            : theme.chipBorder,
                        },
                      ]}>
                      <QuickDropIcon
                        name="star"
                        size={20}
                        color={
                          active ? theme.badgeYellowText : theme.textMuted
                        }
                        filled={active}
                      />
                    </Pressable>
                  );
                })}
              </View>
              {activeTrackingOrder.ratingGiven ? (
                <Text style={[styles.ratingThanks, { color: theme.success }]}>
                  Thanks for rating {activeTrackingOrder.ratingGiven}/5 stars!
                </Text>
              ) : null}
            </View>
          ) : null}

          {/* Items Summary */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.screenBg,
                borderColor: theme.divider,
              },
            ]}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              Items in this Shipment ({activeTrackingOrder.items.length})
            </Text>
            {activeTrackingOrder.items.map(item => (
              <View
                key={`${item.productId}-${item.variantId}`}
                style={styles.itemLine}>
                <View style={styles.itemLeftRow}>
                  <ProductSvgArt productId={item.productId} size={22} />
                  <Text style={[styles.itemName, { color: theme.textPrimary }]}>
                    {item.quantity}x {item.name} ({item.variantLabel})
                  </Text>
                </View>
                <Text style={[styles.itemCost, { color: theme.textPrimary }]}>
                  ₹{item.price * item.quantity}
                </Text>
              </View>
            ))}
            <View
              style={[styles.totalRow, { borderTopColor: theme.divider }]}>
              <Text style={[styles.totalLabel, { color: theme.textPrimary }]}>
                Total Paid ({activeTrackingOrder.paymentMethod.toUpperCase()})
              </Text>
              <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                ₹{activeTrackingOrder.grandTotal}
              </Text>
            </View>
            <Pressable
              testID="tracking-invoice-btn"
              onPress={() => setInvoiceOrder(activeTrackingOrder)}
              style={[
                styles.helpLinkBtn,
                { borderTopColor: theme.divider },
              ]}>
              <QuickDropIcon
                name="receipt"
                size={14}
                color={theme.brandOrange}
              />
              <Text style={[styles.helpLinkText, { color: theme.brandOrange }]}>
                View Tax Invoice / Receipt
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  responsiveShell: {
    width: '100%',
    alignSelf: 'center',
  },
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  backBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
  },
  orderCode: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  hubSub: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
  },
  shareBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    flexShrink: 0,
  },
  shareBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  otpBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    flexShrink: 0,
  },
  otpText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  etaHeadline: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  etaSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  body: {
    padding: 14,
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  trackingActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoAdvanceBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  demoAdvanceText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  cancelSmallBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelSmallText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  podBanner: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  podText: {
    fontSize: 12.5,
    fontWeight: '700',
    flex: 1,
  },
  helpLinkBtn: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  helpLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 10,
  },
  tipTitleSpacing: {
    marginTop: 14,
  },
  stageRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineCol: {
    alignItems: 'center',
    width: 18,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
  },
  line: {
    width: 2,
    height: 28,
    marginVertical: 2,
  },
  stageInfo: {
    flex: 1,
    paddingBottom: 12,
  },
  stageTitle: {
    fontSize: 13.5,
  },
  stageTitleCurrent: {
    fontWeight: '800',
  },
  stageTitleDefault: {
    fontWeight: '700',
  },
  stageSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  riderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  riderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderMeta: {
    flex: 1,
    minWidth: 0,
  },
  riderName: {
    fontSize: 15,
    fontWeight: '800',
  },
  riderSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    minWidth: 0,
  },
  riderSub: {
    fontSize: 11.5,
    flexShrink: 1,
  },
  chatToggleBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  chatToggleText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  callBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  callBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  feedback: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  chatBox: {
    marginTop: 12,
    borderTopWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  msgBubble: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    maxWidth: '86%',
  },
  msgUser: {
    alignSelf: 'flex-end',
  },
  msgRider: {
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  msgText: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  msgTextUser: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  quickMsgsRow: {
    gap: 7,
    paddingVertical: 2,
  },
  quickMsgChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  quickMsgText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  chatInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
    paddingHorizontal: 10,
    fontSize: 12.5,
  },
  sendBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  tipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tipBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  itemLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  itemLeftRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  itemName: {
    fontSize: 13,
    flex: 1,
  },
  itemCost: {
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 0,
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
    flex: 1,
  },
  totalVal: {
    fontSize: 15,
    fontWeight: '800',
    flexShrink: 0,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  starBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingThanks: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 8,
  },
});

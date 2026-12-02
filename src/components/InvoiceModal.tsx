import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { QuickDropIcon } from './svg/QuickDropIcons';
import { useAppStore } from '../store/AppStore';
import {
  MODAL_SUPPORTED_ORIENTATIONS,
  ThemePalette,
  useResponsive,
} from '../theme';

interface InvoiceModalProps {
  theme: ThemePalette;
}

export function InvoiceModal({ theme }: InvoiceModalProps) {
  const r = useResponsive();
  const { invoiceOrder, setInvoiceOrder, showToast } = useAppStore();

  if (!invoiceOrder) {
    return null;
  }

  const gstIncluded = Math.round(invoiceOrder.itemTotal * 0.05);
  const taxableValue = invoiceOrder.itemTotal - gstIncluded;

  return (
    <Modal
      visible={Boolean(invoiceOrder)}
      transparent
      animationType="slide"
      supportedOrientations={MODAL_SUPPORTED_ORIENTATIONS}
      onRequestClose={() => setInvoiceOrder(null)}>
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
          testID="invoice-modal"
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
                Tax Invoice / Receipt
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.subtitle, { color: theme.textSecondary }]}>
                Order #{invoiceOrder.orderNumber} · {invoiceOrder.createdAt}
              </Text>
            </View>
            <Pressable
              testID="close-invoice-modal"
              onPress={() => setInvoiceOrder(null)}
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
            {/* Seller & Hub Metadata */}
            <View
              style={[
                styles.metaCard,
                {
                  backgroundColor: theme.surfaceAlt,
                  borderColor: theme.divider,
                },
              ]}>
              <Text style={[styles.metaHeading, { color: theme.textPrimary }]}>
                QuickDrop Instant Retail Pvt. Ltd.
              </Text>
              <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
                Fulfilled by: {invoiceOrder.hubName}
              </Text>
              <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
                GSTIN: 29AAACQ9481K1Z5 · HSN: 2106
              </Text>
              <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
                Delivered to: {invoiceOrder.addressSummary}
              </Text>
            </View>

            {/* Line Items */}
            <View
              style={[
                styles.tableCard,
                {
                  borderColor: theme.divider,
                  backgroundColor: theme.screenBg,
                },
              ]}>
              <Text style={[styles.tableTitle, { color: theme.textPrimary }]}>
                Items ({invoiceOrder.items.length})
              </Text>
              {invoiceOrder.items.map(item => (
                <View
                  key={`${item.productId}-${item.variantId}`}
                  style={styles.lineRow}>
                  <Text
                    style={[styles.lineName, { color: theme.textPrimary }]}>
                    {item.quantity}x {item.name} ({item.variantLabel})
                  </Text>
                  <Text
                    style={[styles.lineAmount, { color: theme.textPrimary }]}>
                    ₹{item.price * item.quantity}
                  </Text>
                </View>
              ))}

              {invoiceOrder.freeGiftTitle ? (
                <View style={styles.lineRow}>
                  <View style={styles.giftLineLeft}>
                    <QuickDropIcon
                      name="gift"
                      size={13}
                      color={theme.success}
                    />
                    <Text style={[styles.lineName, { color: theme.success }]}>
                      {invoiceOrder.freeGiftTitle}
                    </Text>
                  </View>
                  <Text style={[styles.lineAmount, { color: theme.success }]}>
                    FREE
                  </Text>
                </View>
              ) : null}

              <View
                style={[styles.divider, { backgroundColor: theme.divider }]}
              />

              <View style={styles.lineRow}>
                <Text
                  style={[styles.subLabel, { color: theme.textSecondary }]}>
                  Taxable Value
                </Text>
                <Text
                  style={[styles.subVal, { color: theme.textPrimary }]}>
                  ₹{taxableValue}
                </Text>
              </View>
              <View style={styles.lineRow}>
                <Text
                  style={[styles.subLabel, { color: theme.textSecondary }]}>
                  Included GST (5%)
                </Text>
                <Text
                  style={[styles.subVal, { color: theme.textPrimary }]}>
                  ₹{gstIncluded}
                </Text>
              </View>
              <View style={styles.lineRow}>
                <Text
                  style={[styles.subLabel, { color: theme.textSecondary }]}>
                  Handling & Delivery
                </Text>
                <Text
                  style={[styles.subVal, { color: theme.textPrimary }]}>
                  ₹{invoiceOrder.handlingFee + invoiceOrder.deliveryFee}
                </Text>
              </View>
              {invoiceOrder.discount > 0 ? (
                <View style={styles.lineRow}>
                  <Text style={[styles.subLabel, { color: theme.success }]}>
                    Coupon Discount
                  </Text>
                  <Text style={[styles.subVal, { color: theme.success }]}>
                    −₹{invoiceOrder.discount}
                  </Text>
                </View>
              ) : null}
              {invoiceOrder.coinsDiscount ? (
                <View style={styles.lineRow}>
                  <Text style={[styles.subLabel, { color: theme.success }]}>
                    QuickCoins Redeemed
                  </Text>
                  <Text style={[styles.subVal, { color: theme.success }]}>
                    −₹{invoiceOrder.coinsDiscount}
                  </Text>
                </View>
              ) : null}

              <View
                style={[styles.divider, { backgroundColor: theme.divider }]}
              />

              <View style={styles.lineRow}>
                <Text
                  style={[styles.totalLabel, { color: theme.textPrimary }]}>
                  Grand Total ({invoiceOrder.paymentMethod.toUpperCase()})
                </Text>
                <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                  ₹{invoiceOrder.grandTotal}
                </Text>
              </View>
            </View>

            {invoiceOrder.giftMessage ? (
              <View
                style={[
                  styles.giftNoteBox,
                  {
                    backgroundColor: theme.accentSoft,
                    borderColor: theme.accentBorder,
                  },
                ]}>
                <View style={styles.giftNoteHeader}>
                  <QuickDropIcon
                    name="gift"
                    size={13}
                    color={theme.brandOrangeDark}
                  />
                  <Text
                    style={[
                      styles.giftNoteTitle,
                      { color: theme.brandOrangeDark },
                    ]}>
                    Gift Message Attached
                  </Text>
                </View>
                <Text
                  style={[
                    styles.giftNoteText,
                    { color: theme.textPrimary },
                  ]}>
                  “{invoiceOrder.giftMessage}”
                </Text>
              </View>
            ) : null}

            <Pressable
              testID="download-invoice-btn"
              onPress={() => {
                showToast(
                  `Invoice #${invoiceOrder.orderNumber}.pdf saved (demo)`,
                );
                setInvoiceOrder(null);
              }}
              style={[
                styles.downloadBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.downloadBtnText}>
                Download / Share PDF Receipt
              </Text>
            </Pressable>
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
    maxHeight: '86%',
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
  metaCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    gap: 3,
  },
  metaHeading: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  metaLine: {
    fontSize: 12,
    lineHeight: 17,
  },
  tableCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
  },
  tableTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 8,
  },
  lineName: {
    fontSize: 13,
    flex: 1,
  },
  giftLineLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  lineAmount: {
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  subLabel: {
    fontSize: 12.5,
  },
  subVal: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  totalVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  giftNoteBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  giftNoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  giftNoteTitle: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  giftNoteText: {
    fontSize: 13,
  },
  downloadBtn: {
    borderRadius: 12,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  downloadBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
});

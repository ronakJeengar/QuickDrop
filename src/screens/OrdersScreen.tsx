import React, { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppImage } from '../components/AppImage';
import { ProductSvgArt } from '../components/svg/ProductSvgArt';
import { QuickDropIcon } from '../components/svg/QuickDropIcons';
import { APP_STRINGS } from '../core/constants';
import { useAppStore } from '../store/AppStore';
import { ThemePalette, useResponsive } from '../theme';

interface OrdersScreenProps {
  theme: ThemePalette;
  topInset: number;
}

type OrderFilter = 'all' | 'live' | 'delivered' | 'cancelled';

export function OrdersScreen({ theme, topInset }: OrdersScreenProps) {
  const r = useResponsive();
  const {
    orders,
    reorderOrder,
    cancelOrder,
    setActiveTrackingOrderId,
    setSupportModalOpen,
    setInvoiceOrder,
    setActiveTab,
    syncWithBackend,
  } = useAppStore();

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderFilter>('all');
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    syncWithBackend()
      .catch(() => {})
      .finally(() => setRefreshing(false));
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'live') {
      return order.stage !== 'delivered' && order.stage !== 'cancelled';
    }
    if (filter === 'delivered') {
      return order.stage === 'delivered';
    }
    if (filter === 'cancelled') {
      return order.stage === 'cancelled';
    }
    return true;
  });

  const filterTabs: { id: OrderFilter; label: string }[] = [
    { id: 'all', label: `All (${orders.length})` },
    {
      id: 'live',
      label: `Live (${orders.filter(o => o.stage !== 'delivered' && o.stage !== 'cancelled').length})`,
    },
    {
      id: 'delivered',
      label: `Delivered (${orders.filter(o => o.stage === 'delivered').length})`,
    },
    {
      id: 'cancelled',
      label: `Cancelled (${orders.filter(o => o.stage === 'cancelled').length})`,
    },
  ];

  return (
    <View
      testID="orders-screen"
      style={[styles.root, { backgroundColor: theme.surfaceAlt }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.heroOrange,
            paddingTop: r.headerTopPadding(topInset),
            paddingLeft: r.headerPaddingLeft,
            paddingRight: r.headerPaddingRight,
          },
        ]}>
        <View style={styles.responsiveShell}>
          <Text style={[styles.headerTitle, { fontSize: r.fs(20) }]}>
            {APP_STRINGS.orders.title}
          </Text>
          <Text style={styles.headerSub}>{APP_STRINGS.orders.subtitle}</Text>
        </View>
      </View>

      {orders.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentInsetAdjustmentBehavior="never"
          style={[
            styles.filterBar,
            {
              backgroundColor: theme.cardBg,
              borderBottomColor: theme.divider,
            },
          ]}
          contentContainerStyle={[
            styles.filterBarContent,
            {
              paddingLeft: r.pagePaddingX + r.safeLeft,
              paddingRight: r.pagePaddingX + r.safeRight,
            },
          ]}>
          {filterTabs.map(tab => {
            const active = filter === tab.id;
            return (
              <Pressable
                key={tab.id}
                testID={`orders-filter-${tab.id}`}
                onPress={() => setFilter(tab.id)}
                style={[
                  styles.filterChip,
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
                    styles.filterChipText,
                    {
                      color: active
                        ? theme.brandOrangeDark
                        : theme.textSecondary,
                    },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        overScrollMode="never"
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.brandOrange}
            colors={[theme.brandOrange]}
          />
        }
        contentContainerStyle={[
          styles.list,
          styles.responsiveShell,
          {
            paddingLeft: r.pagePaddingX + r.safeLeft,
            paddingRight: r.pagePaddingX + r.safeRight,
          },
        ]}>
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptySvgWrap}>
              <AppImage svgLogo="emptyOrders" size={112} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              {orders.length === 0
                ? APP_STRINGS.orders.emptyTitle
                : `No ${filter} orders`}
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              {orders.length === 0
                ? APP_STRINGS.orders.emptySub
                : 'Switch filter tabs above or place a fresh 10-min order.'}
            </Text>
            <Pressable
              onPress={() =>
                orders.length === 0 ? setActiveTab('home') : setFilter('all')
              }
              style={[
                styles.shopBtn,
                { backgroundColor: theme.brandOrange },
              ]}>
              <Text style={styles.shopBtnText}>
                {orders.length === 0
                  ? APP_STRINGS.orders.startShopping
                  : APP_STRINGS.orders.showAllOrders}
              </Text>
            </Pressable>
          </View>
        ) : (
          filteredOrders.map(order => {
            const isCancelled = order.stage === 'cancelled';
            const isLive = order.stage !== 'delivered' && !isCancelled;
            const canCancel =
              order.stage === 'confirmed' || order.stage === 'packing';
            const isExpanded = expandedOrderId === order.id;

            return (
              <View
                key={order.id}
                testID={`order-card-${order.id}`}
                style={[
                  styles.orderCard,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: isLive ? theme.brandOrange : theme.divider,
                  },
                ]}>
                {/* Top Status Row */}
                <View style={styles.topRow}>
                  <View style={styles.hubWrap}>
                    <Text style={[styles.hubName, { color: theme.textPrimary }]}>
                      {order.hubName}
                    </Text>
                    <Text style={[styles.meta, { color: theme.textMuted }]}>
                      {order.orderNumber} · {order.createdAt}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: isCancelled
                          ? theme.errorSoft
                          : isLive
                            ? theme.badgeYellowBg
                            : theme.successSoft,
                      },
                    ]}>
                    <QuickDropIcon
                      name={isCancelled ? 'close' : isLive ? 'bolt' : 'check'}
                      size={10}
                      color={
                        isCancelled
                          ? theme.error
                          : isLive
                            ? theme.badgeYellowText
                            : theme.success
                      }
                      filled={isLive}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: isCancelled
                            ? theme.error
                            : isLive
                              ? theme.badgeYellowText
                              : theme.success,
                        },
                      ]}>
                      {isCancelled
                        ? 'CANCELLED'
                        : isLive
                          ? `${order.etaMins} MINS`
                          : 'DELIVERED'}
                    </Text>
                  </View>
                </View>

                {/* Live Rider Telemetry Strip */}
                {isLive ? (
                  <>
                    <View style={styles.liveProgressRow}>
                      {(
                        [
                          'confirmed',
                          'packing',
                          'assigned',
                          'out_for_delivery',
                        ] as const
                      ).map((step, stepIdx) => {
                        const stageOrder = [
                          'confirmed',
                          'packing',
                          'assigned',
                          'out_for_delivery',
                          'delivered',
                        ];
                        const currentStepIdx = stageOrder.indexOf(order.stage);
                        const active = currentStepIdx >= stepIdx;
                        return (
                          <View
                            key={step}
                            style={[
                              styles.liveProgressSegment,
                              {
                                backgroundColor: active
                                  ? theme.brandOrange
                                  : theme.divider,
                              },
                            ]}
                          />
                        );
                      })}
                    </View>
                    <Pressable
                      onPress={() => setActiveTrackingOrderId(order.id)}
                      style={[
                        styles.riderMiniBar,
                        {
                          backgroundColor: theme.accentSoft,
                          borderColor: theme.accentBorder,
                        },
                      ]}>
                      <QuickDropIcon
                        name="scooter"
                        size={13}
                        color={theme.isDark ? theme.brandOrange : theme.brandOrangeDark}
                      />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.riderMiniText,
                          {
                            color: theme.isDark
                              ? theme.brandOrange
                              : theme.brandOrangeDark,
                          },
                        ]}>
                        {order.riderName} ·{' '}
                        {(order.riderDistanceKm ?? 1.2).toFixed(1)} km away ·{' '}
                        {order.riderCheckpoint ?? 'Heading to you'}
                      </Text>
                    </Pressable>
                  </>
                ) : null}

                {/* Product Art Strip */}
                <View
                  style={[
                    styles.itemsPreview,
                    { backgroundColor: theme.surfaceAlt },
                  ]}>
                  <View style={styles.emojiStrip}>
                    {order.items.slice(0, 4).map(item => (
                      <View
                        key={`${item.productId}-${item.variantId}`}
                        style={[
                          styles.emojiBox,
                          { backgroundColor: theme.surfaceElevated },
                        ]}>
                        <ProductSvgArt productId={item.productId} size={22} />
                      </View>
                    ))}
                  </View>
                  <Text
                    style={[
                      styles.itemCountText,
                      { color: theme.textSecondary },
                    ]}>
                    {order.items.reduce((s, i) => s + i.quantity, 0)} items · ₹
                    {order.grandTotal}
                  </Text>
                </View>

                {/* Expandable Items Breakdown */}
                {isExpanded ? (
                  <View
                    style={[
                      styles.breakdown,
                      { borderTopColor: theme.divider },
                    ]}>
                    {order.items.map(item => (
                      <View
                        key={`${item.productId}-${item.variantId}`}
                        style={styles.breakRow}>
                        <Text
                          style={[
                            styles.breakName,
                            { color: theme.textPrimary },
                          ]}>
                          {item.quantity}x {item.name} ({item.variantLabel})
                        </Text>
                        <Text
                          style={[
                            styles.breakPrice,
                            { color: theme.textSecondary },
                          ]}>
                          ₹{item.price * item.quantity}
                        </Text>
                      </View>
                    ))}
                    <Text
                      style={[
                        styles.addrLine,
                        { color: theme.textMuted },
                      ]}>
                      Delivered to: {order.addressSummary}
                    </Text>
                    <Pressable
                      testID={`invoice-btn-${order.id}`}
                      onPress={() => setInvoiceOrder(order)}
                      style={[
                        styles.invoiceLink,
                        { backgroundColor: theme.accentSoft },
                      ]}>
                      <QuickDropIcon
                        name="receipt"
                        size={13}
                        color={theme.brandOrangeDark}
                      />
                      <Text
                        style={[
                          styles.invoiceLinkText,
                          { color: theme.brandOrangeDark },
                        ]}>
                        View Tax Invoice / Receipt
                      </Text>
                    </Pressable>
                  </View>
                ) : null}

                {/* Actions */}
                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() =>
                      setExpandedOrderId(isExpanded ? null : order.id)
                    }
                    style={[
                      styles.secondaryBtn,
                      {
                        borderColor: theme.chipBorder,
                        backgroundColor: theme.chipBg,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.secondaryBtnText,
                        { color: theme.textPrimary },
                      ]}>
                      {isExpanded ? 'Hide Details' : 'Details'}
                    </Text>
                  </Pressable>

                  {canCancel ? (
                    <Pressable
                      testID={`cancel-order-btn-${order.id}`}
                      onPress={() => cancelOrder(order.id)}
                      style={[
                        styles.secondaryBtn,
                        {
                          borderColor: theme.error,
                          backgroundColor: theme.errorSoft,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.secondaryBtnText,
                          { color: theme.error },
                        ]}>
                        Cancel
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => setSupportModalOpen(true)}
                      style={[
                        styles.secondaryBtn,
                        {
                          borderColor: theme.chipBorder,
                          backgroundColor: theme.chipBg,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.secondaryBtnText,
                          { color: theme.textSecondary },
                        ]}>
                        Help
                      </Text>
                    </Pressable>
                  )}

                  {isLive ? (
                    <Pressable
                      testID={`track-order-btn-${order.id}`}
                      onPress={() => setActiveTrackingOrderId(order.id)}
                      style={[
                        styles.primaryBtn,
                        { backgroundColor: theme.brandOrange },
                      ]}>
                      <Text style={styles.primaryBtnText}>Track →</Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      testID={`reorder-btn-${order.id}`}
                      onPress={() => reorderOrder(order)}
                      style={[
                        styles.primaryBtn,
                        { backgroundColor: theme.brandOrange },
                      ]}>
                      <Text style={styles.primaryBtnText}>Reorder</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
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
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
    marginTop: 2,
  },
  filterBar: {
    flexGrow: 0,
    flexShrink: 0,
    borderBottomWidth: 1,
  },
  filterBarContent: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    padding: 14,
    gap: 12,
    paddingBottom: 28,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptySvgWrap: {
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    marginBottom: 16,
  },
  shopBtn: {
    paddingHorizontal: 20,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  orderCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  hubWrap: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  hubName: {
    fontSize: 15,
    fontWeight: '800',
  },
  meta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    flexShrink: 0,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  itemsPreview: {
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  emojiStrip: {
    flexDirection: 'row',
    gap: 6,
  },
  emojiBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCountText: {
    fontSize: 13,
    fontWeight: '800',
  },
  riderMiniBar: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  riderMiniText: {
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  breakdown: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginBottom: 10,
    gap: 5,
  },
  breakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakName: {
    fontSize: 12.5,
    flex: 1,
    paddingRight: 8,
  },
  breakPrice: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  addrLine: {
    fontSize: 11.5,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    borderRadius: 10,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  invoiceLink: {
    marginTop: 8,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  invoiceLinkText: {
    fontSize: 12,
    fontWeight: '800',
  },
  liveProgressRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 8,
  },
  liveProgressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
});

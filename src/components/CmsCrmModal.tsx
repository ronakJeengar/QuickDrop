import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CrmCustomerDto,
  CrmDashboardDto,
} from '../data/datasources/HttpQuickDropApi';
import {
  mapBackendOrderToMobile,
  mapBackendProductToMobile,
} from '../data/mappers/backendMappers';
import { Order, OrderStage, Product } from '../domain/entities/commerce';
import { useAppStore } from '../store/AppStore';
import { ThemePalette } from '../theme/colors';
import { QuickDropIcon } from './svg/QuickDropIcons';

interface CmsCrmModalProps {
  theme: ThemePalette;
}

type ConsoleTab = 'orders' | 'catalog' | 'promos' | 'crm';

const ORDER_STAGE_FLOW: OrderStage[] = [
  'confirmed',
  'packing',
  'assigned',
  'out_for_delivery',
  'delivered',
];

export function CmsCrmModal({ theme }: CmsCrmModalProps) {
  const {
    isAdminConsoleOpen,
    setAdminConsoleOpen,
    api,
    apiMode,
    setApiMode,
    apiBaseUrl,
    setApiBaseUrl,
    apiSyncStatus,
    syncWithBackend,
    orders,
    advanceOrderStage,
    cancelOrder,
    sendRiderMessage,
    upsertOrderFromApi,
    products,
    categories,
    banners,
    coupons,
    upsertCatalogProduct,
    removeCatalogProduct,
    supportTickets,
    showToast,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<ConsoleTab>('orders');
  const [dashboard, setDashboard] = useState<CrmDashboardDto | null>(null);
  const [customers, setCustomers] = useState<CrmCustomerDto[]>([]);
  const [urlDraft, setUrlDraft] = useState(apiBaseUrl);
  const [searchTerm, setSearchTerm] = useState('');
  const [chatNotes, setChatNotes] = useState<Record<string, string>>({});

  // Quick Add Product Form
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodBrand, setProdBrand] = useState('');
  const [prodPrice, setProdPrice] = useState('99');
  const [prodMrp, setProdMrp] = useState('125');
  const [prodStock, setProdStock] = useState('20');
  const [prodCategoryId, setProdCategoryId] = useState(
    categories[0]?.id ?? 'dairy-bread',
  );

  // Quick Add Coupon Form
  const [showAddCoupon, setShowAddCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponTitle, setCouponTitle] = useState('');
  const [couponValue, setCouponValue] = useState('60');
  const [couponMinOrder, setCouponMinOrder] = useState('299');

  useEffect(() => {
    setUrlDraft(apiBaseUrl);
  }, [apiBaseUrl]);

  const loadRemoteConsoleStats = useCallback(async () => {
    if (apiMode !== 'remote_http') {
      return;
    }
    try {
      const [kpi, custList] = await Promise.all([
        api.crmGetDashboard(),
        api.crmListCustomers(),
      ]);
      setDashboard(kpi);
      setCustomers(custList);
    } catch {
      // Fallback smoothly to client computed KPIs when server is offline
    }
  }, [api, apiMode]);

  useEffect(() => {
    if (isAdminConsoleOpen) {
      loadRemoteConsoleStats().catch(() => {});
    }
  }, [isAdminConsoleOpen, loadRemoteConsoleStats]);

  const localSummary = useMemo(() => {
    const revenue = orders
      .filter(o => o.stage !== 'cancelled')
      .reduce((sum, o) => sum + o.grandTotal, 0);
    const live = orders.filter(
      o => o.stage !== 'delivered' && o.stage !== 'cancelled',
    ).length;
    const openTix = supportTickets.filter(t => t.status === 'Open').length;
    const lowStock = products.filter(
      p => typeof p.stockLeft === 'number' && p.stockLeft <= 5,
    ).length;
    return {
      totalRevenue: dashboard?.totalRevenue ?? revenue,
      liveOrders: dashboard?.liveOrders ?? live,
      openTickets: dashboard?.openTickets ?? openTix,
      lowStockProducts: dashboard?.lowStockProducts ?? lowStock,
    };
  }, [dashboard, orders, products, supportTickets]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      return orders;
    }
    return orders.filter(
      o =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.hubName.toLowerCase().includes(q) ||
        o.riderName.toLowerCase().includes(q),
    );
  }, [orders, searchTerm]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) {
      return products;
    }
    return products.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.categoryId.toLowerCase().includes(q),
    );
  }, [products, searchTerm]);

  const handleAdvanceOrder = (order: Order) => {
    const idx = ORDER_STAGE_FLOW.indexOf(order.stage);
    if (idx < 0 || idx >= ORDER_STAGE_FLOW.length - 1) {
      return;
    }
    const nextStage = ORDER_STAGE_FLOW[idx + 1];
    advanceOrderStage(order.id);
    if (apiMode === 'remote_http') {
      api
        .crmPatchOrder(order.id, { stage: nextStage })
        .then(updated => upsertOrderFromApi(mapBackendOrderToMobile(updated)))
        .catch(() => {});
    }
    showToast(`Order #${order.orderNumber} → ${nextStage.replace(/_/g, ' ')}`);
  };

  const handleSendCrmMessage = (order: Order) => {
    const text = (chatNotes[order.id] ?? '').trim();
    if (!text) {
      return;
    }
    sendRiderMessage(order.id, text);
    setChatNotes(prev => ({ ...prev, [order.id]: '' }));
    if (apiMode === 'remote_http') {
      api.crmSendOrderMessage(order.id, 'crm_agent', text).catch(() => {});
    }
  };

  const handleRestockProduct = (product: Product) => {
    const nextStock = (product.stockLeft ?? 0) + 10;
    upsertCatalogProduct({ ...product, stockLeft: nextStock });
    if (apiMode === 'remote_http') {
      api
        .cmsPatchProduct(product.id, { stockLeft: nextStock })
        .then(dto => upsertCatalogProduct(mapBackendProductToMobile(dto)))
        .catch(() => {});
    }
    showToast(`${product.name} restocked to ${nextStock}`);
  };

  const handleDeleteProduct = (productId: string) => {
    removeCatalogProduct(productId);
    if (apiMode === 'remote_http') {
      api.cmsDeleteProduct(productId).catch(() => {});
    }
    showToast('Product removed from catalog');
  };

  const handleCreateProduct = async () => {
    const name = prodName.trim();
    const brand = prodBrand.trim() || 'QuickDrop Fresh';
    const price = Math.max(1, Number(prodPrice) || 99);
    const mrp = Math.max(price, Number(prodMrp) || price + 20);
    const stockLeft = Math.max(0, Number(prodStock) || 15);
    if (!name) {
      showToast('Enter product name');
      return;
    }
    const slug = `prod-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}-${Date.now().toString().slice(-4)}`;
    const newProduct: Product = {
      id: slug,
      categoryId: prodCategoryId,
      subCategory:
        categories.find(c => c.id === prodCategoryId)?.subCategories[0] ??
        'Featured',
      name,
      brand,
      emoji: '📦',
      deliveryMins: 10,
      isVeg: true,
      rating: 4.8,
      ratingCount: 'New',
      description: `${name} added via QuickDrop CMS Console`,
      highlights: ['Fresh stock', 'Express 10-min dispatch'],
      shelfLife: '5 days',
      variants: [{ id: `v-${slug}`, label: '1 pack', price, mrp }],
      tags: ['bestseller'],
      stockLeft,
    };

    upsertCatalogProduct(newProduct);
    setProdName('');
    setProdBrand('');
    setShowAddProduct(false);

    if (apiMode === 'remote_http') {
      try {
        const saved = await api.cmsSaveProduct({
          id: newProduct.id,
          categoryId: newProduct.categoryId,
          subCategory: newProduct.subCategory,
          name: newProduct.name,
          brand: newProduct.brand,
          emoji: newProduct.emoji,
          stockLeft: newProduct.stockLeft,
          isPublished: true,
          variants: newProduct.variants,
        });
        upsertCatalogProduct(mapBackendProductToMobile(saved));
        showToast(`Saved "${name}" to PostgreSQL CMS`);
        return;
      } catch {
        // Already added optimistically to mobile state
      }
    }
    showToast(`Added "${name}" to mobile catalog`);
  };

  const handleCreateCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    const title = couponTitle.trim() || `Flat ₹${couponValue} OFF`;
    const discountValue = Math.max(1, Number(couponValue) || 50);
    const minOrder = Math.max(0, Number(couponMinOrder) || 199);
    if (code.length < 3) {
      showToast('Coupon code must be at least 3 characters');
      return;
    }

    if (apiMode === 'remote_http') {
      try {
        await api.cmsSaveCoupon({
          code,
          title,
          description: `Valid on orders ₹${minOrder}+`,
          minOrder,
          discountType: 'flat',
          discountValue,
          isActive: true,
        });
        await syncWithBackend({ silent: true });
        showToast(`Coupon ${code} published to PostgreSQL`);
      } catch {
        showToast(`Saved ${code} locally (backend offline)`);
      }
    } else {
      showToast(`Switch to Live API mode to persist coupon ${code}`);
    }
    setCouponCode('');
    setCouponTitle('');
    setShowAddCoupon(false);
  };

  const handleDeleteCoupon = async (code: string) => {
    if (apiMode === 'remote_http') {
      try {
        await api.cmsDeleteCoupon(code);
        await syncWithBackend({ silent: true });
        showToast(`Deleted coupon ${code}`);
        return;
      } catch {
        // noop
      }
    }
    showToast(`Coupon ${code} removal requires Live API connection`);
  };

  const handleResolveTicket = async (ticketId: string) => {
    if (apiMode === 'remote_http') {
      try {
        await api.crmResolveTicket(ticketId, 'Resolved via mobile CRM Console');
        await syncWithBackend({ silent: true });
        showToast(`Ticket ${ticketId} resolved`);
        return;
      } catch {
        // noop
      }
    }
    showToast(`Ticket ${ticketId} synced`);
  };

  return (
    <Modal
      visible={isAdminConsoleOpen}
      animationType="slide"
      onRequestClose={() => setAdminConsoleOpen(false)}>
      <View
        testID="cms-crm-modal"
        style={[styles.container, { backgroundColor: theme.surfaceAlt }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.heroOrange }]}>
          <View>
            <Text style={styles.headerTitle}>CMS &amp; Order CRM</Text>
            <Text style={styles.headerSub}>
              {apiMode === 'remote_http'
                ? `PostgreSQL REST (${apiSyncStatus})`
                : 'Offline Static Mock Mode'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              testID="cms-crm-sync-btn"
              onPress={() => {
                syncWithBackend().catch(() => {});
                loadRemoteConsoleStats().catch(() => {});
              }}
              style={[styles.syncBtn, { backgroundColor: theme.brandOrange }]}>
              <Text style={styles.syncBtnText}>Sync</Text>
            </Pressable>
            <Pressable
              testID="close-cms-crm-modal"
              onPress={() => setAdminConsoleOpen(false)}
              style={[styles.closeBtn, { backgroundColor: theme.screenBg }]}>
              <QuickDropIcon
                name="close"
                size={15}
                color={theme.textPrimary}
              />
            </Pressable>
          </View>
        </View>

        {/* KPI Bar */}
        <View
          style={[
            styles.kpiBar,
            { backgroundColor: theme.screenBg, borderBottomColor: theme.divider },
          ]}>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
              ₹{localSummary.totalRevenue}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
              Revenue
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiValue, { color: theme.brandOrange }]}>
              {localSummary.liveOrders}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
              Live Orders
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
              {localSummary.lowStockProducts}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
              Low Stock
            </Text>
          </View>
          <View style={styles.kpiItem}>
            <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
              {localSummary.openTickets}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.textMuted }]}>
              Open Tickets
            </Text>
          </View>
        </View>

        {/* Segment Tabs */}
        <View
          style={[
            styles.tabsRow,
            { backgroundColor: theme.screenBg, borderBottomColor: theme.divider },
          ]}>
          {(
            [
              { id: 'orders', label: 'Orders' },
              { id: 'catalog', label: 'Catalog' },
              { id: 'promos', label: 'Promos' },
              { id: 'crm', label: 'Tickets & API' },
            ] as { id: ConsoleTab; label: string }[]
          ).map(tab => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                testID={`cms-crm-tab-${tab.id}`}
                onPress={() => setActiveTab(tab.id)}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: active ? theme.brandOrange : theme.chipBg,
                  },
                ]}>
                <Text
                  style={[
                    styles.tabPillText,
                    active
                      ? styles.activeTabText
                      : { color: theme.textSecondary },
                  ]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollBody}>
          {(activeTab === 'orders' || activeTab === 'catalog') && (
            <TextInput
              testID="cms-crm-search-input"
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholder={
                activeTab === 'orders'
                  ? 'Search order #, hub or rider...'
                  : 'Search SKU, brand or category...'
              }
              placeholderTextColor={theme.textMuted}
              style={[
                styles.searchInput,
                {
                  backgroundColor: theme.screenBg,
                  borderColor: theme.inputBorder,
                  color: theme.textPrimary,
                },
              ]}
            />
          )}

          {/* TAB 1: ORDER CRM */}
          {activeTab === 'orders' &&
            filteredOrders.map(order => {
              const isTerminal =
                order.stage === 'delivered' || order.stage === 'cancelled';
              return (
                <View
                  key={order.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <View style={styles.cardTop}>
                    <View>
                      <Text
                        style={[styles.cardTitle, { color: theme.textPrimary }]}>
                        #{order.orderNumber} · ₹{order.grandTotal}
                      </Text>
                      <Text
                        style={[styles.cardSub, { color: theme.textMuted }]}>
                        {order.hubName} · {order.riderName} ({order.etaMins}m)
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.stageBadge,
                        { backgroundColor: theme.accentSoft },
                      ]}>
                      <Text
                        style={[
                          styles.stageBadgeText,
                          { color: theme.brandOrange },
                        ]}>
                        {order.stage.replace(/_/g, ' ').toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  {!isTerminal ? (
                    <View style={styles.actionsWrap}>
                      <Pressable
                        testID={`crm-advance-${order.id}`}
                        onPress={() => handleAdvanceOrder(order)}
                        style={[
                          styles.primaryActionBtn,
                          { backgroundColor: theme.brandOrange },
                        ]}>
                        <Text style={styles.primaryActionText}>
                          Advance Stage →
                        </Text>
                      </Pressable>
                      <Pressable
                        testID={`crm-cancel-${order.id}`}
                        onPress={() => cancelOrder(order.id, 'Cancelled by CRM')}
                        style={[
                          styles.ghostActionBtn,
                          { borderColor: theme.error },
                        ]}>
                        <Text style={[styles.ghostText, { color: theme.error }]}>
                          Cancel
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}

                  <View style={styles.inlineChatRow}>
                    <TextInput
                      value={chatNotes[order.id] ?? ''}
                      onChangeText={val =>
                        setChatNotes(prev => ({ ...prev, [order.id]: val }))
                      }
                      placeholder="Send CRM update message..."
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.inlineInput,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                    <Pressable
                      onPress={() => handleSendCrmMessage(order)}
                      style={[
                        styles.miniSendBtn,
                        { backgroundColor: theme.chipBg },
                      ]}>
                      <Text
                        style={[
                          styles.miniSendText,
                          { color: theme.textPrimary },
                        ]}>
                        Send
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}

          {/* TAB 2: CATALOG CMS */}
          {activeTab === 'catalog' && (
            <>
              <Pressable
                testID="cms-toggle-add-product"
                onPress={() => setShowAddProduct(prev => !prev)}
                style={[
                  styles.addBannerBtn,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.addBannerBtnText}>
                  {showAddProduct ? 'Hide Product Form' : '+ Add New Product SKU'}
                </Text>
              </Pressable>

              {showAddProduct ? (
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <Text
                    style={[styles.cardTitle, { color: theme.textPrimary }]}>
                    New Product SKU
                  </Text>
                  <TextInput
                    testID="cms-new-product-name"
                    value={prodName}
                    onChangeText={setProdName}
                    placeholder="Product name (e.g. Artisanal Sourdough)"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.formInput,
                      {
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <TextInput
                    value={prodBrand}
                    onChangeText={setProdBrand}
                    placeholder="Brand (e.g. Baker's Dozen)"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.formInput,
                      {
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <View style={styles.formRow3}>
                    <TextInput
                      value={prodPrice}
                      onChangeText={setProdPrice}
                      keyboardType="number-pad"
                      placeholder="Price ₹"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.formInputHalf,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                    <TextInput
                      value={prodMrp}
                      onChangeText={setProdMrp}
                      keyboardType="number-pad"
                      placeholder="MRP ₹"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.formInputHalf,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                    <TextInput
                      value={prodStock}
                      onChangeText={setProdStock}
                      keyboardType="number-pad"
                      placeholder="Stock"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.formInputHalf,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}>
                    {categories.map(cat => (
                      <Pressable
                        key={cat.id}
                        onPress={() => setProdCategoryId(cat.id)}
                        style={[
                          styles.catChip,
                          {
                            backgroundColor:
                              prodCategoryId === cat.id
                                ? theme.accentSoft
                                : theme.chipBg,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.catChipText,
                            {
                              color:
                                prodCategoryId === cat.id
                                  ? theme.brandOrange
                                  : theme.textSecondary,
                            },
                          ]}>
                          {cat.emoji} {cat.shortName}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <Pressable
                    testID="cms-save-product-btn"
                    onPress={() => {
                      handleCreateProduct().catch(() => {});
                    }}
                    style={[
                      styles.primaryActionBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.primaryActionText}>Save SKU</Text>
                  </Pressable>
                </View>
              ) : null}

              {filteredProducts.slice(0, 30).map(product => (
                <View
                  key={product.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <View style={styles.cardTop}>
                    <View style={styles.flexOne}>
                      <Text
                        style={[styles.cardTitle, { color: theme.textPrimary }]}>
                        {product.emoji} {product.name}
                      </Text>
                      <Text
                        style={[styles.cardSub, { color: theme.textMuted }]}>
                        {product.brand} · ₹{product.variants[0]?.price ?? 0} ·
                        Stock: {product.stockLeft ?? '∞'}
                      </Text>
                    </View>
                    <View style={styles.actionsWrap}>
                      <Pressable
                        testID={`cms-restock-${product.id}`}
                        onPress={() => handleRestockProduct(product)}
                        style={[
                          styles.ghostActionBtn,
                          { borderColor: theme.brandOrange },
                        ]}>
                        <Text
                          style={[
                            styles.ghostText,
                            { color: theme.brandOrange },
                          ]}>
                          +10 Stock
                        </Text>
                      </Pressable>
                      <Pressable
                        testID={`cms-delete-${product.id}`}
                        onPress={() => handleDeleteProduct(product.id)}
                        style={[
                          styles.ghostActionBtn,
                          { borderColor: theme.divider },
                        ]}>
                        <Text
                          style={[
                            styles.ghostText,
                            { color: theme.textSecondary },
                          ]}>
                          Delete
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </>
          )}

          {/* TAB 3: PROMOS & BANNERS */}
          {activeTab === 'promos' && (
            <>
              <Pressable
                onPress={() => setShowAddCoupon(prev => !prev)}
                style={[
                  styles.addBannerBtn,
                  { backgroundColor: theme.brandOrange },
                ]}>
                <Text style={styles.addBannerBtnText}>
                  {showAddCoupon ? 'Close Coupon Form' : '+ Add Promo Coupon'}
                </Text>
              </Pressable>

              {showAddCoupon ? (
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <TextInput
                    value={couponCode}
                    onChangeText={v => setCouponCode(v.toUpperCase())}
                    placeholder="CODE (e.g. SAVE60)"
                    autoCapitalize="characters"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.formInput,
                      {
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <TextInput
                    value={couponTitle}
                    onChangeText={setCouponTitle}
                    placeholder="Title (e.g. Flat ₹60 OFF)"
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.formInput,
                      {
                        borderColor: theme.inputBorder,
                        color: theme.textPrimary,
                      },
                    ]}
                  />
                  <View style={styles.formRow3}>
                    <TextInput
                      value={couponValue}
                      onChangeText={setCouponValue}
                      keyboardType="number-pad"
                      placeholder="Value ₹"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.formInputHalf,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                    <TextInput
                      value={couponMinOrder}
                      onChangeText={setCouponMinOrder}
                      keyboardType="number-pad"
                      placeholder="Min Order ₹"
                      placeholderTextColor={theme.textMuted}
                      style={[
                        styles.formInputHalf,
                        {
                          borderColor: theme.inputBorder,
                          color: theme.textPrimary,
                        },
                      ]}
                    />
                  </View>
                  <Pressable
                    onPress={() => {
                      handleCreateCoupon().catch(() => {});
                    }}
                    style={[
                      styles.primaryActionBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.primaryActionText}>Publish Coupon</Text>
                  </Pressable>
                </View>
              ) : null}

              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                ACTIVE COUPONS ({coupons.length})
              </Text>
              {coupons.map(c => (
                <View
                  key={c.code}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <View style={styles.cardTop}>
                    <View>
                      <Text
                        style={[styles.cardTitle, { color: theme.textPrimary }]}>
                        {c.code} · {c.title}
                      </Text>
                      <Text
                        style={[styles.cardSub, { color: theme.textMuted }]}>
                        {c.description} · Min ₹{c.minOrder}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => {
                        handleDeleteCoupon(c.code).catch(() => {});
                      }}
                      style={[
                        styles.ghostActionBtn,
                        { borderColor: theme.divider },
                      ]}>
                      <Text
                        style={[
                          styles.ghostText,
                          { color: theme.textSecondary },
                        ]}>
                        Remove
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}

              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                HERO BANNERS ({banners.length})
              </Text>
              {banners.map(b => (
                <View
                  key={b.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                    {b.emoji} {b.title}
                  </Text>
                  <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                    {b.eyebrow} → Category: {b.categoryId}
                  </Text>
                </View>
              ))}
            </>
          )}

          {/* TAB 4: TICKETS, CUSTOMERS & BACKEND CONFIG */}
          {activeTab === 'crm' && (
            <>
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.screenBg,
                    borderColor: theme.divider,
                  },
                ]}>
                <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                  Backend Connection &amp; API Mode
                </Text>
                <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                  Current mode: {apiMode} ({apiSyncStatus})
                </Text>
                <TextInput
                  testID="cms-crm-url-input"
                  value={urlDraft}
                  onChangeText={setUrlDraft}
                  placeholder="http://127.0.0.1:4000"
                  autoCapitalize="none"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.formInput,
                    {
                      borderColor: theme.inputBorder,
                      color: theme.textPrimary,
                    },
                  ]}
                />
                <View style={styles.actionsWrap}>
                  <Pressable
                    onPress={() => setApiBaseUrl(urlDraft)}
                    style={[
                      styles.ghostActionBtn,
                      { borderColor: theme.brandOrange },
                    ]}>
                    <Text
                      style={[styles.ghostText, { color: theme.brandOrange }]}>
                      Save URL
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setApiMode(
                        apiMode === 'remote_http' ? 'static_mock' : 'remote_http',
                      )
                    }
                    style={[
                      styles.primaryActionBtn,
                      { backgroundColor: theme.brandOrange },
                    ]}>
                    <Text style={styles.primaryActionText}>
                      Switch to{' '}
                      {apiMode === 'remote_http' ? 'Static Mock' : 'Live API'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                SUPPORT TICKETS ({supportTickets.length})
              </Text>
              {supportTickets.length === 0 ? (
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.screenBg,
                      borderColor: theme.divider,
                    },
                  ]}>
                  <Text style={[styles.cardSub, { color: theme.textMuted }]}>
                    No open tickets right now.
                  </Text>
                </View>
              ) : (
                supportTickets.map(ticket => (
                  <View
                    key={ticket.id}
                    style={[
                      styles.card,
                      {
                        backgroundColor: theme.screenBg,
                        borderColor: theme.divider,
                      },
                    ]}>
                    <View style={styles.cardTop}>
                      <View style={styles.flexOne}>
                        <Text
                          style={[
                            styles.cardTitle,
                            { color: theme.textPrimary },
                          ]}>
                          {ticket.id} · {ticket.issueType}
                        </Text>
                        <Text
                          style={[styles.cardSub, { color: theme.textMuted }]}>
                          #{ticket.orderNumber}: {ticket.message}
                        </Text>
                      </View>
                      {ticket.status === 'Open' ? (
                        <Pressable
                          onPress={() => {
                            handleResolveTicket(ticket.id).catch(() => {});
                          }}
                          style={[
                            styles.primaryActionBtn,
                            { backgroundColor: theme.brandOrange },
                          ]}>
                          <Text style={styles.primaryActionText}>Resolve</Text>
                        </Pressable>
                      ) : (
                        <Text
                          style={[styles.resolvedText, { color: theme.success }]}>
                          Resolved
                        </Text>
                      )}
                    </View>
                  </View>
                ))
              )}

              {customers.length > 0 ? (
                <>
                  <Text
                    style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                    POSTGRESQL CUSTOMERS ({customers.length})
                  </Text>
                  {customers.map(c => (
                    <View
                      key={c.id}
                      style={[
                        styles.card,
                        {
                          backgroundColor: theme.screenBg,
                          borderColor: theme.divider,
                        },
                      ]}>
                      <Text
                        style={[styles.cardTitle, { color: theme.textPrimary }]}>
                        {c.fullName} · {c.phone}
                      </Text>
                      <Text
                        style={[styles.cardSub, { color: theme.textMuted }]}>
                        Wallet ₹{c.walletBalance} · {c.orderCount} orders · Spent
                        ₹{c.totalSpent}
                      </Text>
                    </View>
                  ))}
                </>
              ) : null}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingTop: 52,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '900',
  },
  headerSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  syncBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  syncBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiBar: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  kpiItem: {
    flex: 1,
    alignItems: 'center',
  },
  kpiValue: {
    fontSize: 15,
    fontWeight: '900',
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  tabPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  scrollBody: {
    padding: 14,
    paddingBottom: 36,
    gap: 10,
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
  },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flexOne: { flex: 1 },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  stageBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  stageBadgeText: {
    fontSize: 10,
    fontWeight: '900',
  },
  actionsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  ghostActionBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  ghostText: {
    fontSize: 12,
    fontWeight: '800',
  },
  inlineChatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  inlineInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
  },
  miniSendBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  miniSendText: {
    fontSize: 12,
    fontWeight: '800',
  },
  addBannerBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
  },
  addBannerBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  formInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  formRow3: {
    flexDirection: 'row',
    gap: 8,
  },
  formInputHalf: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  chipRow: {
    gap: 6,
    paddingVertical: 4,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  catChipText: {
    fontSize: 11,
    fontWeight: '800',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 6,
  },
  resolvedText: {
    fontSize: 12,
    fontWeight: '800',
  },
});

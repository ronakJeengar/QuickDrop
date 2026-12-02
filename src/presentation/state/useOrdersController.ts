import { useEffect, useMemo, useRef, useState } from 'react';
import { AppContainer } from '../../core/di/container';
import { mapBackendOrderToMobile } from '../../data/mappers/backendMappers';
import {
  Address,
  CartItem,
  CartTotals,
  DeliverySlotOption,
  Order,
  PaymentMethodId,
  Product,
  UserProfile,
  WalletTransaction,
} from '../../domain/entities/commerce';

export function useOrdersController(params: {
  container: AppContainer;
  isRemoteMode: boolean;
  backendUserId?: string;
  products: Product[];
  deliverySlots: DeliverySlotOption[];
  cartItems: CartItem[];
  setCartItems: React.Dispatch<React.SetStateAction<CartItem[]>>;
  totals: CartTotals;
  selectedAddress: Address | null;
  selectedSlotId: string;
  selectedPaymentMethod: PaymentMethodId;
  appliedCouponCode: string | null;
  setAppliedCouponCode: (code: string | null) => void;
  deliveryNote: string;
  noCarryBag: boolean;
  redeemCoins: boolean;
  isGiftOrder: boolean;
  giftMessage: string;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  deductStock: (items: { productId: string; quantity: number }[]) => void;
  restoreStock: (items: { productId: string; quantity: number }[]) => void;
  appendWalletTransaction: (tx: WalletTransaction) => void;
  clearCart: () => void;
  activeTrackingOrderId: string | null;
  onSyncTrackingOrderId?: (prevId: string, nextId: string | null) => void;
  onOrderPlaced: (orderId: string) => void;
  onReorderOpened: () => void;
  showToast: (msg: string) => void;
}) {
  const {
    container,
    isRemoteMode,
    backendUserId,
    products,
    deliverySlots,
    cartItems,
    setCartItems,
    totals,
    selectedAddress,
    selectedSlotId,
    selectedPaymentMethod,
    appliedCouponCode,
    setAppliedCouponCode,
    deliveryNote,
    noCarryBag,
    redeemCoins,
    isGiftOrder,
    giftMessage,
    user,
    setUser,
    deductStock,
    restoreStock,
    appendWalletTransaction,
    clearCart,
    activeTrackingOrderId,
    onSyncTrackingOrderId,
    onOrderPlaced,
    onReorderOpened,
    showToast,
  } = params;

  const [orders, setOrders] = useState<Order[]>([]);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const isPlacingOrderRef = useRef(false);
  const isMountedRef = useRef(true);
  const pendingOrderSyncRef = useRef<Map<string, Promise<string | null>>>(
    new Map(),
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const activeTrackingOrder = useMemo(
    () => orders.find(o => o.id === activeTrackingOrderId) ?? null,
    [orders, activeTrackingOrderId],
  );

  const resolveRemoteOrderId = async (orderId: string): Promise<string> => {
    const pending = pendingOrderSyncRef.current.get(orderId);
    if (!pending) {
      return orderId;
    }
    const serverId = await pending;
    return serverId ?? orderId;
  };

  const placeOrder = (): Order | null => {
    if (isPlacingOrderRef.current || cartItems.length === 0) {
      return null;
    }
    if (!selectedAddress) {
      showToast('Please add or select a delivery address first');
      return null;
    }
    if (
      selectedPaymentMethod === 'wallet' &&
      user.walletBalance < totals.grandTotal
    ) {
      showToast(
        `Insufficient QuickDrop Cash (₹${user.walletBalance}) · Top up or choose UPI`,
      );
      return null;
    }
    isPlacingOrderRef.current = true;
    setIsPlacingOrder(true);
    try {
      const cartSnapshot = [...cartItems];
      const couponSnapshot = appliedCouponCode;
      const chosenSlot =
        deliverySlots.find(s => s.id === selectedSlotId) ?? deliverySlots[0];
      const order = container.orderUseCases.placeOrderFromCart({
        cartItems,
        products,
        address: selectedAddress,
        totals,
        paymentMethod: selectedPaymentMethod,
        couponCode: appliedCouponCode,
        deliveryNote,
        deliverySlot: chosenSlot?.label ?? '⚡ Instant (10 mins)',
        isGiftOrder,
        giftMessage,
      });

      deductStock(cartItems);
      const earned = totals.coinsEarned;
      const spent = totals.coinsDiscount;
      setUser(prev => ({
        ...prev,
        loyaltyCoins: Math.max(0, prev.loyaltyCoins - spent) + earned,
      }));

      let paidFromWallet = 0;
      if (
        selectedPaymentMethod === 'wallet' &&
        user.walletBalance >= totals.grandTotal
      ) {
        paidFromWallet = totals.grandTotal;
        setUser(prev => ({
          ...prev,
          walletBalance: prev.walletBalance - paidFromWallet,
        }));
        appendWalletTransaction({
          id: `wtx-${Date.now()}`,
          title: `Order #${order.orderNumber} Paid`,
          subtitle: 'QuickDrop Wallet checkout',
          amount: paidFromWallet,
          type: 'debit',
          date: 'Just now',
        });
      }

      setOrders(prev => [order, ...prev]);
      clearCart();
      onOrderPlaced(order.id);
      showToast(`Order #${order.orderNumber} confirmed!`);

      if (isRemoteMode) {
        const emojiMap = new Map(products.map(p => [p.id, p.emoji]));
        const runRemoteCheckout = async (): Promise<string | null> => {
          try {
            if (order.paymentMethod === 'upi' || order.paymentMethod === 'card') {
              await container.api
                .verifyPayment({
                  paymentMethod: order.paymentMethod,
                  amount: order.grandTotal,
                  orderRef: order.orderNumber,
                })
                .catch(() => {});
            }
            const serverOrder = await container.api.placeOrder({
              userId: backendUserId || undefined,
              customerName: user.fullName,
              customerPhone: user.phone,
              hubName: order.hubName,
              addressSummary: order.addressSummary,
              paymentMethod: order.paymentMethod,
              couponCode: order.couponCode ?? null,
              tip: order.tip,
              deliveryNote: order.deliveryNote,
              deliverySlot: order.deliverySlot,
              noCarryBag,
              redeemCoins,
              isGiftOrder,
              giftMessage: isGiftOrder ? giftMessage : undefined,
              items: order.items.map(i => ({
                productId: i.productId,
                variantId: i.variantId,
                quantity: i.quantity,
              })),
            });
            const mapped = mapBackendOrderToMobile(serverOrder, emojiMap);
            if (!isMountedRef.current) {
              return mapped.id;
            }
            setOrders(prev =>
              prev.map(o =>
                o.id === order.id
                  ? {
                      ...o,
                      ...mapped,
                      deliverySlot: mapped.deliverySlot ?? o.deliverySlot,
                      freeGiftTitle: mapped.freeGiftTitle ?? o.freeGiftTitle,
                      coinsDiscount: mapped.coinsDiscount ?? o.coinsDiscount,
                      coinsEarned: mapped.coinsEarned ?? o.coinsEarned,
                      isGiftOrder: mapped.isGiftOrder ?? o.isGiftOrder,
                      giftMessage: mapped.giftMessage ?? o.giftMessage,
                    }
                  : o,
              ),
            );
            onSyncTrackingOrderId?.(order.id, mapped.id);
            return mapped.id;
          } catch (err) {
            if (!isMountedRef.current) {
              return null;
            }
            // Roll back optimistic order & restore cart/stock/wallet if server rejected checkout
            setOrders(prev => prev.filter(o => o.id !== order.id));
            restoreStock(order.items);
            setUser(prev => ({
              ...prev,
              walletBalance: prev.walletBalance + paidFromWallet,
              loyaltyCoins: Math.max(0, prev.loyaltyCoins - earned + spent),
            }));
            setCartItems(prev => (prev.length === 0 ? cartSnapshot : prev));
            if (couponSnapshot) {
              setAppliedCouponCode(couponSnapshot);
            }
            onSyncTrackingOrderId?.(order.id, null);
            const reason =
              err instanceof Error && err.message
                ? err.message
                : 'Unable to place order with QuickDrop server';
            showToast(reason);
            return null;
          } finally {
            pendingOrderSyncRef.current.delete(order.id);
            if (isMountedRef.current) {
              setIsPlacingOrder(false);
            }
          }
        };
        pendingOrderSyncRef.current.set(order.id, runRemoteCheckout());
      } else {
        setIsPlacingOrder(false);
      }

      return order;
    } finally {
      isPlacingOrderRef.current = false;
      if (!isRemoteMode) {
        setIsPlacingOrder(false);
      }
    }
  };

  const advanceOrderStage = (orderId: string) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? container.orderUseCases.advanceOrderStage(order)
          : order,
      ),
    );
  };

  const cancelOrder = (orderId: string, reason = 'Changed my mind') => {
    const target = orders.find(o => o.id === orderId);
    if (!target) {
      return;
    }
    if (target.stage !== 'confirmed' && target.stage !== 'packing') {
      return;
    }
    restoreStock(target.items);
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? { ...order, stage: 'cancelled', etaMins: 0, cancelReason: reason }
          : order,
      ),
    );
    if (target.paymentMethod !== 'cod') {
      setUser(prev => ({
        ...prev,
        walletBalance: prev.walletBalance + target.grandTotal,
      }));
      appendWalletTransaction({
        id: `wtx-${Date.now()}`,
        title: `Refund for #${target.orderNumber}`,
        subtitle: 'Instant cancellation refund to QuickDrop Cash',
        amount: target.grandTotal,
        type: 'credit',
        date: 'Just now',
      });
      showToast(
        `Order cancelled · ₹${target.grandTotal} refunded to Wallet`,
      );
    } else {
      showToast(`Order #${target.orderNumber} cancelled`);
    }
    if (isRemoteMode) {
      resolveRemoteOrderId(orderId)
        .then(remoteId => container.api.cancelOrder(remoteId, reason))
        .catch(() => {});
    }
  };

  const rateOrder = (orderId: string, stars: number) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId ? { ...order, ratingGiven: stars } : order,
      ),
    );
    if (isRemoteMode) {
      resolveRemoteOrderId(orderId)
        .then(remoteId => container.api.rateOrder(remoteId, stars))
        .catch(() => {});
    }
    showToast(`Rated ${stars}/5 stars — thank you!`);
  };

  const sendRiderMessage = (orderId: string, text: string) => {
    const clean = text.trim();
    if (!clean) {
      return;
    }
    const reply = container.orderUseCases.getRiderAutoReply(clean);
    setOrders(prev =>
      prev.map(order => {
        if (order.id !== orderId) {
          return order;
        }
        const existing = order.riderMessages ?? [];
        return {
          ...order,
          riderMessages: [
            ...existing,
            {
              id: `rmsg-u-${Date.now()}`,
              sender: 'user',
              text: clean,
              time: 'Now',
            },
            {
              id: `rmsg-r-${Date.now() + 1}`,
              sender: 'rider',
              text: reply,
              time: 'Now',
            },
          ],
        };
      }),
    );
    if (isRemoteMode) {
      resolveRemoteOrderId(orderId)
        .then(remoteId => container.api.postOrderMessage(remoteId, 'user', clean))
        .catch(() => {});
    }
    showToast('Message sent to delivery partner');
  };

  const updateOrderDeliveryNote = (orderId: string, note: string) => {
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId ? { ...order, deliveryNote: note } : order,
      ),
    );
    showToast(`Instruction updated: ${note}`);
  };

  const addPostOrderTip = (orderId: string, tipAmount: number) => {
    if (tipAmount <= 0) {
      return;
    }
    setOrders(prev =>
      prev.map(order =>
        order.id === orderId
          ? {
              ...order,
              tip: order.tip + tipAmount,
              grandTotal: order.grandTotal + tipAmount,
            }
          : order,
      ),
    );
    showToast(`₹${tipAmount} tip sent to your delivery partner!`);
  };

  const reorderOrder = (order: Order) => {
    const { nextItems, skippedCount } =
      container.cartUseCases.addItemsBatchWithStock([], products, order.items);
    setCartItems(nextItems);
    setAppliedCouponCode(null);
    onReorderOpened();
    if (skippedCount > 0) {
      showToast('Some items were adjusted based on current stock');
    }
  };

  return {
    orders,
    setOrders,
    isPlacingOrder,
    activeTrackingOrder,
    placeOrder,
    advanceOrderStage,
    cancelOrder,
    rateOrder,
    sendRiderMessage,
    updateOrderDeliveryNote,
    addPostOrderTip,
    reorderOrder,
  };
}

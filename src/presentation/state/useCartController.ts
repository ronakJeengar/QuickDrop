import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContainer } from '../../core/di/container';
import {
  CartItem,
  ComboBundle,
  Coupon,
  FreeGiftTier,
  PaymentMethodId,
  Product,
  StorefrontPricing,
} from '../../domain/entities/commerce';

export function useCartController(params: {
  container: AppContainer;
  products: Product[];
  coupons: Coupon[];
  bundles: ComboBundle[];
  pricing?: StorefrontPricing;
  freeGiftTiers?: FreeGiftTier[];
  defaultSlotId: string;
  isPassMember: boolean;
  loyaltyCoins: number;
  surgeFee?: number;
  showToast: (msg: string) => void;
}) {
  const {
    container,
    products,
    coupons,
    bundles,
    pricing,
    freeGiftTiers,
    defaultSlotId,
    isPassMember,
    loyaltyCoins,
    surgeFee = 0,
    showToast,
  } = params;

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(
    null,
  );
  const [selectedTip, setSelectedTip] = useState<number>(0);
  const [deliveryNote, setDeliveryNote] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(defaultSlotId);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethodId>('upi');
  const [noCarryBag, setNoCarryBag] = useState<boolean>(false);
  const [redeemCoins, setRedeemCoins] = useState<boolean>(false);
  const [isGiftOrder, setIsGiftOrder] = useState<boolean>(false);
  const [giftMessage, setGiftMessage] = useState<string>('');

  useEffect(() => {
    if (!selectedSlotId && defaultSlotId) {
      setSelectedSlotId(defaultSlotId);
    }
  }, [defaultSlotId, selectedSlotId]);

  const totals = useMemo(
    () =>
      container.cartUseCases.calculateTotals({
        cartItems,
        products,
        appliedCouponCode,
        tip: selectedTip,
        surgeFee,
        isPassMember,
        noCarryBag,
        redeemCoins,
        availableCoins: loyaltyCoins,
        coupons,
        pricing,
        freeGiftTiers,
      }),
    [
      container,
      cartItems,
      products,
      appliedCouponCode,
      selectedTip,
      surgeFee,
      isPassMember,
      noCarryBag,
      redeemCoins,
      loyaltyCoins,
      coupons,
      pricing,
      freeGiftTiers,
    ],
  );

  // Auto-revalidate coupon when cart subtotal drops below minimum order threshold
  useEffect(() => {
    if (!appliedCouponCode) {
      return;
    }
    const coupon = coupons.find(
      c => c.code.toUpperCase() === appliedCouponCode.trim().toUpperCase(),
    );
    if (!coupon || totals.itemTotal < coupon.minOrder) {
      setAppliedCouponCode(null);
      if (totals.itemTotal > 0 && coupon) {
        showToast(
          `${coupon.code} removed (needs ₹${coupon.minOrder} min order)`,
        );
      }
    }
  }, [appliedCouponCode, coupons, totals.itemTotal, showToast]);

  const productById = useMemo(
    () => new Map(products.map(p => [p.id, p])),
    [products],
  );

  const { variantQtyMap, productQtyMap } = useMemo(() => {
    const vMap = new Map<string, number>();
    const pMap = new Map<string, number>();
    for (const item of cartItems) {
      vMap.set(`${item.productId}::${item.variantId}`, item.quantity);
      pMap.set(item.productId, (pMap.get(item.productId) ?? 0) + item.quantity);
    }
    return { variantQtyMap: vMap, productQtyMap: pMap };
  }, [cartItems]);

  const getItemQuantity = useCallback(
    (productId: string, variantId?: string): number => {
      if (variantId) {
        return variantQtyMap.get(`${productId}::${variantId}`) ?? 0;
      }
      return productQtyMap.get(productId) ?? 0;
    },
    [variantQtyMap, productQtyMap],
  );

  const addToCart = (
    productId: string,
    variantId?: string,
    quantity = 1,
  ) => {
    const product = productById.get(productId);
    if (!product || quantity <= 0) {
      return;
    }
    if (product.stockLeft === 0) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }
    const currentTotalForProduct = productQtyMap.get(productId) ?? 0;
    if (
      typeof product.stockLeft === 'number' &&
      currentTotalForProduct >= product.stockLeft
    ) {
      showToast(`Only ${product.stockLeft} available in stock`);
      return;
    }

    const { nextItems, addedQty } = container.cartUseCases.addItemWithStock(
      cartItems,
      products,
      productId,
      variantId,
      quantity,
    );
    setCartItems(nextItems);
    if (
      typeof product.stockLeft === 'number' &&
      addedQty > 0 &&
      addedQty < Math.floor(quantity)
    ) {
      showToast(
        `Added ${addedQty} ${product.name} (max ${product.stockLeft} in stock)`,
      );
    }
  };

  const setCartItemQuantity = (
    productId: string,
    variantId: string,
    quantity: number,
  ) => {
    const product = products.find(p => p.id === productId);
    if (!product) {
      return;
    }
    if (quantity <= 0) {
      setCartItems(prev =>
        container.cartUseCases.setItemQuantityWithStock(
          prev,
          products,
          productId,
          variantId,
          0,
        ),
      );
      return;
    }
    if (product.stockLeft === 0) {
      showToast(`${product.name} is currently out of stock`);
      return;
    }
    setCartItems(prev =>
      container.cartUseCases.setItemQuantityWithStock(
        prev,
        products,
        productId,
        variantId,
        quantity,
      ),
    );
  };

  const decrementFromCart = (productId: string, variantId?: string) => {
    const product = products.find(p => p.id === productId);
    const targetVariantId = variantId ?? product?.variants[0]?.id;
    if (!targetVariantId) {
      return;
    }
    setCartItems(prev =>
      prev
        .map(item =>
          item.productId === productId && item.variantId === targetVariantId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter(item => item.quantity > 0),
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCouponCode(null);
    setSelectedTip(0);
    setDeliveryNote('');
    setRedeemCoins(false);
    setIsGiftOrder(false);
    setGiftMessage('');
  };

  const applyCoupon = (code: string) => {
    const check = container.cartUseCases.validateCoupon(
      code,
      totals.itemTotal,
      coupons,
    );
    if (!check.valid || !check.coupon) {
      showToast(check.message);
      return;
    }
    setAppliedCouponCode(check.coupon.code);
    showToast(check.message);
  };

  const removeCoupon = () => {
    setAppliedCouponCode(null);
    showToast('Coupon removed');
  };

  const addComboToCart = (comboId: string) => {
    const combo = bundles.find(c => c.id === comboId);
    if (!combo) {
      return;
    }
    setCartItems(
      prev =>
        container.cartUseCases.addItemsBatchWithStock(
          prev,
          products,
          combo.items,
        ).nextItems,
    );
    showToast(`${combo.title} added to cart!`);
  };

  const saveForLater = (productId: string, variantId: string) => {
    const existing = cartItems.find(
      item => item.productId === productId && item.variantId === variantId,
    );
    if (!existing) {
      return;
    }
    setCartItems(prev =>
      prev.filter(
        item => !(item.productId === productId && item.variantId === variantId),
      ),
    );
    setSavedForLater(prev => {
      const exists = prev.some(
        item => item.productId === productId && item.variantId === variantId,
      );
      return exists ? prev : [existing, ...prev];
    });
    showToast('Moved to Saved for Later');
  };

  const moveSavedToCart = (productId: string, variantId: string) => {
    const target = savedForLater.find(
      item => item.productId === productId && item.variantId === variantId,
    );
    if (!target) {
      return;
    }
    setSavedForLater(prev =>
      prev.filter(
        item => !(item.productId === productId && item.variantId === variantId),
      ),
    );
    setCartItems(prev =>
      container.cartUseCases.addItemWithStock(
        prev,
        products,
        target.productId,
        target.variantId,
        target.quantity,
      ).nextItems,
    );
    showToast('Moved back to Cart');
  };

  const resetCartState = useCallback(() => {
    setCartItems([]);
    setSavedForLater([]);
    setAppliedCouponCode(null);
    setSelectedTip(0);
    setDeliveryNote('');
    setSelectedSlotId(defaultSlotId);
    setSelectedPaymentMethod('upi');
    setNoCarryBag(false);
    setRedeemCoins(false);
    setIsGiftOrder(false);
    setGiftMessage('');
  }, [defaultSlotId]);

  return {
    cartItems,
    setCartItems,
    savedForLater,
    totals,
    getItemQuantity,
    addToCart,
    setCartItemQuantity,
    decrementFromCart,
    clearCart,
    resetCartState,
    appliedCouponCode,
    setAppliedCouponCode,
    applyCoupon,
    removeCoupon,
    selectedTip,
    setSelectedTip,
    deliveryNote,
    setDeliveryNote,
    selectedSlotId,
    setSelectedSlotId,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    noCarryBag,
    setNoCarryBag,
    redeemCoins,
    setRedeemCoins,
    isGiftOrder,
    setIsGiftOrder,
    giftMessage,
    setGiftMessage,
    addComboToCart,
    saveForLater,
    moveSavedToCart,
  };
}

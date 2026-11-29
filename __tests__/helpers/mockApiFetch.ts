import {
  BackendAddressDto,
  BackendBannerDto,
  BackendCategoryDto,
  BackendCollectionDto,
  BackendComboDto,
  BackendCouponDto,
  BackendDarkStoreDto,
  BackendOrderDto,
  BackendProductDto,
  BackendShoppingListDto,
  BackendStorefrontConfigDto,
  BackendSubscriptionDto,
  BackendTicketDto,
  BackendWalletTxDto,
} from '../../src/data/mappers/backendMappers';
import { CustomerProfileDto } from '../../src/data/datasources/HttpQuickDropApi';

export const TEST_CATEGORIES: BackendCategoryDto[] = [
  {
    id: 'fruits-veg',
    name: 'Vegetables & Fruits',
    shortName: 'Fruits & Veg',
    emoji: '🥑',
    tintBg: '#ECFDF5',
    tagline: 'Farm-fresh greens, seasonal fruits & herbs',
    subCategories: ['Fresh Vegetables', 'Seasonal Fruits', 'Herbs & Exotics'],
  },
  {
    id: 'dairy-bread',
    name: 'Dairy, Bread & Eggs',
    shortName: 'Dairy & Bread',
    emoji: '🥛',
    tintBg: '#FFF7ED',
    tagline: 'Morning milk, artisan breads, paneer & eggs',
    subCategories: ['Milk & Curd', 'Breads & Pav', 'Eggs & Butter'],
  },
  {
    id: 'munchies',
    name: 'Munchies & Crisps',
    shortName: 'Munchies',
    emoji: '🍟',
    tintBg: '#FEFCE8',
    tagline: 'Chips, namkeen, popcorn & movie-night snacks',
    subCategories: ['Chips & Nachos', 'Popcorn & Nuts'],
  },
  {
    id: 'cold-drinks',
    name: 'Cold Drinks & Juices',
    shortName: 'Cold Drinks',
    emoji: '🥤',
    tintBg: '#EFF6FF',
    tagline: 'Chilled sodas, cold coffees & fresh juices',
    subCategories: ['Soft Drinks', 'Cold Coffee'],
  },
  {
    id: 'instant-food',
    name: 'Instant & Frozen Food',
    shortName: 'Instant Food',
    emoji: '🍜',
    tintBg: '#FFF1F2',
    tagline: 'Noodles, momos & ready-in-3-min meals',
    subCategories: ['Noodles & Pasta', 'Frozen Snacks'],
  },
  {
    id: 'breakfast-cereals',
    name: 'Breakfast & Cereals',
    shortName: 'Breakfast',
    emoji: '🥣',
    tintBg: '#FEF3C7',
    tagline: 'Rolled oats, peanut butter & energy bars',
    subCategories: ['Oats & Muesli', 'Peanut Butter'],
  },
  {
    id: 'pharma-wellness',
    name: 'Wellness & First Aid',
    shortName: 'Wellness',
    emoji: '🩺',
    tintBg: '#F0F9FF',
    tagline: 'Electrolytes, vitamins & everyday care',
    subCategories: ['Hydration & ORS', 'Vitamins'],
  },
];

export const TEST_PRODUCTS: BackendProductDto[] = [
  {
    id: 'prod-amul-milk',
    categoryId: 'dairy-bread',
    subCategory: 'Milk & Curd',
    name: 'Amul Taaza Toned Fresh Milk',
    brand: 'Amul',
    emoji: '🥛',
    deliveryMins: 9,
    isVeg: true,
    rating: 4.9,
    ratingCount: '12k+',
    description: 'Fresh toned milk delivered cold.',
    highlights: ['Ultra-clean pouch', '4°C cold chain'],
    shelfLife: '2 days',
    tags: ['bestseller', 'breakfast'],
    stockLeft: 40,
    variants: [
      { id: 'v-amul-500', label: '500 ml', price: 27, mrp: 29 },
      { id: 'v-amul-1l', label: '1 L', price: 54, mrp: 58 },
    ],
  },
  {
    id: 'prod-paneer',
    categoryId: 'dairy-bread',
    subCategory: 'Milk & Curd',
    name: 'Malai Fresh Paneer Block',
    brand: 'Milky Mist',
    emoji: '🧀',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.8,
    ratingCount: '4.1k',
    description: 'Soft creamy paneer cubes ready to cook.',
    highlights: ['High protein', 'Zero preservatives'],
    shelfLife: '5 days',
    tags: ['bestseller', 'fresh'],
    stockLeft: 14,
    variants: [
      { id: 'v-paneer-200', label: '200 g', price: 89, mrp: 99 },
      { id: 'v-paneer-400', label: '400 g', price: 175, mrp: 199 },
    ],
  },
  {
    id: 'prod-sourdough',
    categoryId: 'dairy-bread',
    subCategory: 'Breads & Pav',
    name: 'Artisan Multigrain Sandwich Bread',
    brand: 'The Baker’s Dozen',
    emoji: '🍞',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.7,
    ratingCount: '2.3k',
    description: 'Stoneground multigrain loaf baked fresh.',
    highlights: ['Baked daily', 'High fibre'],
    shelfLife: '4 days',
    tags: ['breakfast'],
    variants: [
      { id: 'v-bread-400', label: '400 g', price: 65, mrp: 75 },
    ],
  },
  {
    id: 'prod-amul-butter',
    categoryId: 'dairy-bread',
    subCategory: 'Eggs & Butter',
    name: 'Amul Pasteurised Salted Butter',
    brand: 'Amul',
    emoji: '🧈',
    deliveryMins: 9,
    isVeg: true,
    rating: 4.9,
    ratingCount: '18k+',
    description: 'Classic creamy salted butter.',
    highlights: ['Rich creamy taste'],
    shelfLife: '6 months',
    tags: ['breakfast', 'bestseller'],
    variants: [
      { id: 'v-butter-100', label: '100 g', price: 58, mrp: 60 },
    ],
  },
  {
    id: 'prod-farm-eggs',
    categoryId: 'dairy-bread',
    subCategory: 'Eggs & Butter',
    name: 'Farm Fresh White Eggs',
    brand: 'Keggs',
    emoji: '🥚',
    deliveryMins: 10,
    isVeg: false,
    rating: 4.7,
    ratingCount: '5.5k',
    description: 'Cleaned and UV-sanitized farm eggs.',
    highlights: ['Rich in protein'],
    shelfLife: '10 days',
    tags: ['bestseller', 'breakfast'],
    stockLeft: 18,
    variants: [
      { id: 'v-eggs-6', label: '6 pcs', price: 52, mrp: 60 },
    ],
  },
  {
    id: 'prod-avocado',
    categoryId: 'fruits-veg',
    subCategory: 'Herbs & Exotics',
    name: 'Hass Avocado (Imported)',
    brand: 'QuickDrop Select',
    emoji: '🥑',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.6,
    ratingCount: '1.8k',
    description: 'Creamy ready-to-eat Hass avocados.',
    highlights: ['Hand-picked ripeness'],
    shelfLife: '3 days',
    tags: ['deal', 'fresh'],
    stockLeft: 3,
    variants: [
      { id: 'v-avo-1', label: '1 pc (180g)', price: 125, mrp: 165 },
      { id: 'v-avo-2', label: '2 pcs', price: 225, mrp: 299 },
    ],
  },
  {
    id: 'prod-coriander',
    categoryId: 'fruits-veg',
    subCategory: 'Herbs & Exotics',
    name: 'Fresh Coriander Leaves (Dhania)',
    brand: 'Farm Fresh',
    emoji: '🌿',
    deliveryMins: 9,
    isVeg: true,
    rating: 4.7,
    ratingCount: '9k+',
    description: 'Crisp aromatic coriander bunch.',
    highlights: ['Washed & sorted'],
    shelfLife: '3 days',
    tags: ['fresh', 'impulse'],
    variants: [
      { id: 'v-dhania-100', label: '100 g', price: 14, mrp: 20 },
    ],
  },
  {
    id: 'prod-alphonso-mango',
    categoryId: 'fruits-veg',
    subCategory: 'Seasonal Fruits',
    name: 'Ratnagiri Alphonso Mango Box',
    brand: 'Farm Fresh',
    emoji: '🥭',
    deliveryMins: 12,
    isVeg: true,
    rating: 4.9,
    ratingCount: '2.1k',
    description: 'Naturally ripened Ratnagiri Alphonso mangoes.',
    highlights: ['Carbide-free', 'GI tagged'],
    shelfLife: '4 days',
    tags: ['fresh'],
    stockLeft: 0,
    variants: [
      { id: 'v-mango-1kg', label: '6 pcs (1.2 kg)', price: 449, mrp: 549 },
    ],
  },
  {
    id: 'prod-maggi',
    categoryId: 'instant-food',
    subCategory: 'Noodles & Pasta',
    name: 'Maggi 2-Minute Masala Noodles (4 Pack)',
    brand: 'Maggi',
    emoji: '🍜',
    deliveryMins: 9,
    isVeg: true,
    rating: 4.9,
    ratingCount: '22k+',
    description: 'Iconic 2-minute masala noodles.',
    highlights: ['Quick 2-min cook'],
    shelfLife: '9 months',
    tags: ['bestseller', 'munchies'],
    variants: [
      { id: 'v-maggi-280', label: '280 g (4 pk)', price: 56, mrp: 60 },
    ],
  },
  {
    id: 'prod-momos',
    categoryId: 'instant-food',
    subCategory: 'Frozen Snacks',
    name: 'Prasuma Original Veg Momos',
    brand: 'Prasuma',
    emoji: '🥟',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.7,
    ratingCount: '3.2k',
    description: 'Delicate wrapper with juicy veggie filling.',
    highlights: ['Zero preservatives'],
    shelfLife: '6 months',
    tags: ['deal', 'munchies'],
    stockLeft: 20,
    variants: [
      { id: 'v-momo-24', label: '24 pcs', price: 195, mrp: 240 },
    ],
  },
  {
    id: 'prod-peanut-butter',
    categoryId: 'breakfast-cereals',
    subCategory: 'Peanut Butter',
    name: 'Pintola All Natural Crunchy Peanut Butter',
    brand: 'Pintola',
    emoji: '🥜',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.8,
    ratingCount: '6.4k',
    description: '30g protein per 100g with zero added sugar.',
    highlights: ['100% roasted peanuts', '30g protein'],
    shelfLife: '12 months',
    tags: ['bestseller', 'breakfast'],
    stockLeft: 13,
    variants: [
      { id: 'v-pb-350', label: '350 g', price: 149, mrp: 175 },
      { id: 'v-pb-1kg', label: '1 kg', price: 349, mrp: 425 },
    ],
  },
  {
    id: 'prod-rolled-oats',
    categoryId: 'breakfast-cereals',
    subCategory: 'Oats & Muesli',
    name: 'Quaker 100% Wholegrain Rolled Oats',
    brand: 'Quaker',
    emoji: '🥣',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.7,
    ratingCount: '4.5k',
    description: 'Wholegrain rolled oats for overnight bowls.',
    highlights: ['High dietary fibre'],
    shelfLife: '12 months',
    tags: ['breakfast'],
    variants: [
      { id: 'v-oats-400', label: '400 g', price: 89, mrp: 99 },
    ],
  },
  {
    id: 'prod-vitc-fizz',
    categoryId: 'pharma-wellness',
    subCategory: 'Vitamins',
    name: 'Fast&Up Charge Vitamin C + Zinc Fizz',
    brand: 'Fast&Up',
    emoji: '🍊',
    deliveryMins: 10,
    isVeg: true,
    rating: 4.8,
    ratingCount: '1.9k',
    description: '1000mg natural Amla extract with Zinc.',
    highlights: ['Fast effervescent absorption'],
    shelfLife: '18 months',
    tags: ['deal'],
    variants: [
      { id: 'v-vitc-20', label: '20 Tabs', price: 249, mrp: 299 },
    ],
  },
  {
    id: 'prod-ors-electrolyte',
    categoryId: 'pharma-wellness',
    subCategory: 'Hydration & ORS',
    name: 'Electral WHO Formula Instant ORS Sachet',
    brand: 'Electral',
    emoji: '💧',
    deliveryMins: 9,
    isVeg: true,
    rating: 4.9,
    ratingCount: '8k+',
    description: 'WHO recommended oral rehydration salts.',
    highlights: ['Instant hydration'],
    shelfLife: '24 months',
    tags: ['bestseller', 'impulse'],
    variants: [
      { id: 'v-ors-3pk', label: '3 Sachets', price: 66, mrp: 72 },
    ],
  },
];

export const TEST_BANNERS: BackendBannerDto[] = [
  {
    id: 'bn-fresh',
    eyebrow: 'FARM-TO-FRIDGE · 10 MINS',
    title: 'Morning Harvest Drops',
    subtitle: 'Up to 30% off fresh fruits, paneer & organic greens',
    ctaText: 'Shop Fresh',
    categoryId: 'fruits-veg',
    accentBg: '#1C1917',
    emoji: '🥑',
  },
];

export const TEST_DARK_STORES: BackendDarkStoreDto[] = [
  {
    id: 'hub-indiranagar',
    name: 'Indiranagar 100ft Road Hub',
    city: 'Bengaluru',
    pincode: '560038',
    etaMins: 9,
    isOpen: true,
    surgeFee: 0,
  },
];

export const TEST_COLLECTIONS: BackendCollectionDto[] = [
  {
    id: 'col-breakfast',
    title: 'Breakfast Express',
    subtitle: 'Fresh milk, bread & eggs in 9m',
    emoji: '🥐',
    badge: 'MORNING',
    categoryId: 'dairy-bread',
    tintBg: '#FFF7ED',
  },
];

export const TEST_COMBOS: BackendComboDto[] = [
  {
    id: 'combo-breakfast',
    title: 'Morning Toast & Chai Kit',
    subtitle: 'Multigrain Bread + Amul Butter + Milk',
    emoji: '🥪',
    comboSavingsLabel: 'SAVE ₹17',
    tintBg: '#FFF7ED',
    items: [
      { productId: 'prod-sourdough', variantId: 'v-bread-400' },
      { productId: 'prod-amul-butter', variantId: 'v-butter-100' },
      { productId: 'prod-amul-milk', variantId: 'v-amul-500' },
    ],
  },
  {
    id: 'combo-protein',
    title: 'Power Protein Breakfast',
    subtitle: 'Pintola Peanut Butter + Quaker Oats + Milk 1L',
    emoji: '🥜',
    comboSavingsLabel: 'SAVE ₹35',
    tintBg: '#FEF3C7',
    items: [
      { productId: 'prod-peanut-butter', variantId: 'v-pb-350' },
      { productId: 'prod-rolled-oats', variantId: 'v-oats-400' },
      { productId: 'prod-amul-milk', variantId: 'v-amul-1l' },
    ],
  },
];

export const TEST_COUPONS: BackendCouponDto[] = [
  {
    code: 'FIRSTDROP',
    title: '20% OFF up to ₹80',
    description: 'Valid on carts ₹149+',
    minOrder: 149,
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 80,
  },
  {
    code: 'WEEKEND20',
    title: 'Flat ₹30 OFF on orders above ₹199',
    description: 'Instant weekend savings',
    minOrder: 199,
    discountType: 'flat',
    discountValue: 30,
  },
  {
    code: 'QUICK50',
    title: 'Flat ₹50 OFF',
    description: 'On orders above ₹299',
    minOrder: 299,
    discountType: 'flat',
    discountValue: 50,
  },
  {
    code: 'PROTEIN15',
    title: '15% OFF up to ₹90',
    description: 'High protein baskets ₹399+',
    minOrder: 399,
    discountType: 'percent',
    discountValue: 15,
    maxDiscount: 90,
  },
];

export const TEST_STOREFRONT_CONFIG: BackendStorefrontConfigDto = {
  pricing: {
    baseDeliveryFee: 25,
    freeDeliveryThreshold: 199,
    passFreeDeliveryThreshold: 99,
    handlingFee: 4,
    carryBagFee: 5,
    passPlanPrice: 49,
  },
  deliverySlots: [
    {
      id: 'slot-express',
      label: '⚡ Instant (10 mins)',
      subtitle: 'Priority dispatch from nearest dark store',
      isExpress: true,
    },
    {
      id: 'slot-evening',
      label: 'Today, 8:00 PM – 9:00 PM',
      subtitle: 'Scheduled evening delivery',
    },
  ],
  paymentOptions: [
    {
      id: 'upi',
      title: 'UPI (GPay, PhonePe, Paytm)',
      subtitle: 'Instant payment · Zero convenience fee',
      badge: 'RECOMMENDED',
    },
    {
      id: 'wallet',
      title: 'QuickDrop Wallet',
      subtitle: 'Pay in 1 tap using wallet balance',
    },
    {
      id: 'card',
      title: 'Credit / Debit Card',
      subtitle: 'Visa, Mastercard, RuPay supported',
    },
    {
      id: 'cod',
      title: 'Cash / UPI on Delivery',
      subtitle: 'Pay rider via cash or QR at doorstep',
    },
  ],
  dailyRewards: [
    {
      id: 'rew-cash-25',
      title: '₹25 QuickDrop Cash',
      subtitle: 'Instant wallet credit for today’s drop',
      type: 'cash',
      amount: 25,
    },
    {
      id: 'rew-coins-20',
      title: '+20 QuickCoins',
      subtitle: 'Redeemable on your next checkout',
      type: 'coins',
      amount: 20,
    },
  ],
  freeGiftTiers: [
    {
      id: 'gift-dhania',
      threshold: 199,
      title: 'Free Fresh Coriander (100g)',
      emoji: '🌿',
      value: 20,
    },
    {
      id: 'gift-coke',
      threshold: 349,
      title: 'Free Coca-Cola Zero Can',
      emoji: '🥤',
      value: 40,
    },
    {
      id: 'gift-chocolate',
      threshold: 549,
      title: 'Free Silk Roast Almond Bar',
      emoji: '🍫',
      value: 50,
    },
  ],
  trendingSearches: ['Milk', 'Avocado', 'Maggi', 'Peanut Butter'],
  launchHubs: [
    'Indiranagar, Bengaluru',
    'Koramangala, Bengaluru',
    'HSR Layout, Bengaluru',
  ],
  supportIssues: [
    'Missing or wrong item',
    'Order delayed',
    'Quality not fresh',
  ],
  faqItems: [
    {
      q: 'How does 10-minute delivery work?',
      a: 'Orders pack within 2 mins at a local dark store and dispatch via EV.',
    },
  ],
  deliveryInstructionChips: [
    'Leave at doorstep',
    'Do not ring doorbell',
    'Call on arrival',
  ],
  tipAmounts: [10, 20, 30, 50],
  riderQuickMessages: [
    'Please call at the gate',
    'Leave parcel with security',
  ],
};

export function createMockApiState() {
  const profile: CustomerProfileDto = {
    id: 'usr-rohan',
    fullName: 'Rohan Verma',
    phone: '9876543210',
    email: 'rohan@gmail.com',
    walletBalance: 150,
    loyaltyCoins: 45,
    isPassMember: true,
    preferredHub: 'Indiranagar, Bengaluru',
  };

  let addresses: BackendAddressDto[] = [
    {
      id: 'addr-home',
      userId: 'usr-rohan',
      label: 'Home',
      flatDetails: 'Flat 402, Greenview Apts, 12th Main',
      area: 'Indiranagar, Bengaluru',
      etaMins: 9,
      isDefault: true,
    },
    {
      id: 'addr-work',
      userId: 'usr-rohan',
      label: 'Work',
      flatDetails: '5th Floor, Catalyst Coworks, 80ft Rd',
      area: 'Koramangala, Bengaluru',
      etaMins: 11,
      isDefault: false,
    },
  ];

  const walletTransactions: BackendWalletTxDto[] = [
    {
      id: 'wtx-init',
      userId: 'usr-rohan',
      title: 'Cashback Credit · ORDER #QD-78412',
      subtitle: 'QuickDrop Pass reward',
      amount: 50,
      type: 'credit',
      createdAt: 'Yesterday',
    },
  ];

  const shoppingLists: BackendShoppingListDto[] = [
    {
      id: 'list-protein',
      userId: 'usr-rohan',
      title: 'Gym & High Protein',
      emoji: '💪',
      subtitle: 'Eggs, Paneer, Peanut Butter & Greek Yogurt',
      items: [
        { productId: 'prod-farm-eggs', variantId: 'v-eggs-6', quantity: 1 },
        { productId: 'prod-paneer', variantId: 'v-paneer-200', quantity: 1 },
        { productId: 'prod-peanut-butter', variantId: 'v-pb-350', quantity: 1 },
        { productId: 'prod-amul-milk', variantId: 'v-amul-1l', quantity: 1 },
      ],
    },
  ];

  let subscriptions: BackendSubscriptionDto[] = [
    {
      id: 'sub-milk',
      userId: 'usr-rohan',
      productId: 'prod-amul-milk',
      variantId: 'v-amul-500',
      frequency: 'Daily',
      slotLabel: '7:00 AM Morning Drop',
      paused: false,
      nextDelivery: 'Tomorrow, 7:00 AM',
    },
  ];

  let orders: BackendOrderDto[] = [
    {
      id: 'ord-delivered-1',
      orderNumber: 'QD-78412',
      userId: 'usr-rohan',
      customerName: 'Rohan Verma',
      customerPhone: '9876543210',
      hubName: 'Indiranagar Dark Store',
      addressSummary: 'Home · Flat 402, Greenview Apts, Indiranagar',
      itemTotal: 274,
      handlingFee: 4,
      deliveryFee: 0,
      discount: 0,
      tip: 0,
      grandTotal: 278,
      savings: 36,
      paymentMethod: 'upi',
      stage: 'delivered',
      riderName: 'Vikram K.',
      riderPhone: '+91 98112 34560',
      riderRating: '4.9',
      riderDistanceKm: 0,
      riderCheckpoint: 'Delivered at doorstep',
      otp: '4812',
      etaMins: 0,
      createdAt: 'Yesterday, 6:40 PM',
      items: [
        {
          productId: 'prod-amul-milk',
          variantId: 'v-amul-1l',
          name: 'Amul Taaza Toned Fresh Milk',
          brand: 'Amul',
          variantLabel: '1 L',
          price: 54,
          mrp: 58,
          quantity: 1,
        },
        {
          productId: 'prod-sourdough',
          variantId: 'v-bread-400',
          name: 'Artisan Multigrain Sandwich Bread',
          brand: 'The Baker’s Dozen',
          variantLabel: '400 g',
          price: 65,
          mrp: 75,
          quantity: 1,
        },
        {
          productId: 'prod-amul-butter',
          variantId: 'v-butter-100',
          name: 'Amul Pasteurised Salted Butter',
          brand: 'Amul',
          variantLabel: '100 g',
          price: 58,
          mrp: 60,
          quantity: 1,
        },
        {
          productId: 'prod-paneer',
          variantId: 'v-paneer-200',
          name: 'Malai Fresh Paneer Block',
          brand: 'Milky Mist',
          variantLabel: '200 g',
          price: 89,
          mrp: 99,
          quantity: 1,
        },
      ],
    },
  ];

  const tickets: BackendTicketDto[] = [];
  let cart: { productId: string; variantId: string; quantity: number }[] = [];

  return {
    profile,
    getAddresses: () => addresses,
    setAddresses: (next: BackendAddressDto[]) => {
      addresses = next;
    },
    walletTransactions,
    shoppingLists,
    getSubscriptions: () => subscriptions,
    setSubscriptions: (next: BackendSubscriptionDto[]) => {
      subscriptions = next;
    },
    getOrders: () => orders,
    setOrders: (next: BackendOrderDto[]) => {
      orders = next;
    },
    tickets,
    getCart: () => cart,
    setCart: (
      next: { productId: string; variantId: string; quantity: number }[],
    ) => {
      cart = next;
    },
  };
}

export function createMockFetch(state = createMockApiState()): typeof fetch {
  return (async (input: string | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? 'GET').toUpperCase();
    const rawBody =
      typeof init?.body === 'string' && init.body.trim()
        ? JSON.parse(init.body)
        : undefined;

    if (url.endsWith('/api/health')) {
      return new Response(
        JSON.stringify({
          status: 'ok',
          database: 'postgresql',
          timestamp: new Date().toISOString(),
        }),
        { status: 200 },
      );
    }

    if (url.endsWith('/api/v1/catalog/home')) {
      return new Response(
        JSON.stringify({
          data: {
            categories: TEST_CATEGORIES,
            banners: TEST_BANNERS,
            products: TEST_PRODUCTS,
            darkStores: TEST_DARK_STORES,
            collections: TEST_COLLECTIONS,
            combos: TEST_COMBOS,
            coupons: TEST_COUPONS,
            storefrontConfig: TEST_STOREFRONT_CONFIG,
          },
          source: 'backend_api',
        }),
        { status: 200 },
      );
    }

    if (url.endsWith('/api/v1/storefront/config')) {
      return new Response(
        JSON.stringify({ data: TEST_STOREFRONT_CONFIG }),
        { status: 200 },
      );
    }

    if (url.endsWith('/api/v1/coupons')) {
      return new Response(JSON.stringify({ data: TEST_COUPONS }), {
        status: 200,
      });
    }

    if (url.endsWith('/api/v1/stores')) {
      return new Response(JSON.stringify({ data: TEST_DARK_STORES }), {
        status: 200,
      });
    }

    if (url.includes('/api/v1/auth/profile/')) {
      if (method === 'PATCH' && rawBody) {
        Object.assign(state.profile, rawBody);
      }
      return new Response(JSON.stringify({ data: state.profile }), {
        status: 200,
      });
    }

    if (url.endsWith('/api/v1/auth/otp/verify')) {
      if (rawBody) {
        if (rawBody.fullName) state.profile.fullName = rawBody.fullName;
        if (rawBody.email) state.profile.email = rawBody.email;
        if (rawBody.phone) state.profile.phone = rawBody.phone;
        if (rawBody.preferredHub)
          state.profile.preferredHub = rawBody.preferredHub;
      }
      return new Response(
        JSON.stringify({
          data: {
            verified: true,
            token: 'jwt-test-token',
            user: state.profile,
          },
        }),
        { status: 200 },
      );
    }

    if (url.includes('/api/v1/account/addresses')) {
      if (method === 'DELETE') {
        const addrId = url.split('/').pop()?.split('?')[0];
        state.setAddresses(state.getAddresses().filter(a => a.id !== addrId));
        return new Response(null, { status: 204 });
      }
      if (method === 'POST' && rawBody) {
        const saved: BackendAddressDto = {
          id: rawBody.id || `addr-${Date.now()}`,
          userId: rawBody.userId || 'usr-rohan',
          label: rawBody.label,
          flatDetails: rawBody.flatDetails,
          landmark: rawBody.landmark ?? null,
          area: rawBody.area,
          etaMins: rawBody.etaMins ?? 10,
          isDefault: Boolean(rawBody.isDefault),
        };
        state.setAddresses([saved, ...state.getAddresses()]);
        return new Response(JSON.stringify({ data: saved }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: state.getAddresses() }), {
        status: 200,
      });
    }

    if (url.includes('/api/v1/account/wallet/topup') && method === 'POST') {
      const amount = Number(rawBody?.amount ?? 0);
      state.profile.walletBalance += amount;
      const tx: BackendWalletTxDto = {
        id: `wtx-${Date.now()}`,
        userId: rawBody?.userId ?? 'usr-rohan',
        title: rawBody?.title ?? `Added ₹${amount}`,
        subtitle: rawBody?.subtitle ?? 'Verified UPI top-up',
        amount,
        type: 'credit',
        createdAt: 'Just now',
      };
      state.walletTransactions.unshift(tx);
      return new Response(
        JSON.stringify({
          data: { walletBalance: state.profile.walletBalance, transaction: tx },
        }),
        { status: 201 },
      );
    }

    if (url.includes('/api/v1/account/wallet/transactions')) {
      return new Response(JSON.stringify({ data: state.walletTransactions }), {
        status: 200,
      });
    }

    if (url.includes('/api/v1/account/lists')) {
      if (method === 'POST' && rawBody) {
        state.shoppingLists.unshift(rawBody);
        return new Response(JSON.stringify({ data: rawBody }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: state.shoppingLists }), {
        status: 200,
      });
    }

    if (url.includes('/api/v1/account/subscriptions')) {
      if (method === 'DELETE') {
        const subId = url.split('/').pop()?.split('?')[0];
        state.setSubscriptions(
          state.getSubscriptions().filter(s => s.id !== subId),
        );
        return new Response(null, { status: 204 });
      }
      if (method === 'POST' && rawBody) {
        const idx = state.getSubscriptions().findIndex(s => s.id === rawBody.id);
        const next = [...state.getSubscriptions()];
        if (idx >= 0) next[idx] = rawBody;
        else next.unshift(rawBody);
        state.setSubscriptions(next);
        return new Response(JSON.stringify({ data: rawBody }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: state.getSubscriptions() }), {
        status: 200,
      });
    }

    if (url.includes('/api/v1/account/cart')) {
      if (method === 'PUT' && rawBody) {
        state.setCart(rawBody.items ?? []);
        return new Response(JSON.stringify({ data: state.getCart() }), {
          status: 200,
        });
      }
      return new Response(JSON.stringify({ data: state.getCart() }), {
        status: 200,
      });
    }

    if (url.endsWith('/api/v1/account/rewards/claim') && method === 'POST') {
      const rew =
        TEST_STOREFRONT_CONFIG.dailyRewards?.find(
          r => r.id === rawBody?.rewardId,
        ) ?? TEST_STOREFRONT_CONFIG.dailyRewards?.[0];
      if (rew?.type === 'cash') {
        state.profile.walletBalance += rew.amount;
      } else if (rew) {
        state.profile.loyaltyCoins += rew.amount;
      }
      return new Response(
        JSON.stringify({
          data: {
            walletBalance: state.profile.walletBalance,
            loyaltyCoins: state.profile.loyaltyCoins,
            reward: rew,
          },
        }),
        { status: 200 },
      );
    }

    if (url.includes('/api/v1/support/tickets')) {
      if (method === 'POST' && rawBody) {
        const ticket: BackendTicketDto = {
          id: `QD-SUP-${state.tickets.length + 1001}`,
          orderNumber: rawBody.orderNumber ?? 'General',
          customerName: rawBody.customerName ?? state.profile.fullName,
          issueType: rawBody.issueType ?? 'Support',
          message: rawBody.message ?? '',
          status: 'Open',
          createdAt: 'Just now',
        };
        state.tickets.unshift(ticket);
        return new Response(JSON.stringify({ data: ticket }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: state.tickets }), {
        status: 200,
      });
    }

    if (url.endsWith('/api/v1/payments/verify')) {
      return new Response(
        JSON.stringify({
          data: {
            verified: true,
            transactionId: 'PAY-1001',
            signature: 'sig-abc',
          },
        }),
        { status: 200 },
      );
    }

    if (url.includes('/api/v1/orders')) {
      if (url.endsWith('/cancel') && method === 'POST') {
        const orderId = url.split('/orders/')[1].split('/')[0];
        const ord = state.getOrders().find(o => o.id === orderId);
        if (ord) {
          ord.stage = 'cancelled';
          ord.cancelReason = rawBody?.reason;
        }
        return new Response(JSON.stringify({ data: ord }), { status: 200 });
      }
      if (url.endsWith('/rate') && method === 'POST') {
        const orderId = url.split('/orders/')[1].split('/')[0];
        const ord = state.getOrders().find(o => o.id === orderId);
        if (ord) {
          ord.ratingGiven = rawBody?.rating;
        }
        return new Response(JSON.stringify({ data: ord }), { status: 200 });
      }
      if (url.endsWith('/messages') && method === 'POST') {
        const orderId = url.split('/orders/')[1].split('/')[0];
        const ord = state.getOrders().find(o => o.id === orderId);
        return new Response(JSON.stringify({ data: ord }), { status: 200 });
      }
      if (method === 'POST' && rawBody) {
        const created: BackendOrderDto = {
          id: `ord-srv-${Date.now()}`,
          orderNumber: `QD-${Math.floor(85000 + Math.random() * 14000)}`,
          userId: rawBody.userId ?? 'usr-rohan',
          customerName: rawBody.customerName ?? state.profile.fullName,
          customerPhone: rawBody.customerPhone ?? state.profile.phone,
          hubName: rawBody.hubName ?? 'Indiranagar Dark Store',
          addressSummary: rawBody.addressSummary ?? 'Home · Indiranagar',
          itemTotal: 199,
          handlingFee: 4,
          deliveryFee: 0,
          discount: 0,
          tip: rawBody.tip ?? 0,
          grandTotal: 203,
          savings: 20,
          paymentMethod: rawBody.paymentMethod ?? 'upi',
          couponCode: rawBody.couponCode ?? null,
          stage: 'confirmed',
          riderName: 'Vikram K.',
          riderPhone: '+91 98112 34560',
          riderRating: '4.9',
          riderDistanceKm: 1.8,
          riderCheckpoint: 'Dark Store Dispatch Bay',
          otp: '1234',
          etaMins: 9,
          createdAt: 'Just now',
          items: (rawBody.items ?? []).map(
            (i: { productId: string; variantId: string; quantity: number }) => {
              const p = TEST_PRODUCTS.find(prod => prod.id === i.productId);
              const v = p?.variants.find(vr => vr.id === i.variantId);
              return {
                productId: i.productId,
                variantId: i.variantId,
                name: p?.name ?? 'Item',
                brand: p?.brand ?? 'QuickDrop',
                variantLabel: v?.label ?? '1 unit',
                price: v?.price ?? 50,
                mrp: v?.mrp ?? 60,
                quantity: i.quantity,
              };
            },
          ),
        };
        state.setOrders([created, ...state.getOrders()]);
        return new Response(JSON.stringify({ data: created }), { status: 201 });
      }
      return new Response(JSON.stringify({ data: state.getOrders() }), {
        status: 200,
      });
    }

    return new Response(JSON.stringify({ data: [] }), { status: 200 });
  }) as typeof fetch;
}

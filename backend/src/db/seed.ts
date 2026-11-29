import { DbExecutor, createDbExecutor, createPgPool, runMigrations } from './pool';

const SEED_CATEGORIES = [
  {
    id: 'fruits-veg',
    name: 'Vegetables & Fruits',
    short_name: 'Fruits & Veg',
    emoji: '🥑',
    tint_bg: '#ECFDF5',
    tagline: 'Farm-fresh greens, seasonal fruits & herbs',
    sub_categories: ['Fresh Vegetables', 'Seasonal Fruits', 'Herbs & Exotics'],
    sort_order: 1,
  },
  {
    id: 'dairy-bread',
    name: 'Dairy, Bread & Eggs',
    short_name: 'Dairy & Bread',
    emoji: '🥛',
    tint_bg: '#FFF7ED',
    tagline: 'Morning milk, artisan breads, paneer & eggs',
    sub_categories: ['Milk & Curd', 'Breads & Pav', 'Eggs & Butter'],
    sort_order: 2,
  },
  {
    id: 'munchies',
    name: 'Munchies & Crisps',
    short_name: 'Munchies',
    emoji: '🍟',
    tint_bg: '#FEFCE8',
    tagline: 'Chips, namkeen, popcorn & movie-night snacks',
    sub_categories: ['Chips & Nachos', 'Indian Namkeen', 'Popcorn & Nuts'],
    sort_order: 3,
  },
  {
    id: 'cold-drinks',
    name: 'Cold Drinks & Juices',
    short_name: 'Cold Drinks',
    emoji: '🥤',
    tint_bg: '#EFF6FF',
    tagline: 'Chilled sodas, cold coffees & fresh juices',
    sub_categories: ['Sparkling & Sodas', 'Cold Coffee & Tea', 'Fruit Juices'],
    sort_order: 4,
  },
  {
    id: 'instant-food',
    name: 'Instant & Frozen',
    short_name: 'Instant Food',
    emoji: '🍜',
    tint_bg: '#FEF2F2',
    tagline: '2-min noodles, momos, batters & ready meals',
    sub_categories: ['Noodles & Pasta', 'Frozen Snacks', 'Dosa & Idli Batter'],
    sort_order: 5,
  },
  {
    id: 'tea-coffee',
    name: 'Tea, Coffee & Sweet',
    short_name: 'Tea & Sweet',
    emoji: '☕️',
    tint_bg: '#F5F3FF',
    tagline: 'Chai blends, roast coffee, chocolates & ice cream',
    sub_categories: ['Tea & Coffee', 'Chocolates', 'Ice Creams'],
    sort_order: 6,
  },
  {
    id: 'bakery-biscuits',
    name: 'Bakery & Biscuits',
    short_name: 'Bakery',
    emoji: '🥐',
    tint_bg: '#FFF1F2',
    tagline: 'Croissants, cookies, rusks & tea cakes',
    sub_categories: ['Cookies & Biscuits', 'Cakes & Croissants'],
    sort_order: 7,
  },
  {
    id: 'home-care',
    name: 'Home & Personal Care',
    short_name: 'Home Care',
    emoji: '🧴',
    tint_bg: '#F0FDFA',
    tagline: 'Daily hygiene, detergents & kitchen essentials',
    sub_categories: ['Personal Care', 'Cleaning Supplies'],
    sort_order: 8,
  },
  {
    id: 'breakfast-cereals',
    name: 'Cereals & Spreads',
    short_name: 'Spreads',
    emoji: '🥜',
    tint_bg: '#FEF3C7',
    tagline: 'Peanut butter, rolled oats, honey & muesli',
    sub_categories: ['Peanut Butter', 'Oats & Muesli', 'Honey & Syrups'],
    sort_order: 9,
  },
  {
    id: 'pharma-wellness',
    name: 'Wellness & First Aid',
    short_name: 'Wellness',
    emoji: '🩺',
    tint_bg: '#F0F9FF',
    tagline: 'Electrolytes, immunity fizz & first-aid basics',
    sub_categories: ['Hydration & ORS', 'Vitamins', 'First Aid'],
    sort_order: 10,
  },
  {
    id: 'baby-pet',
    name: 'Baby & Pet Care',
    short_name: 'Baby & Pet',
    emoji: '🐾',
    tint_bg: '#FDF2F8',
    tagline: 'Gentle baby wipes & crunchy pet treats',
    sub_categories: ['Baby Essentials', 'Pet Treats'],
    sort_order: 11,
  },
  {
    id: 'electronics-stationery',
    name: 'Chargers & Essentials',
    short_name: 'Tech & Desk',
    emoji: '🔌',
    tint_bg: '#EEF2FF',
    tagline: 'Fast charging cables, batteries & desk tools',
    sub_categories: ['Cables & Power', 'Batteries'],
    sort_order: 12,
  },
];

const SEED_PRODUCTS = [
  {
    id: 'prod-amul-milk',
    category_id: 'dairy-bread',
    sub_category: 'Milk & Curd',
    name: 'Amul Taaza Toned Fresh Milk',
    brand: 'Amul',
    emoji: '🥛',
    badge_text: 'BESTSELLER',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '24k+',
    description: 'Pasteurised homogenised toned fresh milk kept chilled at 4°C.',
    highlights: ['3.0% minimum milk fat', 'Zero preservatives', 'Delivered chilled'],
    shelf_life: '2 days refrigerated',
    tags: ['bestseller', 'breakfast'],
    stock_left: 25,
    variants: [
      { id: 'v-amul-500', label: '500 ml', price: 27, mrp: 29 },
      { id: 'v-amul-1l', label: '1 L', price: 54, mrp: 58 },
    ],
  },
  {
    id: 'prod-farm-eggs',
    category_id: 'dairy-bread',
    sub_category: 'Eggs & Butter',
    name: 'Farm Fresh White Eggs',
    brand: 'Keggs',
    emoji: '🥚',
    badge_text: 'HIGH PROTEIN',
    delivery_mins: 9,
    is_veg: false,
    rating: 4.8,
    rating_count: '11k+',
    description: 'Antibiotic-residue-free table eggs cleaned and UV-sanitised.',
    highlights: ['6g protein per egg', 'UV-sanitised shells', 'Zero antibiotics'],
    shelf_life: '14 days',
    tags: ['bestseller', 'breakfast'],
    stock_left: 18,
    variants: [
      { id: 'v-eggs-6', label: '6 pcs', price: 52, mrp: 60 },
      { id: 'v-eggs-12', label: '12 pcs', price: 98, mrp: 115 },
    ],
  },
  {
    id: 'prod-sourdough',
    category_id: 'dairy-bread',
    sub_category: 'Breads & Pav',
    name: 'Artisan Multigrain Sandwich Bread',
    brand: 'The Baker’s Dozen',
    emoji: '🍞',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '4.1k',
    description: 'Soft, zero-maida multigrain loaf baked with flax, sunflower, and pumpkin seeds.',
    highlights: ['100% whole wheat', 'Zero preservatives', 'Baked today'],
    shelf_life: '4 days',
    tags: ['breakfast'],
    stock_left: null,
    variants: [
      { id: 'v-bread-400', label: '400 g', price: 65, mrp: 75 },
      { id: 'v-bread-800', label: '800 g', price: 122, mrp: 145 },
    ],
  },
  {
    id: 'prod-amul-butter',
    category_id: 'dairy-bread',
    sub_category: 'Eggs & Butter',
    name: 'Amul Pasteurised Salted Butter',
    brand: 'Amul',
    emoji: '🧈',
    badge_text: 'POPULAR',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '22k',
    description: 'Rich, creamy salted butter crafted from pure milk fat.',
    highlights: ['Rich creamy taste', '100% real dairy', 'Easy spread pack'],
    shelf_life: '9 months chilled',
    tags: ['breakfast', 'bestseller'],
    stock_left: null,
    variants: [
      { id: 'v-butter-100', label: '100 g', price: 58, mrp: 60 },
      { id: 'v-butter-500', label: '500 g', price: 275, mrp: 295 },
    ],
  },
  {
    id: 'prod-paneer',
    category_id: 'dairy-bread',
    sub_category: 'Milk & Curd',
    name: 'Malai Fresh Paneer Block',
    brand: 'Milky Mist',
    emoji: '🧀',
    badge_text: 'FRESH TODAY',
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '9.4k',
    description: 'Soft, succulent malai paneer crafted daily.',
    highlights: ['18g protein per 100g', 'Vacuum sealed', 'No added starch'],
    shelf_life: '6 days',
    tags: ['bestseller', 'fresh'],
    stock_left: 14,
    variants: [
      { id: 'v-paneer-200', label: '200 g', price: 89, mrp: 99 },
      { id: 'v-paneer-400', label: '400 g', price: 175, mrp: 199 },
    ],
  },
  {
    id: 'prod-greek-yogurt',
    category_id: 'dairy-bread',
    sub_category: 'Milk & Curd',
    name: 'Epigamia Blueberry Greek Yogurt',
    brand: 'Epigamia',
    emoji: '🫐',
    badge_text: 'HIGH PROTEIN',
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '5.4k',
    description: 'Thick, creamy strained Greek yogurt layered with real blueberry compote and 7g protein.',
    highlights: ['No preservatives', '7g protein per cup', 'Live probiotic cultures'],
    shelf_life: '10 days refrigerated',
    tags: ['breakfast', 'bestseller'],
    stock_left: null,
    variants: [
      { id: 'v-yog-90', label: '90 g', price: 55, mrp: 60 },
      { id: 'v-yog-2pk', label: '2 x 90 g', price: 105, mrp: 120 },
    ],
  },
  {
    id: 'prod-banana',
    category_id: 'fruits-veg',
    sub_category: 'Seasonal Fruits',
    name: 'Yelakki Baby Banana (Sweet)',
    brand: 'Farm Fresh',
    emoji: '🍌',
    badge_text: '20% OFF',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.7,
    rating_count: '11.2k',
    description: 'Naturally sweet, bite-sized Yelakki bananas sourced directly from Karnataka farms.',
    highlights: ['Naturally ripened', 'Rich in potassium', 'Morning harvest'],
    shelf_life: '3-4 days',
    tags: ['bestseller', 'fresh', 'breakfast'],
    stock_left: null,
    variants: [
      { id: 'v-banana-500', label: '500 g', price: 44, mrp: 55 },
      { id: 'v-banana-1kg', label: '1 kg', price: 82, mrp: 105 },
    ],
  },
  {
    id: 'prod-tomato',
    category_id: 'fruits-veg',
    sub_category: 'Fresh Vegetables',
    name: 'Hybrid Red Juicy Tomatoes',
    brand: 'Farm Fresh',
    emoji: '🍅',
    badge_text: '28% OFF',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.6,
    rating_count: '14.1k',
    description: 'Firm, plump red tomatoes selected for daily curries, salads, and fresh chutneys.',
    highlights: ['Hand-sorted', 'Pesticide-checked', 'Fresh batch'],
    shelf_life: '4-5 days',
    tags: ['deal', 'fresh'],
    stock_left: null,
    variants: [
      { id: 'v-tom-500', label: '500 g', price: 24, mrp: 34 },
      { id: 'v-tom-1kg', label: '1 kg', price: 45, mrp: 65 },
    ],
  },
  {
    id: 'prod-avocado',
    category_id: 'fruits-veg',
    sub_category: 'Herbs & Exotics',
    name: 'Hass Avocado (Imported)',
    brand: 'QuickDrop Select',
    emoji: '🥑',
    badge_text: 'LIMITED',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '4.2k',
    description: 'Creamy Peruvian Hass avocado, hand-checked for ripeness.',
    highlights: ['Rich healthy fats', 'Ready-to-eat batch', 'Protective sleeve'],
    shelf_life: '4 days',
    tags: ['deal', 'fresh'],
    stock_left: 3,
    variants: [
      { id: 'v-avo-1', label: '1 pc (180g)', price: 125, mrp: 165 },
      { id: 'v-avo-2', label: '2 pcs', price: 225, mrp: 299 },
    ],
  },
  {
    id: 'prod-alphonso-mango',
    category_id: 'fruits-veg',
    sub_category: 'Seasonal Fruits',
    name: 'Ratnagiri Alphonso Mango Box',
    brand: 'Farm Fresh',
    emoji: '🥭',
    badge_text: 'SEASONAL',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.9,
    rating_count: '2.9k',
    description: 'GI-tagged Ratnagiri Alphonso mangoes ripened naturally in hay.',
    highlights: ['Carbide-free', 'Hand-picked Grade A', 'Next batch 6:00 AM'],
    shelf_life: '4 days',
    tags: ['fresh'],
    stock_left: 0,
    variants: [{ id: 'v-mango-6', label: '6 pcs (1.2 kg)', price: 449, mrp: 549 }],
  },
  {
    id: 'prod-onion',
    category_id: 'fruits-veg',
    sub_category: 'Fresh Vegetables',
    name: 'Nashik Red Onion (Grade A)',
    brand: 'Farm Fresh',
    emoji: '🧅',
    badge_text: null,
    delivery_mins: 9,
    is_veg: true,
    rating: 4.6,
    rating_count: '19.8k',
    description: 'Dry, medium-sized Nashik onions with crisp layers and sharp flavour.',
    highlights: ['Zero moisture damage', 'Clean outer peel', 'Daily kitchen must'],
    shelf_life: '15 days',
    tags: ['fresh'],
    stock_left: null,
    variants: [
      { id: 'v-onion-1kg', label: '1 kg', price: 42, mrp: 54 },
      { id: 'v-onion-2kg', label: '2 kg', price: 79, mrp: 102 },
    ],
  },
  {
    id: 'prod-coriander',
    category_id: 'fruits-veg',
    sub_category: 'Herbs & Exotics',
    name: 'Fresh Coriander Leaves (Dhania)',
    brand: 'Farm Fresh',
    emoji: '🌿',
    badge_text: null,
    delivery_mins: 8,
    is_veg: true,
    rating: 4.5,
    rating_count: '8.9k',
    description: 'Aromatic green coriander bunch washed and packed in breathable food-grade sleeves.',
    highlights: ['Freshly cut roots', 'Fragrant leaves', 'Ideal for garnish'],
    shelf_life: '3 days refrigerated',
    tags: ['fresh', 'impulse'],
    stock_left: null,
    variants: [{ id: 'v-dhania-100', label: '100 g', price: 14, mrp: 20 }],
  },
  {
    id: 'prod-lays-magic',
    category_id: 'munchies',
    sub_category: 'Chips & Nachos',
    name: 'Lay’s India’s Magic Masala Chips',
    brand: 'Lay’s',
    emoji: '🥔',
    badge_text: 'TOP PICK',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '31k',
    description: 'Crispy potato chips dusted with bold Indian spices.',
    highlights: ['100% quality potatoes', 'Crunchy ridge cut', 'Party pack ready'],
    shelf_life: '4 months',
    tags: ['bestseller', 'munchies', 'impulse'],
    stock_left: null,
    variants: [
      { id: 'v-lays-48', label: '48 g', price: 20, mrp: 20 },
      { id: 'v-lays-90', label: '90 g', price: 45, mrp: 50 },
    ],
  },
  {
    id: 'prod-doritos',
    category_id: 'munchies',
    sub_category: 'Chips & Nachos',
    name: 'Doritos Nacho Cheese Tortilla Chips',
    brand: 'Doritos',
    emoji: '🔺',
    badge_text: '15% OFF',
    delivery_mins: 9,
    is_veg: true,
    rating: 4.7,
    rating_count: '9.4k',
    description: 'Bold triangular corn tortilla chips coated in rich cheddar & tangy nacho seasoning.',
    highlights: ['Extra crunch', 'Great with salsa', 'Resealable party size'],
    shelf_life: '5 months',
    tags: ['munchies', 'deal'],
    stock_left: null,
    variants: [
      { id: 'v-dor-82', label: '82.5 g', price: 44, mrp: 50 },
      { id: 'v-dor-150', label: '150 g', price: 85, mrp: 99 },
    ],
  },
  {
    id: 'prod-bhujia',
    category_id: 'munchies',
    sub_category: 'Indian Namkeen',
    name: 'Haldiram’s Aloo Bhujia Crispy',
    brand: 'Haldiram’s',
    emoji: '🥨',
    badge_text: null,
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '15.6k',
    description: 'Classic crispy potato and gram-flour noodles spiced with mint and black pepper.',
    highlights: ['Authentic Bikaneri taste', 'Zero trans fat', 'Chai-time classic'],
    shelf_life: '6 months',
    tags: ['munchies', 'bestseller'],
    stock_left: null,
    variants: [
      { id: 'v-bhujia-200', label: '200 g', price: 52, mrp: 58 },
      { id: 'v-bhujia-400', label: '400 g', price: 98, mrp: 112 },
    ],
  },
  {
    id: 'prod-popcorn',
    category_id: 'munchies',
    sub_category: 'Popcorn & Nuts',
    name: 'Act II Butter Delite Instant Popcorn',
    brand: 'Act II',
    emoji: '🍿',
    badge_text: null,
    delivery_mins: 8,
    is_veg: true,
    rating: 4.6,
    rating_count: '6.8k',
    description: 'Hot, fluffy buttered popcorn ready on stovetop or microwave in 3 minutes.',
    highlights: ['Ready in 3 mins', 'Whole-grain corn', 'Movie night staple'],
    shelf_life: '9 months',
    tags: ['munchies', 'impulse'],
    stock_left: null,
    variants: [{ id: 'v-pop-99', label: '99 g', price: 32, mrp: 35 }],
  },
  {
    id: 'prod-coke-zero',
    category_id: 'cold-drinks',
    sub_category: 'Sparkling & Sodas',
    name: 'Coca-Cola Zero Sugar Chilled Can',
    brand: 'Coca-Cola',
    emoji: '🥤',
    badge_text: 'CHILLED',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.8,
    rating_count: '13.5k',
    description: 'Zero-calorie crisp cola served chilled straight from our cold-room dark store.',
    highlights: ['Zero sugar', 'Delivered chilled', 'Recyclable aluminium can'],
    shelf_life: '6 months',
    tags: ['bestseller', 'munchies', 'impulse'],
    stock_left: null,
    variants: [
      { id: 'v-coke-300', label: '300 ml', price: 38, mrp: 40 },
      { id: 'v-coke-6pk', label: '6 x 300 ml', price: 210, mrp: 240 },
    ],
  },
  {
    id: 'prod-cold-coffee',
    category_id: 'cold-drinks',
    sub_category: 'Cold Coffee & Tea',
    name: 'Sleepy Owl Classic Cold Coffee Bottle',
    brand: 'Sleepy Owl',
    emoji: '🧋',
    badge_text: '20% OFF',
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '5.7k',
    description: 'Velvety 100% Arabica cold-brewed coffee blended with creamy milk.',
    highlights: ['100% Arabica beans', 'No preservatives', 'Ready to drink chilled'],
    shelf_life: '3 months',
    tags: ['deal', 'breakfast'],
    stock_left: null,
    variants: [
      { id: 'v-coffee-200', label: '200 ml', price: 79, mrp: 99 },
      { id: 'v-coffee-pk4', label: '4 x 200 ml', price: 299, mrp: 396 },
    ],
  },
  {
    id: 'prod-orange-juice',
    category_id: 'cold-drinks',
    sub_category: 'Fruit Juices',
    name: 'Raw Pressery Valencia Orange Juice',
    brand: 'Raw Pressery',
    emoji: '🍊',
    badge_text: 'NO SUGAR',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '4.4k',
    description: 'Cold-pressed Valencia orange juice with zero added sugar.',
    highlights: ['100% cold-pressed', 'Rich in Vitamin C', 'No water added'],
    shelf_life: '21 days chilled',
    tags: ['breakfast', 'deal'],
    stock_left: null,
    variants: [
      { id: 'v-oj-250', label: '250 ml', price: 75, mrp: 90 },
      { id: 'v-oj-1l', label: '1 L', price: 245, mrp: 295 },
    ],
  },
  {
    id: 'prod-maggi',
    category_id: 'instant-food',
    sub_category: 'Noodles & Pasta',
    name: 'Maggi 2-Minute Masala Noodles (4 Pack)',
    brand: 'Maggi',
    emoji: '🍜',
    badge_text: 'BESTSELLER',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '40k+',
    description: 'Iconic masala noodles loaded with roasted spices.',
    highlights: ['Source of iron', 'Classic Tastemaker inside', 'Value 4-pack'],
    shelf_life: '9 months',
    tags: ['bestseller', 'munchies'],
    stock_left: null,
    variants: [
      { id: 'v-maggi-280', label: '280 g (4 pk)', price: 56, mrp: 60 },
      { id: 'v-maggi-560', label: '560 g (8 pk)', price: 108, mrp: 120 },
    ],
  },
  {
    id: 'prod-idli-batter',
    category_id: 'instant-food',
    sub_category: 'Dosa & Idli Batter',
    name: 'iD Fresh Natural Idli & Dosa Batter',
    brand: 'iD Fresh',
    emoji: '🥞',
    badge_text: 'FRESH BATCH',
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '24k',
    description: 'Stone-ground rice and urad dal batter fermented naturally with RO-purified water.',
    highlights: ['Zero soda or chemicals', 'Makes 20 soft idlis', 'Easy-pour pouch'],
    shelf_life: '6 days chilled',
    tags: ['breakfast', 'bestseller'],
    stock_left: null,
    variants: [{ id: 'v-id-1kg', label: '1 kg', price: 88, mrp: 99 }],
  },
  {
    id: 'prod-momos',
    category_id: 'instant-food',
    sub_category: 'Frozen Snacks',
    name: 'Prasuma Original Veg Momos',
    brand: 'Prasuma',
    emoji: '🥟',
    badge_text: 'PARTY HIT',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '6.8k',
    description: 'Juicy frozen vegetable momos with spicy red chilli dip.',
    highlights: ['Ready in 5 mins', 'Includes spicy dip', 'Flash frozen'],
    shelf_life: '6 months frozen',
    tags: ['deal', 'munchies'],
    stock_left: 20,
    variants: [{ id: 'v-momo-24', label: '24 pcs', price: 195, mrp: 240 }],
  },
  {
    id: 'prod-dairy-milk',
    category_id: 'tea-coffee',
    sub_category: 'Chocolates',
    name: 'Cadbury Dairy Milk Silk Hazelnut',
    brand: 'Cadbury',
    emoji: '🍫',
    badge_text: 'SWEET TREAT',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '19k',
    description: 'Silky smooth milk chocolate generously studded with crunchy roasted whole hazelnuts.',
    highlights: ['100% sustainably sourced cocoa', 'Delivered chilled', 'Gift-ready bar'],
    shelf_life: '9 months',
    tags: ['munchies', 'impulse'],
    stock_left: null,
    variants: [
      { id: 'v-silk-58', label: '58 g', price: 85, mrp: 95 },
      { id: 'v-silk-143', label: '143 g', price: 185, mrp: 215 },
    ],
  },
  {
    id: 'prod-ice-cream',
    category_id: 'tea-coffee',
    sub_category: 'Ice Creams',
    name: 'NIC Belgian Dark Chocolate Ice Cream',
    brand: 'NIC',
    emoji: '🍨',
    badge_text: '25% OFF',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '8.3k',
    description: 'Velvety artisanal ice cream crafted with pure milk and rich Belgian dark chocolate.',
    highlights: ['No artificial flavours', 'Packed with dry ice', '500ml family tub'],
    shelf_life: '6 months frozen',
    tags: ['deal', 'munchies'],
    stock_left: null,
    variants: [
      { id: 'v-nic-100', label: '100 ml', price: 79, mrp: 99 },
      { id: 'v-nic-500', label: '500 ml', price: 249, mrp: 330 },
    ],
  },
  {
    id: 'prod-green-tea',
    category_id: 'tea-coffee',
    sub_category: 'Tea & Coffee',
    name: 'Organic India Classic Tulsi Green Tea',
    brand: 'Organic India',
    emoji: '🍵',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '4.1k',
    description: 'Antioxidant-rich organic green tea blended with Rama, Krishna, and Vana Tulsi leaves.',
    highlights: ['100% certified organic', '25 staple-free tea bags', 'Stress relief blend'],
    shelf_life: '18 months',
    tags: ['breakfast'],
    stock_left: null,
    variants: [{ id: 'v-gt-25', label: '25 Tea Bags', price: 175, mrp: 205 }],
  },
  {
    id: 'prod-croissant',
    category_id: 'bakery-biscuits',
    sub_category: 'Cakes & Croissants',
    name: 'Fresh Butter French Croissant (2 pcs)',
    brand: 'QuickDrop Café',
    emoji: '🥐',
    badge_text: 'WARM BAKE',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '3.2k',
    description: 'Flaky, golden-layered croissants baked fresh with cultured French-style butter.',
    highlights: ['27 crisp pastry layers', 'Zero palm oil', 'Morning café favourite'],
    shelf_life: '2 days',
    tags: ['breakfast', 'deal'],
    stock_left: null,
    variants: [{ id: 'v-crois-2', label: '2 pcs (140g)', price: 129, mrp: 150 }],
  },
  {
    id: 'prod-oreo',
    category_id: 'bakery-biscuits',
    sub_category: 'Cookies & Biscuits',
    name: 'Oreo Original Vanilla Creme Cookies',
    brand: 'Cadbury Oreo',
    emoji: '🍪',
    badge_text: null,
    delivery_mins: 8,
    is_veg: true,
    rating: 4.8,
    rating_count: '17k',
    description: 'Crunchy cocoa wafers sandwiched with signature sweet vanilla creme filling.',
    highlights: ['Twist, lick & dunk', 'Family twin pack', 'Zero trans fat'],
    shelf_life: '8 months',
    tags: ['impulse', 'munchies'],
    stock_left: null,
    variants: [
      { id: 'v-oreo-120', label: '120 g', price: 32, mrp: 35 },
      { id: 'v-oreo-288', label: '288 g', price: 76, mrp: 85 },
    ],
  },
  {
    id: 'prod-handwash',
    category_id: 'home-care',
    sub_category: 'Personal Care',
    name: 'Dettol Original Germ Protection Handwash',
    brand: 'Dettol',
    emoji: '🧴',
    badge_text: '18% OFF',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '12k',
    description: 'Trusted pine-fresh liquid handwash offering 99.9% germ protection.',
    highlights: ['Dermatologically tested', 'pH balanced', 'Value refill pouch'],
    shelf_life: '24 months',
    tags: ['deal'],
    stock_left: null,
    variants: [
      { id: 'v-det-200', label: '200 ml Pump', price: 89, mrp: 109 },
      { id: 'v-det-750', label: '750 ml Refill', price: 175, mrp: 215 },
    ],
  },
  {
    id: 'prod-tissue',
    category_id: 'home-care',
    sub_category: 'Cleaning Supplies',
    name: 'Origami 2-Ply Soft Kitchen Towels',
    brand: 'Origami',
    emoji: '🧻',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.6,
    rating_count: '6.1k',
    description: 'Ultra-absorbent 2-ply kitchen tissue rolls made from 100% virgin soft pulp.',
    highlights: ['Highly absorbent', 'Food-safe paper', 'Pack of 2 rolls'],
    shelf_life: 'Unlimited',
    tags: ['impulse'],
    stock_left: null,
    variants: [{ id: 'v-tis-2', label: '2 Rolls', price: 115, mrp: 140 }],
  },
  {
    id: 'prod-peanut-butter',
    category_id: 'breakfast-cereals',
    sub_category: 'Peanut Butter',
    name: 'Pintola All Natural Crunchy Peanut Butter',
    brand: 'Pintola',
    emoji: '🥜',
    badge_text: '30% PROTEIN',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.9,
    rating_count: '15k+',
    description: '100% roasted peanuts with zero added sugar or palm oil.',
    highlights: ['30g protein per 100g', 'No palm oil', 'High protein'],
    shelf_life: '9 months',
    tags: ['bestseller', 'breakfast', 'deal'],
    stock_left: 12,
    variants: [
      { id: 'v-pb-350', label: '350 g', price: 149, mrp: 175 },
      { id: 'v-pb-1kg', label: '1 kg', price: 349, mrp: 425 },
    ],
  },
  {
    id: 'prod-rolled-oats',
    category_id: 'breakfast-cereals',
    sub_category: 'Oats & Muesli',
    name: 'Quaker 100% Wholegrain Rolled Oats',
    brand: 'Quaker',
    emoji: '🥣',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '9.8k',
    description: 'Heart-healthy 100% natural wholegrain rolled oats for porridge and smoothies.',
    highlights: ['High soluble fibre', 'Ready in 3 minutes', 'Zero sodium'],
    shelf_life: '12 months',
    tags: ['breakfast'],
    stock_left: null,
    variants: [
      { id: 'v-oats-400', label: '400 g', price: 89, mrp: 99 },
      { id: 'v-oats-1kg', label: '1 kg', price: 185, mrp: 225 },
    ],
  },
  {
    id: 'prod-wild-honey',
    category_id: 'breakfast-cereals',
    sub_category: 'Honey & Syrups',
    name: 'Dabur Pure Sunderban Wild Honey',
    brand: 'Dabur',
    emoji: '🍯',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.8,
    rating_count: '7.4k',
    description: 'NMR-tested pure natural honey harvested responsibly.',
    highlights: ['NMR tested purity', 'Zero sugar adulteration', 'Rich in antioxidants'],
    shelf_life: '18 months',
    tags: ['breakfast', 'deal'],
    stock_left: null,
    variants: [
      { id: 'v-hon-250', label: '250 g', price: 118, mrp: 135 },
      { id: 'v-hon-500', label: '500 g', price: 215, mrp: 255 },
    ],
  },
  {
    id: 'prod-ors-electrolyte',
    category_id: 'pharma-wellness',
    sub_category: 'Hydration & ORS',
    name: 'Electral WHO Formula Instant ORS Sachet',
    brand: 'Electral',
    emoji: '💧',
    badge_text: 'ESSENTIAL',
    delivery_mins: 8,
    is_veg: true,
    rating: 4.9,
    rating_count: '13.6k',
    description: 'WHO-recommended oral rehydration salts for rapid recovery.',
    highlights: ['Restores electrolytes fast', 'Pack of 3 sachets', 'Doctor trusted'],
    shelf_life: '24 months',
    tags: ['bestseller', 'impulse'],
    stock_left: null,
    variants: [{ id: 'v-ors-3pk', label: '3 Sachets', price: 66, mrp: 72 }],
  },
  {
    id: 'prod-vitc-fizz',
    category_id: 'pharma-wellness',
    sub_category: 'Vitamins',
    name: 'Fast&Up Charge Vitamin C + Zinc Fizz',
    brand: 'Fast&Up',
    emoji: '🍊',
    badge_text: '17% OFF',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '4.3k',
    description: 'Natural Amla extract 1000mg Vitamin C & Zinc effervescent tablets.',
    highlights: ['Daily immunity booster', '20 fizz tablets', 'Gentle on stomach'],
    shelf_life: '18 months',
    tags: ['deal'],
    stock_left: null,
    variants: [{ id: 'v-vitc-20', label: '20 Tabs', price: 249, mrp: 299 }],
  },
  {
    id: 'prod-bandages',
    category_id: 'pharma-wellness',
    sub_category: 'First Aid',
    name: 'Hansaplast Washproof First-Aid Strips',
    brand: 'Hansaplast',
    emoji: '🩹',
    badge_text: null,
    delivery_mins: 9,
    is_veg: true,
    rating: 4.8,
    rating_count: '5.1k',
    description: 'Breathable water-resistant adhesive bandages for quick healing.',
    highlights: ['20 assorted strips', 'Strong skin-friendly grip', 'Non-stick wound pad'],
    shelf_life: '36 months',
    tags: ['impulse'],
    stock_left: null,
    variants: [{ id: 'v-band-20', label: '20 Strips', price: 55, mrp: 65 }],
  },
  {
    id: 'prod-baby-wipes',
    category_id: 'baby-pet',
    sub_category: 'Baby Essentials',
    name: 'Pampers Aloe & Water Gentle Baby Wipes',
    brand: 'Pampers',
    emoji: '🧴',
    badge_text: null,
    delivery_mins: 10,
    is_veg: true,
    rating: 4.9,
    rating_count: '8.7k',
    description: '0% alcohol soft baby wipes enriched with soothing aloe vera lotion.',
    highlights: ['72 extra-thick wipes', 'Moisture-lock lid', 'pH balanced'],
    shelf_life: '24 months',
    tags: ['bestseller', 'deal'],
    stock_left: null,
    variants: [{ id: 'v-wipe-72', label: '72 Wipes', price: 159, mrp: 199 }],
  },
  {
    id: 'prod-pet-treats',
    category_id: 'baby-pet',
    sub_category: 'Pet Treats',
    name: 'Pedigree Meat Jerky Smoky Beef Dog Treats',
    brand: 'Pedigree',
    emoji: '🦴',
    badge_text: null,
    delivery_mins: 10,
    is_veg: false,
    rating: 4.8,
    rating_count: '3.9k',
    description: 'Chewy smoky meat jerky sticks made with real meat protein and omega-3.',
    highlights: ['High protein snack', 'Low fat recipe', 'Resealable pouch'],
    shelf_life: '12 months',
    tags: ['impulse'],
    stock_left: null,
    variants: [{ id: 'v-pet-80', label: '80 g', price: 135, mrp: 150 }],
  },
  {
    id: 'prod-usbc-cable',
    category_id: 'electronics-stationery',
    sub_category: 'Cables & Power',
    name: 'boAt Rugged Braided USB-C Fast Cable',
    brand: 'boAt',
    emoji: '🔌',
    badge_text: '60W FAST',
    delivery_mins: 10,
    is_veg: true,
    rating: 4.7,
    rating_count: '6.8k',
    description: '1.5m tangle-free nylon braided Type-C cable supporting 60W PD fast charging.',
    highlights: ['10,000+ bend lifespan', '1.5 m extra length', 'Supports PD fast charge'],
    shelf_life: '24 months warranty',
    tags: ['deal', 'bestseller'],
    stock_left: 4,
    variants: [{ id: 'v-usbc-15', label: '1.5 m', price: 199, mrp: 499 }],
  },
  {
    id: 'prod-aa-batteries',
    category_id: 'electronics-stationery',
    sub_category: 'Batteries',
    name: 'Duracell Ultra Alkaline AA Batteries',
    brand: 'Duracell',
    emoji: '🔋',
    badge_text: null,
    delivery_mins: 9,
    is_veg: true,
    rating: 4.9,
    rating_count: '9.3k',
    description: 'Long-lasting alkaline AA cells for remotes, controllers, and clocks.',
    highlights: ['Up to 100% extra life', 'Duralock power preserve', 'Pack of 4 cells'],
    shelf_life: '5 years',
    tags: ['impulse'],
    stock_left: null,
    variants: [{ id: 'v-bat-4pk', label: '4 Cells', price: 155, mrp: 180 }],
  },
];

const SEED_STOREFRONT_CONFIG: Record<string, unknown> = {
  pricing: {
    freeDeliveryThreshold: 199,
    passFreeDeliveryThreshold: 99,
    baseDeliveryFee: 25,
    handlingFee: 4,
    carryBagFee: 5,
    passPlanPrice: 49,
  },
  delivery_slots: [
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
    {
      id: 'slot-morning',
      label: 'Tomorrow, 7:00 AM – 8:00 AM',
      subtitle: 'Fresh morning doorstep drop',
    },
  ],
  payment_options: [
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
  daily_rewards: [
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
    {
      id: 'rew-cash-40',
      title: '₹40 Super Drop Cash',
      subtitle: 'Jackpot daily reward unlocked!',
      type: 'cash',
      amount: 40,
    },
  ],
  free_gift_tiers: [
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
  trending_searches: [
    'Milk',
    'Eggs',
    'Peanut Butter',
    'Maggi',
    'Cold Coffee',
    'ORS',
    'USB-C Cable',
    'Greek Yogurt',
  ],
  launch_hubs: [
    'Indiranagar, Bengaluru',
    'Bandra, Mumbai',
    'Koramangala, Bengaluru',
    'Cyber City, Gurugram',
    'Jubilee Hills, Hyderabad',
  ],
  support_issues: [
    'Where is my order?',
    'Missing or damaged item',
    'Wrong item delivered',
    'Payment or refund status',
    'Quality issue with fresh produce',
  ],
  faq_items: [
    {
      q: 'How fast does QuickDrop deliver?',
      a: 'Express orders are packed at your nearest neighbourhood dark store and delivered in ~10 minutes.',
    },
    {
      q: 'How do refunds work on cancelled orders?',
      a: 'Prepaid or Wallet cancellations are credited instantly to QuickDrop Cash for 1-tap reuse.',
    },
    {
      q: 'What does QuickDrop Pass include?',
      a: 'Free delivery on all orders ₹99+ (instead of ₹199+) plus priority dark-store packing.',
    },
  ],
  delivery_instruction_chips: [
    'Leave at door',
    'Don’t ring the bell',
    'Call on arrival',
    'Hand to security',
  ],
  tip_amounts: [10, 20, 30, 50],
  rider_quick_messages: [
    'Please call at the gate',
    'Leave bag with security',
    'Don’t ring the doorbell',
    'Where are you right now?',
  ],
};

export async function seedQuickDropDatabase(db: DbExecutor): Promise<boolean> {
  const existing = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM categories',
  );
  const firstSeed = Number(existing.rows[0]?.count ?? '0') === 0;

  await db.withTransaction(async client => {
    // 1. Users
    await client.query(
      `INSERT INTO users (id, full_name, phone, email, wallet_balance, loyalty_coins, is_pass_member, preferred_hub, auth_provider)
       VALUES
         ('usr-rohan', 'Rohan Verma', '9876543210', 'rohan@gmail.com', 150, 45, TRUE, 'Indiranagar, Bengaluru', 'mobile'),
         ('usr-ananya', 'Ananya Sharma', '9820112233', 'ananya@quickdrop.in', 420, 120, TRUE, 'Bandra, Mumbai', 'google'),
         ('usr-kabir', 'Kabir Kulkarni', '9911002244', 'kabir@gmail.com', 85, 20, FALSE, 'Koramangala, Bengaluru', 'email')
       ON CONFLICT (id) DO NOTHING`,
    );

    // 2. All 12 Categories (idempotent upsert missing categories)
    for (const c of SEED_CATEGORIES) {
      await client.query(
        `INSERT INTO categories (id, name, short_name, emoji, tint_bg, tagline, sub_categories, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
         ON CONFLICT (id) DO NOTHING`,
        [
          c.id,
          c.name,
          c.short_name,
          c.emoji,
          c.tint_bg,
          c.tagline,
          JSON.stringify(c.sub_categories),
          c.sort_order,
        ],
      );
    }

    // 3. All 39 Products & Variants (idempotent add missing items without overwriting edits)
    for (const p of SEED_PRODUCTS) {
      await client.query(
        `INSERT INTO products (
           id, category_id, sub_category, name, brand, emoji, badge_text,
           delivery_mins, is_veg, rating, rating_count, description, highlights,
           shelf_life, tags, stock_left
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14,$15::jsonb,$16)
         ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.category_id,
          p.sub_category,
          p.name,
          p.brand,
          p.emoji,
          p.badge_text,
          p.delivery_mins,
          p.is_veg,
          p.rating,
          p.rating_count,
          p.description,
          JSON.stringify(p.highlights),
          p.shelf_life,
          JSON.stringify(p.tags),
          p.stock_left,
        ],
      );

      for (let i = 0; i < p.variants.length; i += 1) {
        const v = p.variants[i];
        await client.query(
          `INSERT INTO product_variants (id, product_id, label, price, mrp, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING`,
          [v.id, p.id, v.label, v.price, v.mrp, i],
        );
      }
    }

    // 4. CMS Banners
    await client.query(
      `INSERT INTO cms_banners (id, eyebrow, title, subtitle, cta_text, category_id, accent_bg, emoji, sort_order)
       VALUES
         ('ban-fresh', 'FARM TO DOOR · 10 MINS', 'Fresh Harvest Sale', 'Up to 35% OFF exotic fruits & greens', 'Shop Fresh', 'fruits-veg', '#1C1917', '🥬', 1),
         ('ban-munchies', 'LATE NIGHT CRAVINGS', 'Movie Night Cravings', 'Crisps, cold drinks & momos in 10m', 'Order Now', 'munchies', '#312E81', '🍿', 2),
         ('ban-morning', 'MORNING RUSH', 'Fresh Milk, Bread & Eggs Delivered by 7:10 AM', 'Up to 25% OFF on daily dairy essentials', 'Shop Dairy', 'dairy-bread', '#14532D', '🥐', 3),
         ('ban-wellness', '10-MIN CARE KIT', 'Hydration ORS, Vitamins & Protein Breakfast', 'Use PROTEIN15 for 15% OFF above ₹399', 'Shop Wellness', 'pharma-wellness', '#0C4A6E', '🩺', 4)
       ON CONFLICT (id) DO NOTHING`,
    );

    // 5. Coupons
    await client.query(
      `INSERT INTO coupons (code, title, description, min_order, discount_type, discount_value, max_discount)
       VALUES
         ('QUICK50', 'Flat ₹50 OFF on orders above ₹299', 'Valid on groceries, snacks & beverages', 299, 'flat', 50, NULL),
         ('FIRSTDROP', '20% OFF up to ₹80 on first order', 'Welcome offer for QuickDrop shoppers', 149, 'percent', 20, 80),
         ('WEEKEND20', 'Flat ₹30 OFF on orders above ₹199', 'Instant weekend savings on every cart', 199, 'flat', 30, NULL),
         ('PROTEIN15', '15% OFF up to ₹90 on ₹399+ carts', 'Save big on protein, oats, dairy & wellness runs', 399, 'percent', 15, 90)
       ON CONFLICT (code) DO NOTHING`,
    );

    // 6. Dark Stores
    await client.query(
      `INSERT INTO dark_stores (id, name, city, pincode, eta_mins, is_open, surge_fee, surge_reason)
       VALUES
         ('hub-indiranagar', 'Indiranagar Dark Store', 'Bengaluru', '560038', 10, TRUE, 0, NULL),
         ('hub-koramangala', 'Koramangala Dark Store', 'Bengaluru', '560034', 11, TRUE, 0, NULL),
         ('hub-bandra', 'Bandra West Hub', 'Mumbai', '400050', 9, TRUE, 0, NULL),
         ('hub-cyberhub', 'Cyber Hub Dark Store', 'Gurugram', '122002', 12, TRUE, 15, 'High evening demand')
       ON CONFLICT (id) DO NOTHING`,
    );

    // 7. Consumer Addresses for usr-rohan
    await client.query(
      `INSERT INTO user_addresses (id, user_id, label, flat_details, landmark, area, eta_mins, is_default)
       VALUES
         ('addr-home', 'usr-rohan', 'Home', 'Flat 402, Palm Grove Residency, 12th Main', 'Near 100 Feet Road Metro', 'Indiranagar, Bengaluru', 10, TRUE),
         ('addr-work', 'usr-rohan', 'Work', 'Floor 6, Horizon Tech Park, 80 Feet Road', 'Opposite Sony World Signal', 'Koramangala, Bengaluru', 12, FALSE)
       ON CONFLICT (id) DO NOTHING`,
    );

    // 8. Wallet Transactions
    await client.query(
      `INSERT INTO wallet_transactions (id, user_id, title, subtitle, amount, tx_type)
       VALUES
         ('wtx-1', 'usr-rohan', 'QuickDrop Welcome Cashback', 'Promo reward credited', 150, 'credit'),
         ('wtx-2', 'usr-rohan', 'Order #QD-84310 Paid via Wallet', 'Instant checkout debit', 369, 'debit')
       ON CONFLICT (id) DO NOTHING`,
    );

    // 9. Shopping Lists
    const lists = [
      {
        id: 'list-morning',
        title: 'Daily Morning Essentials',
        emoji: '☀️',
        subtitle: 'Milk, eggs, multigrain bread & bananas',
        items: [
          { productId: 'prod-amul-milk', variantId: 'v-amul-1l', quantity: 1 },
          { productId: 'prod-farm-eggs', variantId: 'v-eggs-6', quantity: 1 },
          { productId: 'prod-sourdough', variantId: 'v-bread-400', quantity: 1 },
          { productId: 'prod-banana', variantId: 'v-banana-500', quantity: 1 },
        ],
      },
      {
        id: 'list-protein',
        title: 'Gym & High Protein',
        emoji: '💪',
        subtitle: 'Paneer, eggs, cold coffee & avocado',
        items: [
          { productId: 'prod-paneer', variantId: 'v-paneer-200', quantity: 1 },
          { productId: 'prod-farm-eggs', variantId: 'v-eggs-12', quantity: 1 },
          { productId: 'prod-avocado', variantId: 'v-avo-1', quantity: 1 },
          { productId: 'prod-cold-coffee', variantId: 'v-coffee-200', quantity: 1 },
        ],
      },
      {
        id: 'list-weekend',
        title: 'Weekend House Party',
        emoji: '🎉',
        subtitle: 'Chips, momos, cold drinks & ice cream',
        items: [
          { productId: 'prod-doritos', variantId: 'v-dor-150', quantity: 1 },
          { productId: 'prod-momos', variantId: 'v-momo-24', quantity: 1 },
          { productId: 'prod-coke-zero', variantId: 'v-coke-6pk', quantity: 1 },
          { productId: 'prod-ice-cream', variantId: 'v-nic-500', quantity: 1 },
        ],
      },
      {
        id: 'list-wellness',
        title: 'Immunity & Recovery Basket',
        emoji: '🩺',
        subtitle: 'ORS hydration, Vitamin C, wild honey & green tea',
        items: [
          { productId: 'prod-ors-electrolyte', variantId: 'v-ors-3pk', quantity: 1 },
          { productId: 'prod-vitc-fizz', variantId: 'v-vitc-20', quantity: 1 },
          { productId: 'prod-wild-honey', variantId: 'v-hon-250', quantity: 1 },
          { productId: 'prod-green-tea', variantId: 'v-gt-25', quantity: 1 },
        ],
      },
    ];
    for (const l of lists) {
      await client.query(
        `INSERT INTO user_shopping_lists (id, user_id, title, emoji, subtitle, items)
         VALUES ($1,'usr-rohan',$2,$3,$4,$5::jsonb)
         ON CONFLICT (id) DO NOTHING`,
        [l.id, l.title, l.emoji, l.subtitle, JSON.stringify(l.items)],
      );
    }

    // 10. Daily Morning Subscription
    await client.query(
      `INSERT INTO user_subscriptions (id, user_id, product_id, variant_id, frequency, slot_label, paused, next_delivery)
       VALUES ('sub-milk', 'usr-rohan', 'prod-amul-milk', 'v-amul-1l', 'Daily', '7:00 AM Morning Drop', FALSE, 'Tomorrow, 7:00 AM')
       ON CONFLICT (id) DO NOTHING`,
    );

    // 11. Combos
    const combos = [
      {
        id: 'combo-breakfast',
        title: 'Morning Toast & Chai Kit',
        subtitle: 'Multigrain Bread + Amul Butter + Milk (500 ml)',
        emoji: '🥪',
        label: 'SAVE ₹17',
        tint: '#FFF7ED',
        sort: 1,
        items: [
          { productId: 'prod-sourdough', variantId: 'v-bread-400' },
          { productId: 'prod-amul-butter', variantId: 'v-butter-100' },
          { productId: 'prod-amul-milk', variantId: 'v-amul-500' },
        ],
      },
      {
        id: 'combo-movie',
        title: 'Movie Night Munch Box',
        subtitle: 'Lay’s Magic Masala + Act II Popcorn + Coke Zero',
        emoji: '🍿',
        label: 'PARTY PICK',
        tint: '#FEFCE8',
        sort: 2,
        items: [
          { productId: 'prod-lays-magic', variantId: 'v-lays-48' },
          { productId: 'prod-popcorn', variantId: 'v-pop-99' },
          { productId: 'prod-coke-zero', variantId: 'v-coke-300' },
        ],
      },
      {
        id: 'combo-midnight',
        title: 'Midnight Maggi & Cold Brew',
        subtitle: 'Maggi 4-Pack + Sleepy Owl Cold Coffee',
        emoji: '🍜',
        label: '10 MIN DROP',
        tint: '#EFF6FF',
        sort: 3,
        items: [
          { productId: 'prod-maggi', variantId: 'v-maggi-280' },
          { productId: 'prod-cold-coffee', variantId: 'v-coffee-200' },
        ],
      },
      {
        id: 'combo-protein',
        title: 'Power Protein Breakfast',
        subtitle: 'Pintola Peanut Butter + Quaker Oats + Amul Milk 1L',
        emoji: '🥜',
        label: 'SAVE ₹35',
        tint: '#FEF3C7',
        sort: 4,
        items: [
          { productId: 'prod-peanut-butter', variantId: 'v-pb-350' },
          { productId: 'prod-rolled-oats', variantId: 'v-oats-400' },
          { productId: 'prod-amul-milk', variantId: 'v-amul-1l' },
        ],
      },
      {
        id: 'combo-wellness',
        title: 'Recovery & Hydration Kit',
        subtitle: 'Electral ORS + Vitamin C Fizz + Tulsi Green Tea',
        emoji: '🩺',
        label: 'CARE KIT',
        tint: '#F0F9FF',
        sort: 5,
        items: [
          { productId: 'prod-ors-electrolyte', variantId: 'v-ors-3pk' },
          { productId: 'prod-vitc-fizz', variantId: 'v-vitc-20' },
          { productId: 'prod-green-tea', variantId: 'v-gt-25' },
        ],
      },
    ];
    for (const cb of combos) {
      await client.query(
        `INSERT INTO cms_combos (id, title, subtitle, emoji, combo_savings_label, tint_bg, items, sort_order, is_active)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,TRUE)
         ON CONFLICT (id) DO NOTHING`,
        [cb.id, cb.title, cb.subtitle, cb.emoji, cb.label, cb.tint, JSON.stringify(cb.items), cb.sort],
      );
    }

    // 12. Storefront Config Key/Value Store
    for (const [key, val] of Object.entries(SEED_STOREFRONT_CONFIG)) {
      await client.query(
        `INSERT INTO app_storefront_config (key, value)
         VALUES ($1, $2::jsonb)
         ON CONFLICT (key) DO NOTHING`,
        [key, JSON.stringify(val)],
      );
    }

    // 13. Initial Sample Orders only on fresh DB
    if (firstSeed) {
      await client.query(
        `INSERT INTO orders (
           id, order_number, user_id, customer_name, customer_phone, hub_name, address_summary,
           item_total, handling_fee, delivery_fee, discount, tip, grand_total, savings,
           payment_method, coupon_code, stage, rider_name, rider_distance_km, rider_checkpoint, otp, eta_mins
         ) VALUES
           (
             'ord-2001', 'QD-90412', 'usr-rohan', 'Rohan Verma', '9876543210',
             'Indiranagar Dark Store', 'Home · Flat 402, Palm Grove Residency, Indiranagar',
             344, 4, 0, 50, 20, 318, 92, 'upi', 'QUICK50', 'out_for_delivery',
             'Vikram K.', 0.4, 'Turning onto 100 Feet Road · Almost there', '4821', 4
           ),
           (
             'ord-2002', 'QD-90399', 'usr-ananya', 'Ananya Sharma', '9820112233',
             'Bandra Dark Store', 'Home · 14th Road, Pali Hill, Bandra West',
             149, 4, 0, 0, 0, 153, 26, 'wallet', NULL, 'packing',
             'Arjun S.', 1.5, 'Items packed & sealed at Dark Store', '7319', 8
           ),
           (
             'ord-1002', 'QD-84921', 'usr-rohan', 'Rohan Verma', '9876543210',
             'Indiranagar Dark Store', 'Home · Flat 402, Palm Grove Residency, Indiranagar',
             248, 4, 0, 0, 0, 252, 40, 'upi', NULL, 'delivered',
             'Vikram K.', 0.0, 'Handed over at your doorstep', '1920', 0
           )
         ON CONFLICT (id) DO NOTHING`,
      );

      await client.query(
        `INSERT INTO order_items (order_id, product_id, variant_id, name, brand, variant_label, price, mrp, quantity)
         VALUES
           ('ord-2001', 'prod-momos', 'v-momo-24', 'Prasuma Original Veg Momos', 'Prasuma', '24 pcs', 195, 240, 1),
           ('ord-2001', 'prod-peanut-butter', 'v-pb-350', 'Pintola All Natural Crunchy Peanut Butter', 'Pintola', '350 g', 149, 175, 1),
           ('ord-2002', 'prod-peanut-butter', 'v-pb-350', 'Pintola All Natural Crunchy Peanut Butter', 'Pintola', '350 g', 149, 175, 1),
           ('ord-1002', 'prod-amul-milk', 'v-amul-1l', 'Amul Taaza Toned Fresh Milk', 'Amul', '1 L', 54, 58, 2),
           ('ord-1002', 'prod-paneer', 'v-paneer-200', 'Malai Fresh Paneer Block', 'Milky Mist', '200 g', 89, 99, 1)`,
      );

      await client.query(
        `INSERT INTO order_messages (id, order_id, sender, text)
         VALUES
           ('msg-1', 'ord-2001', 'rider', 'Picked up your sealed cold-chain bag from Indiranagar Dark Store!'),
           ('msg-2', 'ord-2001', 'user', 'Please call once at the security gate.')
         ON CONFLICT (id) DO NOTHING`,
      );

      await client.query(
        `INSERT INTO support_tickets (id, order_number, customer_name, issue_type, message, status)
         VALUES
           ('QD-SUP-4012', 'QD-84921', 'Rohan Verma', 'Cold-chain Feedback', 'Everything arrived super chilled!', 'Resolved'),
           ('QD-SUP-5018', 'QD-90399', 'Ananya Sharma', 'Delivery Note Update', 'Please drop outside apartment door 5B without ringing bell.', 'Open')
         ON CONFLICT (id) DO NOTHING`,
      );
    }
  });

  await seedCollectionsAndLeads(db);
  return firstSeed;
}

async function seedCollectionsAndLeads(db: DbExecutor): Promise<void> {
  const leadCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM sales_leads',
  );
  if (Number(leadCountRes.rows[0]?.count ?? '0') === 0) {
    await db.query(
      `INSERT INTO sales_leads (id, name, phone, email, company, lead_source, stage, estimated_value, assigned_to, notes, next_follow_up)
       VALUES
         ('lead-101', 'Meera Krishnan', '9845011223', 'meera@freshoffices.in', 'FreshOffices Indiranagar (120 seats)', 'Corporate Bulk', 'Proposal', 48000, 'Arjun S.', 'Monthly fruit, milk & coffee pantry subscription proposal sent.', '2026-12-01'),
         ('lead-102', 'Siddharth Rao', '9886044556', 'sid@brewcraftcafe.in', 'BrewCraft Specialty Cafe', 'Partner Hub', 'Qualified', 32500, 'Priya N.', 'Requires 7 AM daily cold-chain milk, cream & cold-brew crates.', '2026-12-02'),
         ('lead-103', 'Neha Kapoor', '9811477889', 'neha.k@palmgrove.org', 'Palm Grove RWA (240 Flats)', 'Referral', 'Contacted', 75000, 'Arjun S.', 'Weekend society bulk veggies + QuickDrop Pass group rollout.', '2026-11-30'),
         ('lead-104', 'Vikramaditya Joshi', '9900233445', 'vikram@startuphub.co', 'LaunchPad Coworking HSR', 'Website', 'New', 22000, 'Sales Ops', 'Inbound inquiry for instant snack vending & beverage restocks.', '2026-12-03'),
         ('lead-105', 'Kiran Deshmukh', '9820788990', 'kiran@cloudkitchen9.in', 'CloudKitchen 9', 'Corporate Bulk', 'Won', 64000, 'Priya N.', 'Signed 6-month paneer, dairy & spice staples supply agreement.', NULL)
       ON CONFLICT (id) DO NOTHING`,
    );
  }

  await db.query(
    `INSERT INTO cms_collections (id, title, subtitle, emoji, badge, category_id, tint_bg, sort_order, is_active)
     VALUES
       ('col-breakfast', 'Breakfast Express', 'Fresh milk, bread, eggs & cereal in 9m', '🥐', 'MORNING', 'dairy-bread', '#FFF7ED', 1, TRUE),
       ('col-party', 'Match Night Box', 'Crisps, sodas, dips & cold coffee', '🍿', 'HOT', 'munchies', '#FEFCE8', 2, TRUE),
       ('col-organic', 'Farm Hydroponics', 'Pesticide-free greens & berries', '🥗', 'ORGANIC', 'fruits-veg', '#ECFDF5', 3, TRUE),
       ('col-chilled', 'Zero-Sugar Drinks', 'Sparkling water, iced tea & cold brews', '🧊', 'CHILLED', 'cold-drinks', '#EFF6FF', 4, TRUE),
       ('col-protein', 'Protein & Oats Hub', 'Peanut butter, oats & Greek yogurt', '🥜', 'HIGH PROTEIN', 'breakfast-cereals', '#FEF3C7', 5, TRUE),
       ('col-tech', 'Tech & First Aid', 'Fast cables, batteries & ORS', '🔌', '10 MINS', 'electronics-stationery', '#EEF2FF', 6, TRUE)
     ON CONFLICT (id) DO NOTHING`,
  );
}

if (require.main === module) {
  (async () => {
    const pool = createPgPool();
    const db = createDbExecutor(pool);
    try {
      await runMigrations(db);
      const inserted = await seedQuickDropDatabase(db);
      console.log(
        inserted
          ? '✓ Seeded PostgreSQL with complete CMS catalog, storefront config, & CRM data.'
          : '✓ Synchronized complete CMS catalog & storefront config into PostgreSQL.',
      );
    } finally {
      await pool.end();
    }
  })().catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

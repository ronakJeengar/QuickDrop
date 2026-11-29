import { DbExecutor } from './pool';
import { createPgPool, createDbExecutor, runMigrations } from './pool';

export async function seedQuickDropDatabase(db: DbExecutor): Promise<boolean> {
  const existing = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM categories',
  );
  const categoriesEmpty = Number(existing.rows[0]?.count ?? '0') === 0;
  if (!categoriesEmpty) {
    await seedCollectionsAndLeads(db);
    return false;
  }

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

    // 2. Categories
    const categories = [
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
        id: 'breakfast-cereals',
        name: 'Cereals & Spreads',
        short_name: 'Spreads',
        emoji: '🥜',
        tint_bg: '#FEF3C7',
        tagline: 'Peanut butter, rolled oats, honey & muesli',
        sub_categories: ['Peanut Butter', 'Oats & Muesli', 'Honey & Syrups'],
        sort_order: 6,
      },
    ];

    for (const c of categories) {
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

    // 3. Products & Variants
    const products = [
      {
        id: 'prod-amul-milk',
        category_id: 'dairy-bread',
        sub_category: 'Milk & Curd',
        name: 'Amul Taaza Toned Fresh Milk',
        brand: 'Amul',
        emoji: '🥛',
        badge_text: 'BESTSELLER',
        is_veg: true,
        rating: 4.9,
        rating_count: '24k+',
        description: 'Pasteurised homogenised toned fresh milk kept chilled at 4°C.',
        highlights: ['Zero preservatives', 'Stored at 4°C cold chain'],
        shelf_life: '2 days',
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
        is_veg: false,
        rating: 4.8,
        rating_count: '11k+',
        description: 'Antibiotic-residue-free table eggs.',
        highlights: ['6g protein per egg', 'Cleaned & UV-sanitised'],
        shelf_life: '14 days',
        tags: ['bestseller', 'breakfast'],
        stock_left: 18,
        variants: [
          { id: 'v-eggs-6', label: '6 pcs', price: 52, mrp: 60 },
          { id: 'v-eggs-12', label: '12 pcs', price: 98, mrp: 115 },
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
        is_veg: true,
        rating: 4.7,
        rating_count: '4.2k',
        description: 'Creamy Peruvian Hass avocado, hand-checked for ripeness.',
        highlights: ['Rich in healthy fats', 'Ready-to-eat batch'],
        shelf_life: '4 days',
        tags: ['deal', 'fresh'],
        stock_left: 3,
        variants: [{ id: 'v-avo-1', label: '1 pc (180g)', price: 125, mrp: 165 }],
      },
      {
        id: 'prod-paneer',
        category_id: 'dairy-bread',
        sub_category: 'Milk & Curd',
        name: 'Malai Fresh Paneer Block',
        brand: 'Milky Mist',
        emoji: '🧀',
        badge_text: 'FRESH TODAY',
        is_veg: true,
        rating: 4.8,
        rating_count: '9.4k',
        description: 'Soft, succulent malai paneer crafted daily.',
        highlights: ['200g pack', 'Vacuum sealed'],
        shelf_life: '6 days',
        tags: ['bestseller', 'fresh'],
        stock_left: 14,
        variants: [{ id: 'v-paneer-200', label: '200 g', price: 89, mrp: 99 }],
      },
      {
        id: 'prod-peanut-butter',
        category_id: 'breakfast-cereals',
        sub_category: 'Peanut Butter',
        name: 'Pintola All Natural Crunchy Peanut Butter',
        brand: 'Pintola',
        emoji: '🥜',
        badge_text: '30% PROTEIN',
        is_veg: true,
        rating: 4.9,
        rating_count: '15k+',
        description: '100% roasted peanuts with zero added sugar or palm oil.',
        highlights: ['No palm oil', 'High protein'],
        shelf_life: '9 months',
        tags: ['bestseller', 'breakfast'],
        stock_left: 12,
        variants: [
          { id: 'v-pb-350', label: '350 g', price: 149, mrp: 175 },
          { id: 'v-pb-1kg', label: '1 kg', price: 349, mrp: 425 },
        ],
      },
      {
        id: 'prod-momos',
        category_id: 'instant-food',
        sub_category: 'Frozen Snacks',
        name: 'Prasuma Original Veg Momos',
        brand: 'Prasuma',
        emoji: '🥟',
        badge_text: 'PARTY HIT',
        is_veg: true,
        rating: 4.8,
        rating_count: '6.8k',
        description: 'Juicy frozen vegetable momos with spicy red chilli dip.',
        highlights: ['Ready in 5 mins', 'Includes spicy dip'],
        shelf_life: '6 months',
        tags: ['deal', 'munchies'],
        stock_left: 20,
        variants: [{ id: 'v-momo-24', label: '24 pcs', price: 195, mrp: 240 }],
      },
    ];

    for (const p of products) {
      await client.query(
        `INSERT INTO products (
           id, category_id, sub_category, name, brand, emoji, badge_text,
           is_veg, rating, rating_count, description, highlights, shelf_life, tags, stock_left
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14::jsonb,$15)
         ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.category_id,
          p.sub_category,
          p.name,
          p.brand,
          p.emoji,
          p.badge_text,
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
         ('ban-munchies', 'LATE NIGHT CRAVINGS', 'Movie Night Cravings', 'Crisps, cold drinks & momos in 10m', 'Order Now', 'munchies', '#312E81', '🍿', 2)
       ON CONFLICT (id) DO NOTHING`,
    );

    // 5. Coupons
    await client.query(
      `INSERT INTO coupons (code, title, description, min_order, discount_type, discount_value, max_discount)
       VALUES
         ('QUICK50', 'Flat ₹50 OFF', 'On orders above ₹299', 299, 'flat', 50, NULL),
         ('FIRSTDROP', '20% OFF up to ₹80', 'Valid on carts ₹149+', 149, 'percent', 20, 80),
         ('PROTEIN15', '15% OFF up to ₹90', 'High protein baskets ₹399+', 399, 'percent', 15, 90)
       ON CONFLICT (code) DO NOTHING`,
    );

    // 6. CRM Sample Orders & Items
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

    await client.query(
      `INSERT INTO dark_stores (id, name, city, pincode, eta_mins, is_open, surge_fee, surge_reason)
       VALUES
         ('hub-indiranagar', 'Indiranagar Dark Store', 'Bengaluru', '560038', 10, TRUE, 0, NULL),
         ('hub-koramangala', 'Koramangala Dark Store', 'Bengaluru', '560034', 11, TRUE, 0, NULL),
         ('hub-bandra', 'Bandra West Hub', 'Mumbai', '400050', 9, TRUE, 0, NULL),
         ('hub-cyberhub', 'Cyber Hub Dark Store', 'Gurugram', '122002', 12, TRUE, 15, 'High evening demand')
       ON CONFLICT (id) DO NOTHING`,
    );
  });

  await seedCollectionsAndLeads(db);
  return true;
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

  const colCountRes = await db.query<{ count: string }>(
    'SELECT COUNT(*)::text AS count FROM cms_collections',
  );
  if (Number(colCountRes.rows[0]?.count ?? '0') === 0) {
    await db.query(
      `INSERT INTO cms_collections (id, title, subtitle, emoji, badge, category_id, tint_bg, sort_order, is_active)
       VALUES
         ('col-breakfast', 'Breakfast Express', 'Fresh milk, bread, eggs & cereal in 9m', '🥐', 'MORNING', 'dairy-bread', '#FFF7ED', 1, TRUE),
         ('col-party', 'Match Night Box', 'Crisps, sodas, dips & cold coffee', '🍿', 'HOT', 'munchies', '#FEFCE8', 2, TRUE),
         ('col-organic', 'Farm Hydroponics', 'Pesticide-free greens & berries', '🥗', 'ORGANIC', 'fruits-veg', '#ECFDF5', 3, TRUE),
         ('col-chilled', 'Zero-Sugar Drinks', 'Sparkling water, iced tea & cold brews', '🧊', 'CHILLED', 'cold-drinks', '#EFF6FF', 4, TRUE)
       ON CONFLICT (id) DO NOTHING`,
    );
  }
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
          ? '✓ Seeded PostgreSQL with initial CMS catalog & CRM orders.'
          : 'ℹ PostgreSQL already seeded — skipped.',
      );
    } finally {
      await pool.end();
    }
  })().catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

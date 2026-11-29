-- QuickDrop CMS & Order CRM PostgreSQL Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  wallet_balance INTEGER NOT NULL DEFAULT 150,
  loyalty_coins INTEGER NOT NULL DEFAULT 45,
  is_pass_member BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_hub TEXT,
  auth_provider TEXT NOT NULL DEFAULT 'mobile',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🛒',
  tint_bg TEXT NOT NULL DEFAULT '#FFF7ED',
  tagline TEXT NOT NULL DEFAULT '',
  sub_categories JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  sub_category TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📦',
  badge_text TEXT,
  delivery_mins INTEGER NOT NULL DEFAULT 10,
  is_veg BOOLEAN NOT NULL DEFAULT TRUE,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.7,
  rating_count TEXT NOT NULL DEFAULT '1k+',
  description TEXT NOT NULL DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  shelf_life TEXT NOT NULL DEFAULT '3 days',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  stock_left INTEGER,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  price INTEGER NOT NULL,
  mrp INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cms_banners (
  id TEXT PRIMARY KEY,
  eyebrow TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  cta_text TEXT NOT NULL,
  category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  accent_bg TEXT NOT NULL DEFAULT '#1C1917',
  emoji TEXT NOT NULL DEFAULT '⚡',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('flat', 'percent')),
  discount_value INTEGER NOT NULL,
  max_discount INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL DEFAULT 'Guest Shopper',
  customer_phone TEXT NOT NULL DEFAULT '',
  hub_name TEXT NOT NULL,
  address_summary TEXT NOT NULL,
  item_total INTEGER NOT NULL,
  handling_fee INTEGER NOT NULL DEFAULT 4,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0,
  tip INTEGER NOT NULL DEFAULT 0,
  grand_total INTEGER NOT NULL,
  savings INTEGER NOT NULL DEFAULT 0,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('upi', 'wallet', 'card', 'cod')),
  coupon_code TEXT,
  stage TEXT NOT NULL CHECK (
    stage IN ('confirmed', 'packing', 'assigned', 'out_for_delivery', 'delivered', 'cancelled')
  ),
  rider_name TEXT NOT NULL DEFAULT 'Vikram K.',
  rider_phone TEXT NOT NULL DEFAULT '+91 98112 34560',
  rider_rating TEXT NOT NULL DEFAULT '4.9',
  rider_vehicle TEXT DEFAULT 'EV Scooter · KA-03-EV-4829',
  rider_distance_km NUMERIC(4,2) DEFAULT 1.8,
  rider_checkpoint TEXT DEFAULT 'Dark Store Dispatch Bay',
  otp TEXT NOT NULL,
  eta_mins INTEGER NOT NULL DEFAULT 10,
  delivery_note TEXT,
  delivery_slot TEXT DEFAULT '⚡ Instant (10 mins)',
  cancel_reason TEXT,
  rating_given INTEGER,
  is_gift_order BOOLEAN NOT NULL DEFAULT FALSE,
  gift_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  variant_label TEXT NOT NULL,
  price INTEGER NOT NULL,
  mrp INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS order_messages (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'rider', 'crm_agent')),
  text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL,
  customer_name TEXT NOT NULL DEFAULT 'Rohan Verma',
  issue_type TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Resolved')),
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category_pub ON products (category_id, is_published);
CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_stage_created ON orders (stage, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON support_tickets (status, created_at DESC);

-- Additive image URL columns for CDN/admin uploads
ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE cms_banners ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Persistent consumer addresses & wallet ledger
CREATE TABLE IF NOT EXISTS user_addresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL CHECK (label IN ('Home', 'Work', 'Other')),
  flat_details TEXT NOT NULL,
  landmark TEXT,
  area TEXT NOT NULL,
  eta_mins INTEGER NOT NULL DEFAULT 10,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  amount INTEGER NOT NULL,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('credit', 'debit')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_addresses_user ON user_addresses (user_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_user ON wallet_transactions (user_id, created_at DESC);

-- Dark Store Hubs & Operational Surge Rules
CREATE TABLE IF NOT EXISTS dark_stores (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  pincode TEXT NOT NULL DEFAULT '560038',
  eta_mins INTEGER NOT NULL DEFAULT 10,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  surge_fee INTEGER NOT NULL DEFAULT 0,
  surge_reason TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Persistent consumer cart items & saved QuickLists
CREATE TABLE IF NOT EXISTS user_cart_items (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id, variant_id)
);

CREATE TABLE IF NOT EXISTS user_shopping_lists (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📝',
  subtitle TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cart_user ON user_cart_items (user_id);
CREATE INDEX IF NOT EXISTS idx_lists_user ON user_shopping_lists (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  frequency TEXT NOT NULL CHECK (frequency IN ('Daily', 'Alternate Days', 'Weekends')),
  slot_label TEXT NOT NULL DEFAULT '7:00 AM Morning Drop',
  paused BOOLEAN NOT NULL DEFAULT FALSE,
  next_delivery TEXT NOT NULL DEFAULT 'Tomorrow, 7:00 AM',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subs_user ON user_subscriptions (user_id, created_at DESC);

-- CRM Sales & B2B/B2C Leads Pipeline
CREATE TABLE IF NOT EXISTS sales_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  lead_source TEXT NOT NULL DEFAULT 'App Inquiry',
  stage TEXT NOT NULL DEFAULT 'New' CHECK (
    stage IN ('New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost')
  ),
  estimated_value INTEGER NOT NULL DEFAULT 0,
  assigned_to TEXT NOT NULL DEFAULT 'Sales Ops',
  notes TEXT NOT NULL DEFAULT '',
  next_follow_up TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CMS Specialty Store Collections
CREATE TABLE IF NOT EXISTS cms_collections (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  emoji TEXT NOT NULL DEFAULT '🏬',
  badge TEXT NOT NULL DEFAULT 'CURATED',
  category_id TEXT NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  tint_bg TEXT NOT NULL DEFAULT '#FFF7ED',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_stage ON sales_leads (stage, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_collections_sort ON cms_collections (sort_order ASC);

-- CMS Smart Combo Bundles
CREATE TABLE IF NOT EXISTS cms_combos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  emoji TEXT NOT NULL DEFAULT '🥪',
  combo_savings_label TEXT NOT NULL DEFAULT 'SAVE',
  tint_bg TEXT NOT NULL DEFAULT '#FFF7ED',
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Storefront Configuration Key/Value Store
CREATE TABLE IF NOT EXISTS app_storefront_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_combos_sort ON cms_combos (sort_order ASC);

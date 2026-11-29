import { QueryResultRow } from 'pg';
import { DbExecutor } from '../db/pool';
import { HttpError } from '../middleware/errorHandler';
import { quickDropEvents } from '../services/eventBus';
import {
  BannerRecord,
  CategoryRecord,
  ComboBundleRecord,
  CouponRecord,
  DarkStoreRecord,
  ProductRecord,
  ProductVariantDto,
  StoreCollectionRecord,
  StorefrontConfigRecord,
} from '../types/domain';

interface CategoryRow extends QueryResultRow {
  id: string;
  name: string;
  short_name: string;
  emoji: string;
  image_url: string | null;
  tint_bg: string;
  tagline: string;
  sub_categories: string[];
  sort_order: number;
  is_active: boolean;
}

interface ProductRow extends QueryResultRow {
  id: string;
  category_id: string;
  sub_category: string;
  name: string;
  brand: string;
  emoji: string;
  image_url: string | null;
  badge_text: string | null;
  delivery_mins: number;
  is_veg: boolean;
  rating: string | number;
  rating_count: string;
  description: string;
  highlights: string[];
  shelf_life: string;
  tags: string[];
  stock_left: number | null;
  is_published: boolean;
  updated_at: Date | string;
}

interface VariantRow extends QueryResultRow {
  id: string;
  product_id: string;
  label: string;
  price: number;
  mrp: number;
}

interface BannerRow extends QueryResultRow {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_text: string;
  category_id: string;
  accent_bg: string;
  emoji: string;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
}

interface CouponRow extends QueryResultRow {
  code: string;
  title: string;
  description: string;
  min_order: number;
  discount_type: 'flat' | 'percent';
  discount_value: number;
  max_discount: number | null;
  is_active: boolean;
}

function mapCategory(row: CategoryRow): CategoryRecord {
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    emoji: row.emoji,
    imageUrl: row.image_url ?? null,
    tintBg: row.tint_bg,
    tagline: row.tagline,
    subCategories: Array.isArray(row.sub_categories) ? row.sub_categories : [],
    sortOrder: row.sort_order,
    isActive: row.is_active,
  };
}

function mapProduct(
  row: ProductRow,
  variants: ProductVariantDto[],
): ProductRecord {
  return {
    id: row.id,
    categoryId: row.category_id,
    subCategory: row.sub_category,
    name: row.name,
    brand: row.brand,
    emoji: row.emoji,
    imageUrl: row.image_url ?? null,
    badgeText: row.badge_text,
    deliveryMins: row.delivery_mins,
    isVeg: row.is_veg,
    rating: Number(row.rating),
    ratingCount: row.rating_count,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    shelfLife: row.shelf_life,
    tags: Array.isArray(row.tags) ? row.tags : [],
    stockLeft: row.stock_left,
    isPublished: row.is_published,
    variants,
    updatedAt:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

export class CmsRepository {
  constructor(private readonly db: DbExecutor) {}

  async listCategories(onlyActive = false): Promise<CategoryRecord[]> {
    const sql = onlyActive
      ? 'SELECT * FROM categories WHERE is_active = TRUE ORDER BY sort_order ASC, name ASC'
      : 'SELECT * FROM categories ORDER BY sort_order ASC, name ASC';
    const res = await this.db.query<CategoryRow>(sql);
    return res.rows.map(mapCategory);
  }

  async upsertCategory(input: CategoryRecord): Promise<CategoryRecord> {
    const res = await this.db.query<CategoryRow>(
      `INSERT INTO categories (id, name, short_name, emoji, image_url, tint_bg, tagline, sub_categories, sort_order, is_active, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, NOW())
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         short_name = EXCLUDED.short_name,
         emoji = EXCLUDED.emoji,
         image_url = EXCLUDED.image_url,
         tint_bg = EXCLUDED.tint_bg,
         tagline = EXCLUDED.tagline,
         sub_categories = EXCLUDED.sub_categories,
         sort_order = EXCLUDED.sort_order,
         is_active = EXCLUDED.is_active,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.name,
        input.shortName,
        input.emoji,
        input.imageUrl ?? null,
        input.tintBg,
        input.tagline,
        JSON.stringify(input.subCategories),
        input.sortOrder,
        input.isActive,
      ],
    );
    const saved = mapCategory(res.rows[0]);
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'category',
      id: saved.id,
      timestamp: new Date().toISOString(),
    });
    return saved;
  }

  async listProducts(filters?: {
    onlyPublished?: boolean;
    categoryId?: string;
    query?: string;
  }): Promise<ProductRecord[]> {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (filters?.onlyPublished) {
      clauses.push('is_published = TRUE');
    }
    if (filters?.categoryId) {
      params.push(filters.categoryId);
      clauses.push(`category_id = $${params.length}`);
    }
    if (filters?.query?.trim()) {
      params.push(`%${filters.query.trim()}%`);
      const idx = params.length;
      clauses.push(
        `(name ILIKE $${idx} OR brand ILIKE $${idx} OR sub_category ILIKE $${idx})`,
      );
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const [prodRes, varRes] = await Promise.all([
      this.db.query<ProductRow>(
        `SELECT * FROM products ${where} ORDER BY updated_at DESC, name ASC`,
        params,
      ),
      this.db.query<VariantRow>(
        'SELECT * FROM product_variants ORDER BY sort_order ASC, price ASC',
      ),
    ]);

    const variantsByProd = new Map<string, ProductVariantDto[]>();
    for (const v of varRes.rows) {
      const list = variantsByProd.get(v.product_id) ?? [];
      list.push({
        id: v.id,
        label: v.label,
        price: v.price,
        mrp: v.mrp,
      });
      variantsByProd.set(v.product_id, list);
    }

    return prodRes.rows.map(row =>
      mapProduct(row, variantsByProd.get(row.id) ?? []),
    );
  }

  async saveProduct(input: {
    id: string;
    categoryId: string;
    subCategory: string;
    name: string;
    brand: string;
    emoji?: string;
    imageUrl?: string | null;
    badgeText?: string | null;
    deliveryMins?: number;
    isVeg?: boolean;
    description?: string;
    highlights?: string[];
    shelfLife?: string;
    tags?: string[];
    stockLeft?: number | null;
    isPublished?: boolean;
    variants: ProductVariantDto[];
  }): Promise<ProductRecord> {
    return this.db.withTransaction(async client => {
      const prodRes = await client.query<ProductRow>(
        `INSERT INTO products (
           id, category_id, sub_category, name, brand, emoji, image_url, badge_text,
           delivery_mins, is_veg, description, highlights, shelf_life, tags,
           stock_left, is_published, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14::jsonb,$15,$16,NOW())
         ON CONFLICT (id) DO UPDATE SET
           category_id = EXCLUDED.category_id,
           sub_category = EXCLUDED.sub_category,
           name = EXCLUDED.name,
           brand = EXCLUDED.brand,
           emoji = EXCLUDED.emoji,
           image_url = EXCLUDED.image_url,
           badge_text = EXCLUDED.badge_text,
           delivery_mins = EXCLUDED.delivery_mins,
           is_veg = EXCLUDED.is_veg,
           description = EXCLUDED.description,
           highlights = EXCLUDED.highlights,
           shelf_life = EXCLUDED.shelf_life,
           tags = EXCLUDED.tags,
           stock_left = EXCLUDED.stock_left,
           is_published = EXCLUDED.is_published,
           updated_at = NOW()
         RETURNING *`,
        [
          input.id,
          input.categoryId,
          input.subCategory,
          input.name,
          input.brand,
          input.emoji ?? '📦',
          input.imageUrl ?? null,
          input.badgeText ?? null,
          input.deliveryMins ?? 10,
          input.isVeg ?? true,
          input.description ?? '',
          JSON.stringify(input.highlights ?? []),
          input.shelfLife ?? '3 days',
          JSON.stringify(input.tags ?? []),
          input.stockLeft ?? null,
          input.isPublished ?? true,
        ],
      );

      await client.query(
        'DELETE FROM product_variants WHERE product_id = $1',
        [input.id],
      );

      const savedVariants: ProductVariantDto[] = [];
      for (let i = 0; i < input.variants.length; i += 1) {
        const v = input.variants[i];
        await client.query(
          `INSERT INTO product_variants (id, product_id, label, price, mrp, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [v.id, input.id, v.label, v.price, v.mrp, i],
        );
        savedVariants.push(v);
      }

      const product = mapProduct(prodRes.rows[0], savedVariants);
      quickDropEvents.emitAdmin({
        type: 'catalog_updated',
        entity: 'product',
        id: product.id,
        timestamp: new Date().toISOString(),
      });
      return product;
    });
  }

  async updateProductStockOrPublish(
    productId: string,
    patch: { stockLeft?: number | null; isPublished?: boolean },
  ): Promise<ProductRecord> {
    const sets: string[] = [];
    const params: unknown[] = [];

    if (patch.stockLeft !== undefined) {
      params.push(patch.stockLeft);
      sets.push(`stock_left = $${params.length}`);
    }
    if (patch.isPublished !== undefined) {
      params.push(patch.isPublished);
      sets.push(`is_published = $${params.length}`);
    }
    if (sets.length === 0) {
      throw new HttpError(400, 'No fields provided to update');
    }

    params.push(productId);
    const res = await this.db.query<ProductRow>(
      `UPDATE products SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING *`,
      params,
    );
    if (res.rows.length === 0) {
      throw new HttpError(404, `Product ${productId} not found`, 'NOT_FOUND');
    }

    const varRes = await this.db.query<VariantRow>(
      'SELECT * FROM product_variants WHERE product_id = $1 ORDER BY sort_order ASC',
      [productId],
    );
    const updated = mapProduct(
      res.rows[0],
      varRes.rows.map(v => ({
        id: v.id,
        label: v.label,
        price: v.price,
        mrp: v.mrp,
      })),
    );
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'product',
      id: updated.id,
      timestamp: new Date().toISOString(),
    });
    return updated;
  }

  async deleteProduct(productId: string): Promise<void> {
    const res = await this.db.query(
      'DELETE FROM products WHERE id = $1',
      [productId],
    );
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(404, `Product ${productId} not found`, 'NOT_FOUND');
    }
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'product',
      id: productId,
      timestamp: new Date().toISOString(),
    });
  }

  async listBanners(onlyActive = false): Promise<BannerRecord[]> {
    const sql = onlyActive
      ? 'SELECT * FROM cms_banners WHERE is_active = TRUE ORDER BY sort_order ASC'
      : 'SELECT * FROM cms_banners ORDER BY sort_order ASC';
    const res = await this.db.query<BannerRow>(sql);
    return res.rows.map(row => ({
      id: row.id,
      eyebrow: row.eyebrow,
      title: row.title,
      subtitle: row.subtitle,
      ctaText: row.cta_text,
      categoryId: row.category_id,
      accentBg: row.accent_bg,
      emoji: row.emoji,
      imageUrl: row.image_url ?? null,
      isActive: row.is_active,
      sortOrder: row.sort_order,
    }));
  }

  async saveBanner(input: BannerRecord): Promise<BannerRecord> {
    const res = await this.db.query<BannerRow>(
      `INSERT INTO cms_banners (id, eyebrow, title, subtitle, cta_text, category_id, accent_bg, emoji, image_url, is_active, sort_order, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
       ON CONFLICT (id) DO UPDATE SET
         eyebrow = EXCLUDED.eyebrow,
         title = EXCLUDED.title,
         subtitle = EXCLUDED.subtitle,
         cta_text = EXCLUDED.cta_text,
         category_id = EXCLUDED.category_id,
         accent_bg = EXCLUDED.accent_bg,
         emoji = EXCLUDED.emoji,
         image_url = EXCLUDED.image_url,
         is_active = EXCLUDED.is_active,
         sort_order = EXCLUDED.sort_order,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.eyebrow,
        input.title,
        input.subtitle,
        input.ctaText,
        input.categoryId,
        input.accentBg,
        input.emoji,
        input.imageUrl ?? null,
        input.isActive,
        input.sortOrder,
      ],
    );
    const row = res.rows[0];
    const banner: BannerRecord = {
      id: row.id,
      eyebrow: row.eyebrow,
      title: row.title,
      subtitle: row.subtitle,
      ctaText: row.cta_text,
      categoryId: row.category_id,
      accentBg: row.accent_bg,
      emoji: row.emoji,
      imageUrl: row.image_url ?? null,
      isActive: row.is_active,
      sortOrder: row.sort_order,
    };
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'banner',
      id: banner.id,
      timestamp: new Date().toISOString(),
    });
    return banner;
  }

  async deleteBanner(bannerId: string): Promise<void> {
    const res = await this.db.query('DELETE FROM cms_banners WHERE id = $1', [
      bannerId,
    ]);
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(404, `Banner ${bannerId} not found`, 'NOT_FOUND');
    }
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'banner',
      id: bannerId,
      timestamp: new Date().toISOString(),
    });
  }

  async listCoupons(onlyActive = false): Promise<CouponRecord[]> {
    const sql = onlyActive
      ? 'SELECT * FROM coupons WHERE is_active = TRUE ORDER BY min_order ASC'
      : 'SELECT * FROM coupons ORDER BY min_order ASC';
    const res = await this.db.query<CouponRow>(sql);
    return res.rows.map(r => ({
      code: r.code,
      title: r.title,
      description: r.description,
      minOrder: r.min_order,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      maxDiscount: r.max_discount,
      isActive: r.is_active,
    }));
  }

  async saveCoupon(input: CouponRecord): Promise<CouponRecord> {
    const normalized = input.code.trim().toUpperCase();
    const res = await this.db.query<CouponRow>(
      `INSERT INTO coupons (code, title, description, min_order, discount_type, discount_value, max_discount, is_active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (code) DO UPDATE SET
         title = EXCLUDED.title,
         description = EXCLUDED.description,
         min_order = EXCLUDED.min_order,
         discount_type = EXCLUDED.discount_type,
         discount_value = EXCLUDED.discount_value,
         max_discount = EXCLUDED.max_discount,
         is_active = EXCLUDED.is_active,
         updated_at = NOW()
       RETURNING *`,
      [
        normalized,
        input.title,
        input.description,
        input.minOrder,
        input.discountType,
        input.discountValue,
        input.maxDiscount ?? null,
        input.isActive,
      ],
    );
    const r = res.rows[0];
    return {
      code: r.code,
      title: r.title,
      description: r.description,
      minOrder: r.min_order,
      discountType: r.discount_type,
      discountValue: r.discount_value,
      maxDiscount: r.max_discount,
      isActive: r.is_active,
    };
  }

  async deleteCoupon(code: string): Promise<void> {
    const normalized = code.trim().toUpperCase();
    const res = await this.db.query('DELETE FROM coupons WHERE code = $1', [
      normalized,
    ]);
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(404, `Coupon ${normalized} not found`, 'NOT_FOUND');
    }
  }

  async listDarkStores(): Promise<DarkStoreRecord[]> {
    const res = await this.db.query<{
      id: string;
      name: string;
      city: string;
      pincode: string;
      eta_mins: number;
      is_open: boolean;
      surge_fee: number;
      surge_reason: string | null;
    }>('SELECT * FROM dark_stores ORDER BY name ASC');
    return res.rows.map(r => ({
      id: r.id,
      name: r.name,
      city: r.city,
      pincode: r.pincode,
      etaMins: r.eta_mins,
      isOpen: r.is_open,
      surgeFee: r.surge_fee,
      surgeReason: r.surge_reason,
    }));
  }

  async upsertDarkStore(input: DarkStoreRecord): Promise<DarkStoreRecord> {
    const res = await this.db.query<{
      id: string;
      name: string;
      city: string;
      pincode: string;
      eta_mins: number;
      is_open: boolean;
      surge_fee: number;
      surge_reason: string | null;
    }>(
      `INSERT INTO dark_stores (id, name, city, pincode, eta_mins, is_open, surge_fee, surge_reason, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         city = EXCLUDED.city,
         pincode = EXCLUDED.pincode,
         eta_mins = EXCLUDED.eta_mins,
         is_open = EXCLUDED.is_open,
         surge_fee = EXCLUDED.surge_fee,
         surge_reason = EXCLUDED.surge_reason,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.name,
        input.city,
        input.pincode,
        input.etaMins,
        input.isOpen,
        input.surgeFee,
        input.surgeReason ?? null,
      ],
    );
    const r = res.rows[0];
    const store: DarkStoreRecord = {
      id: r.id,
      name: r.name,
      city: r.city,
      pincode: r.pincode,
      etaMins: r.eta_mins,
      isOpen: r.is_open,
      surgeFee: r.surge_fee,
      surgeReason: r.surge_reason,
    };
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'category',
      id: store.id,
      timestamp: new Date().toISOString(),
    });
    return store;
  }

  async listCollections(onlyActive = false): Promise<StoreCollectionRecord[]> {
    const sql = onlyActive
      ? 'SELECT * FROM cms_collections WHERE is_active = TRUE ORDER BY sort_order ASC, title ASC'
      : 'SELECT * FROM cms_collections ORDER BY sort_order ASC, title ASC';
    const res = await this.db.query<{
      id: string;
      title: string;
      subtitle: string;
      emoji: string;
      badge: string;
      category_id: string;
      tint_bg: string;
      sort_order: number;
      is_active: boolean;
    }>(sql);
    return res.rows.map(r => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      emoji: r.emoji,
      badge: r.badge,
      categoryId: r.category_id,
      tintBg: r.tint_bg,
      sortOrder: r.sort_order,
      isActive: r.is_active,
    }));
  }

  async saveCollection(
    input: StoreCollectionRecord,
  ): Promise<StoreCollectionRecord> {
    const res = await this.db.query<{
      id: string;
      title: string;
      subtitle: string;
      emoji: string;
      badge: string;
      category_id: string;
      tint_bg: string;
      sort_order: number;
      is_active: boolean;
    }>(
      `INSERT INTO cms_collections (id, title, subtitle, emoji, badge, category_id, tint_bg, sort_order, is_active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         subtitle = EXCLUDED.subtitle,
         emoji = EXCLUDED.emoji,
         badge = EXCLUDED.badge,
         category_id = EXCLUDED.category_id,
         tint_bg = EXCLUDED.tint_bg,
         sort_order = EXCLUDED.sort_order,
         is_active = EXCLUDED.is_active,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.title,
        input.subtitle,
        input.emoji,
        input.badge,
        input.categoryId,
        input.tintBg,
        input.sortOrder,
        input.isActive,
      ],
    );
    const r = res.rows[0];
    const saved: StoreCollectionRecord = {
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      emoji: r.emoji,
      badge: r.badge,
      categoryId: r.category_id,
      tintBg: r.tint_bg,
      sortOrder: r.sort_order,
      isActive: r.is_active,
    };
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'banner',
      id: saved.id,
      timestamp: new Date().toISOString(),
    });
    return saved;
  }

  async deleteCollection(collectionId: string): Promise<void> {
    const res = await this.db.query(
      'DELETE FROM cms_collections WHERE id = $1',
      [collectionId],
    );
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(
        404,
        `Collection ${collectionId} not found`,
        'NOT_FOUND',
      );
    }
    quickDropEvents.emitAdmin({
      type: 'catalog_updated',
      entity: 'banner',
      id: collectionId,
      timestamp: new Date().toISOString(),
    });
  }

  async listCombos(onlyActive = false): Promise<ComboBundleRecord[]> {
    const sql = onlyActive
      ? 'SELECT * FROM cms_combos WHERE is_active = TRUE ORDER BY sort_order ASC, title ASC'
      : 'SELECT * FROM cms_combos ORDER BY sort_order ASC, title ASC';
    const res = await this.db.query<{
      id: string;
      title: string;
      subtitle: string;
      emoji: string;
      combo_savings_label: string;
      tint_bg: string;
      items: { productId: string; variantId: string }[];
      sort_order: number;
      is_active: boolean;
    }>(sql);
    return res.rows.map(r => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      emoji: r.emoji,
      comboSavingsLabel: r.combo_savings_label,
      tintBg: r.tint_bg,
      items: Array.isArray(r.items) ? r.items : [],
      sortOrder: r.sort_order,
      isActive: r.is_active,
    }));
  }

  async saveCombo(input: ComboBundleRecord): Promise<ComboBundleRecord> {
    const res = await this.db.query<{
      id: string;
      title: string;
      subtitle: string;
      emoji: string;
      combo_savings_label: string;
      tint_bg: string;
      items: { productId: string; variantId: string }[];
      sort_order: number;
      is_active: boolean;
    }>(
      `INSERT INTO cms_combos (id, title, subtitle, emoji, combo_savings_label, tint_bg, items, sort_order, is_active, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,NOW())
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         subtitle = EXCLUDED.subtitle,
         emoji = EXCLUDED.emoji,
         combo_savings_label = EXCLUDED.combo_savings_label,
         tint_bg = EXCLUDED.tint_bg,
         items = EXCLUDED.items,
         sort_order = EXCLUDED.sort_order,
         is_active = EXCLUDED.is_active,
         updated_at = NOW()
       RETURNING *`,
      [
        input.id,
        input.title,
        input.subtitle,
        input.emoji,
        input.comboSavingsLabel,
        input.tintBg,
        JSON.stringify(input.items),
        input.sortOrder,
        input.isActive,
      ],
    );
    const r = res.rows[0];
    return {
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      emoji: r.emoji,
      comboSavingsLabel: r.combo_savings_label,
      tintBg: r.tint_bg,
      items: Array.isArray(r.items) ? r.items : [],
      sortOrder: r.sort_order,
      isActive: r.is_active,
    };
  }

  async deleteCombo(comboId: string): Promise<void> {
    const res = await this.db.query(
      'DELETE FROM cms_combos WHERE id = $1',
      [comboId],
    );
    if ((res.rowCount ?? 0) === 0) {
      throw new HttpError(404, `Combo ${comboId} not found`, 'NOT_FOUND');
    }
  }

  async getStorefrontConfig(): Promise<StorefrontConfigRecord> {
    const res = await this.db.query<{ key: string; value: unknown }>(
      'SELECT key, value FROM app_storefront_config',
    );
    const map = new Map<string, unknown>();
    for (const row of res.rows) {
      map.set(row.key, row.value);
    }
    const pricing = (map.get('pricing') as StorefrontConfigRecord['pricing'] | undefined) ?? {
      freeDeliveryThreshold: 199,
      passFreeDeliveryThreshold: 99,
      baseDeliveryFee: 25,
      handlingFee: 4,
      carryBagFee: 5,
      passPlanPrice: 49,
    };
    return {
      pricing,
      deliverySlots:
        (map.get('delivery_slots') as StorefrontConfigRecord['deliverySlots']) ?? [],
      paymentOptions:
        (map.get('payment_options') as StorefrontConfigRecord['paymentOptions']) ?? [],
      dailyRewards:
        (map.get('daily_rewards') as StorefrontConfigRecord['dailyRewards']) ?? [],
      freeGiftTiers:
        (map.get('free_gift_tiers') as StorefrontConfigRecord['freeGiftTiers']) ?? [],
      trendingSearches:
        (map.get('trending_searches') as string[]) ?? [],
      launchHubs:
        (map.get('launch_hubs') as string[]) ?? [],
      supportIssues:
        (map.get('support_issues') as string[]) ?? [],
      faqItems:
        (map.get('faq_items') as StorefrontConfigRecord['faqItems']) ?? [],
      deliveryInstructionChips:
        (map.get('delivery_instruction_chips') as string[]) ?? [],
      tipAmounts:
        (map.get('tip_amounts') as number[]) ?? [],
      riderQuickMessages:
        (map.get('rider_quick_messages') as string[]) ?? [],
    };
  }
}

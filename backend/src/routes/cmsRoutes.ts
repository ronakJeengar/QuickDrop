import { Router } from 'express';
import { z } from 'zod';
import { asyncRoute, paramStr } from '../middleware/errorHandler';
import { CmsRepository } from '../repositories/CmsRepository';

const VariantSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  price: z.number().int().nonnegative(),
  mrp: z.number().int().nonnegative(),
});

const ProductSchema = z.object({
  id: z.string().min(1),
  categoryId: z.string().min(1),
  subCategory: z.string().min(1),
  name: z.string().min(2),
  brand: z.string().min(1),
  emoji: z.string().default('📦'),
  imageUrl: z.string().trim().nullable().optional(),
  badgeText: z.string().nullable().optional(),
  deliveryMins: z.number().int().positive().default(10),
  isVeg: z.boolean().default(true),
  description: z.string().default(''),
  highlights: z.array(z.string()).default([]),
  shelfLife: z.string().default('3 days'),
  tags: z.array(z.string()).default([]),
  stockLeft: z.number().int().nonnegative().nullable().optional(),
  isPublished: z.boolean().default(true),
  variants: z.array(VariantSchema).min(1),
});

const ProductPatchSchema = z.object({
  stockLeft: z.number().int().nonnegative().nullable().optional(),
  isPublished: z.boolean().optional(),
});

const CategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  shortName: z.string().min(2),
  emoji: z.string().default('🛒'),
  imageUrl: z.string().trim().nullable().optional(),
  tintBg: z.string().default('#FFF7ED'),
  tagline: z.string().default(''),
  subCategories: z.array(z.string()).default([]),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

const BannerSchema = z.object({
  id: z.string().min(1),
  eyebrow: z.string().min(2),
  title: z.string().min(2),
  subtitle: z.string().default(''),
  ctaText: z.string().default('Explore'),
  categoryId: z.string().min(1),
  accentBg: z.string().default('#1C1917'),
  emoji: z.string().default('⚡'),
  imageUrl: z.string().trim().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

const CouponSchema = z.object({
  code: z.string().min(3),
  title: z.string().min(2),
  description: z.string().default(''),
  minOrder: z.number().int().nonnegative().default(0),
  discountType: z.enum(['flat', 'percent']),
  discountValue: z.number().int().positive(),
  maxDiscount: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
});

const DarkStoreSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  city: z.string().min(2).default('Bengaluru'),
  pincode: z.string().min(4).default('560038'),
  etaMins: z.number().int().min(3).max(90).default(10),
  isOpen: z.boolean().default(true),
  surgeFee: z.number().int().min(0).max(200).default(0),
  surgeReason: z.string().nullable().optional(),
});

const CollectionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  subtitle: z.string().default(''),
  emoji: z.string().default('🏬'),
  badge: z.string().default('CURATED'),
  categoryId: z.string().min(1),
  tintBg: z.string().default('#FFF7ED'),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

const ComboSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2),
  subtitle: z.string().default(''),
  emoji: z.string().default('🥪'),
  comboSavingsLabel: z.string().default('SAVE'),
  tintBg: z.string().default('#FFF7ED'),
  items: z
    .array(z.object({ productId: z.string().min(1), variantId: z.string().min(1) }))
    .min(1),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export function createCmsRouter(cmsRepo: CmsRepository): Router {
  const router = Router();

  // Categories
  router.get(
    '/categories',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listCategories(false);
      res.json({ data });
    }),
  );

  router.post(
    '/categories',
    asyncRoute(async (req, res) => {
      const parsed = CategorySchema.parse(req.body);
      const data = await cmsRepo.upsertCategory({
        ...parsed,
        imageUrl: parsed.imageUrl || null,
      });
      res.status(201).json({ data });
    }),
  );

  // Products
  router.get(
    '/products',
    asyncRoute(async (req, res) => {
      const categoryId =
        typeof req.query.categoryId === 'string'
          ? req.query.categoryId
          : undefined;
      const query =
        typeof req.query.q === 'string' ? req.query.q : undefined;
      const data = await cmsRepo.listProducts({ categoryId, query });
      res.json({ data });
    }),
  );

  router.post(
    '/products',
    asyncRoute(async (req, res) => {
      const parsed = ProductSchema.parse(req.body);
      const data = await cmsRepo.saveProduct({
        ...parsed,
        imageUrl: parsed.imageUrl || null,
      });
      res.status(201).json({ data });
    }),
  );

  router.post(
    '/products/bulk',
    asyncRoute(async (req, res) => {
      const items = z.array(ProductSchema).min(1).max(100).parse(req.body);
      const saved = [];
      for (const item of items) {
        saved.push(
          await cmsRepo.saveProduct({
            ...item,
            imageUrl: item.imageUrl || null,
          }),
        );
      }
      res.status(201).json({ data: saved, count: saved.length });
    }),
  );

  router.patch(
    '/products/:id',
    asyncRoute(async (req, res) => {
      const parsed = ProductPatchSchema.parse(req.body);
      const data = await cmsRepo.updateProductStockOrPublish(
        paramStr(req.params.id),
        parsed,
      );
      res.json({ data });
    }),
  );

  router.delete(
    '/products/:id',
    asyncRoute(async (req, res) => {
      await cmsRepo.deleteProduct(paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  // CMS Banners
  router.get(
    '/banners',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listBanners(false);
      res.json({ data });
    }),
  );

  router.post(
    '/banners',
    asyncRoute(async (req, res) => {
      const parsed = BannerSchema.parse(req.body);
      const data = await cmsRepo.saveBanner({
        ...parsed,
        imageUrl: parsed.imageUrl || null,
      });
      res.status(201).json({ data });
    }),
  );

  router.delete(
    '/banners/:id',
    asyncRoute(async (req, res) => {
      await cmsRepo.deleteBanner(paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  // Coupons
  router.get(
    '/coupons',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listCoupons(false);
      res.json({ data });
    }),
  );

  router.post(
    '/coupons',
    asyncRoute(async (req, res) => {
      const parsed = CouponSchema.parse(req.body);
      const data = await cmsRepo.saveCoupon(parsed);
      res.status(201).json({ data });
    }),
  );

  router.delete(
    '/coupons/:code',
    asyncRoute(async (req, res) => {
      await cmsRepo.deleteCoupon(paramStr(req.params.code));
      res.status(204).send();
    }),
  );

  // Dark Stores & Surge Config
  router.get(
    '/stores',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listDarkStores();
      res.json({ data });
    }),
  );

  router.post(
    '/stores',
    asyncRoute(async (req, res) => {
      const parsed = DarkStoreSchema.parse(req.body);
      const data = await cmsRepo.upsertDarkStore({
        ...parsed,
        surgeReason: parsed.surgeReason ?? null,
      });
      res.status(201).json({ data });
    }),
  );

  // CMS Specialty Store Collections
  router.get(
    '/collections',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listCollections(false);
      res.json({ data });
    }),
  );

  router.post(
    '/collections',
    asyncRoute(async (req, res) => {
      const parsed = CollectionSchema.parse(req.body);
      const data = await cmsRepo.saveCollection(parsed);
      res.status(201).json({ data });
    }),
  );

  router.delete(
    '/collections/:id',
    asyncRoute(async (req, res) => {
      await cmsRepo.deleteCollection(paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  // CMS Combos
  router.get(
    '/combos',
    asyncRoute(async (_req, res) => {
      const data = await cmsRepo.listCombos(false);
      res.json({ data });
    }),
  );

  router.post(
    '/combos',
    asyncRoute(async (req, res) => {
      const parsed = ComboSchema.parse(req.body);
      const data = await cmsRepo.saveCombo(parsed);
      res.status(201).json({ data });
    }),
  );

  router.delete(
    '/combos/:id',
    asyncRoute(async (req, res) => {
      await cmsRepo.deleteCombo(paramStr(req.params.id));
      res.status(204).send();
    }),
  );

  return router;
}

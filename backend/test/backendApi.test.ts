import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app';
import type { DbClient, DbExecutor } from '../src/db/pool';

function createMockDb(
  handler: (sql: string, params?: unknown[]) => { rows: unknown[]; rowCount?: number },
): DbExecutor {
  const client: DbClient = {
    async query(text: string, params?: unknown[]) {
      const res = handler(text, params);
      return {
        rows: res.rows,
        rowCount: res.rowCount ?? res.rows.length,
        command: 'SELECT',
        oid: 0,
        fields: [],
      } as never;
    },
  };

  return {
    ...client,
    async withTransaction<R>(fn: (c: DbClient) => Promise<R>): Promise<R> {
      return fn(client);
    },
  };
}

async function withServer(
  db: DbExecutor,
  run: (baseUrl: string) => Promise<void>,
) {
  const app = createApp(db);
  const server = http.createServer(app);
  await new Promise<void>(resolve => server.listen(0, resolve));
  const addr = server.address();
  assert(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
}

async function getAdminToken(baseUrl: string): Promise<string> {
  const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@quickdrop.in',
      password: 'quickdrop-admin',
    }),
  });
  assert.equal(loginRes.status, 200);
  const body = (await loginRes.json()) as { data: { token: string } };
  return body.data.token;
}

test('GET /api/health confirms PostgreSQL readiness', async () => {
  const db = createMockDb(() => ({ rows: [{ '?column?': 1 }] }));
  await withServer(db, async baseUrl => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string; database: string };
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'postgresql');
  });
});

test('CMS /api/cms/products supports listing, saving, and validation', async () => {
  const queries: string[] = [];
  const db = createMockDb((sql, params) => {
    queries.push(sql);
    if (sql.includes('FROM products')) {
      return {
        rows: [
          {
            id: 'prod-amul-milk',
            category_id: 'dairy-bread',
            sub_category: 'Milk & Curd',
            name: 'Amul Milk',
            brand: 'Amul',
            emoji: '🥛',
            badge_text: 'BESTSELLER',
            delivery_mins: 10,
            is_veg: true,
            rating: '4.9',
            rating_count: '10k+',
            description: 'Fresh milk',
            highlights: [],
            shelf_life: '2 days',
            tags: ['bestseller'],
            stock_left: 25,
            is_published: true,
            updated_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    if (sql.includes('FROM product_variants')) {
      return {
        rows: [
          {
            id: 'v-amul-500',
            product_id: 'prod-amul-milk',
            label: '500 ml',
            price: 27,
            mrp: 29,
          },
        ],
      };
    }
    if (sql.includes('INSERT INTO products')) {
      return {
        rows: [
          {
            id: params?.[0],
            category_id: params?.[1],
            sub_category: params?.[2],
            name: params?.[3],
            brand: params?.[4],
            emoji: params?.[5],
            badge_text: null,
            delivery_mins: 10,
            is_veg: true,
            rating: '4.7',
            rating_count: '1k+',
            description: '',
            highlights: [],
            shelf_life: '3 days',
            tags: [],
            stock_left: 15,
            is_published: true,
            updated_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const unauthRes = await fetch(`${baseUrl}/api/cms/products`);
    assert.equal(unauthRes.status, 401);

    const token = await getAdminToken(baseUrl);
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const listRes = await fetch(`${baseUrl}/api/cms/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listRes.status, 200);
    const listed = (await listRes.json()) as { data: { name: string; variants: unknown[] }[] };
    assert.equal(listed.data.length, 1);
    assert.equal(listed.data[0].name, 'Amul Milk');
    assert.equal(listed.data[0].variants.length, 1);

    // Invalid payload rejected by Zod
    const badRes = await fetch(`${baseUrl}/api/cms/products`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ name: 'Missing fields' }),
    });
    assert.equal(badRes.status, 400);

    // Valid CMS product upsert
    const okRes = await fetch(`${baseUrl}/api/cms/products`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        id: 'prod-oat-milk',
        categoryId: 'dairy-bread',
        subCategory: 'Milk & Curd',
        name: 'Oat Milk Barista',
        brand: 'AltCo',
        variants: [{ id: 'v-oat-1l', label: '1 L', price: 185, mrp: 210 }],
      }),
    });
    assert.equal(okRes.status, 201);
    assert(queries.some(q => q.includes('INSERT INTO products')));
  });
});

test('CRM /api/crm/orders/:id supports cancellation with PostgreSQL stock restoration', async () => {
  const executedSql: string[] = [];
  const db = createMockDb((sql, params) => {
    executedSql.push(sql);
    if (sql.startsWith('SELECT * FROM orders WHERE id = $1')) {
      return {
        rows: [
          {
            id: 'ord-2001',
            order_number: 'QD-90412',
            user_id: 'usr-rohan',
            customer_name: 'Rohan Verma',
            customer_phone: '9876543210',
            hub_name: 'Indiranagar Dark Store',
            address_summary: 'Home',
            item_total: 195,
            handling_fee: 4,
            delivery_fee: 0,
            discount: 0,
            tip: 0,
            grand_total: 199,
            savings: 45,
            payment_method: 'upi',
            coupon_code: null,
            stage: executedSql.some(s => s.includes('UPDATE orders'))
              ? 'cancelled'
              : 'confirmed',
            rider_name: 'Vikram K.',
            rider_phone: '+91 98112 34560',
            rider_rating: '4.9',
            rider_vehicle: 'EV Scooter',
            rider_distance_km: 0,
            rider_checkpoint: 'Order cancelled',
            otp: '4821',
            eta_mins: 0,
            delivery_note: null,
            delivery_slot: 'Instant',
            cancel_reason: (params?.[6] as string) ?? null,
            rating_given: null,
            created_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    if (sql.includes('SELECT product_id, quantity FROM order_items')) {
      return { rows: [{ product_id: 'prod-momos', quantity: 2 }] };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const token = await getAdminToken(baseUrl);
    const res = await fetch(`${baseUrl}/api/crm/orders/ord-2001`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        stage: 'cancelled',
        cancelReason: 'Customer requested cancellation',
      }),
    });
    assert.equal(res.status, 200);
    const body = (await res.json()) as { data: { stage: string } };
    assert.equal(body.data.stage, 'cancelled');
    assert(
      executedSql.some(sql =>
        sql.includes('UPDATE products SET stock_left = stock_left + $1'),
      ),
    );
  });
});

test('GET /admin serves QuickDrop CMS & Order CRM web console', async () => {
  const db = createMockDb(() => ({ rows: [] }));
  await withServer(db, async baseUrl => {
    const res = await fetch(`${baseUrl}/admin/`);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert(html.includes('QuickDrop Command Center'));
    assert(html.includes('order-detail-dialog'));
    assert(html.includes('product-cms-dialog'));
    assert(html.includes('category-cms-dialog'));
    assert(html.includes('banner-cms-dialog'));
    assert(html.includes('coupon-cms-dialog'));
  });
});

test('Storefront /api/v1/auth/otp/verify and /api/v1/orders/:id/rate work end-to-end', async () => {
  const db = createMockDb((sql, params) => {
    if (sql.includes('INSERT INTO users')) {
      return {
        rows: [
          {
            id: params?.[0],
            full_name: params?.[1],
            phone: params?.[2],
            email: params?.[3],
            wallet_balance: 150,
            loyalty_coins: 45,
            is_pass_member: false,
            preferred_hub: 'Indiranagar Dark Store',
          },
        ],
      };
    }
    if (sql.includes('UPDATE orders SET rating_given = $1')) {
      return { rows: [{ id: 'ord-2001' }] };
    }
    if (sql.startsWith('SELECT * FROM orders WHERE id = $1')) {
      return {
        rows: [
          {
            id: 'ord-2001',
            order_number: 'QD-90412',
            user_id: 'usr-rohan',
            customer_name: 'Rohan Verma',
            customer_phone: '9876543210',
            hub_name: 'Indiranagar Dark Store',
            address_summary: 'Home',
            item_total: 195,
            handling_fee: 4,
            delivery_fee: 0,
            discount: 0,
            tip: 0,
            grand_total: 199,
            savings: 45,
            payment_method: 'upi',
            coupon_code: null,
            stage: 'delivered',
            rider_name: 'Vikram K.',
            rider_phone: '+91 98112 34560',
            rider_rating: '4.9',
            rider_vehicle: 'EV Scooter',
            rider_distance_km: 0,
            rider_checkpoint: 'Handed over at doorstep',
            otp: '4821',
            eta_mins: 0,
            delivery_note: null,
            delivery_slot: 'Instant',
            cancel_reason: null,
            rating_given: 5,
            created_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const authRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: '9876543210',
        otp: '1234',
        fullName: 'Rohan Verma',
      }),
    });
    assert.equal(authRes.status, 200);
    const authBody = (await authRes.json()) as {
      data: { verified: boolean; user: { fullName: string } };
    };
    assert.equal(authBody.data.verified, true);
    assert.equal(authBody.data.user.fullName, 'Rohan Verma');

    const rateRes = await fetch(`${baseUrl}/api/v1/orders/ord-2001/rate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: 5 }),
    });
    assert.equal(rateRes.status, 200);
    const rateBody = (await rateRes.json()) as { data: { ratingGiven: number } };
    assert.equal(rateBody.data.ratingGiven, 5);

    const payRes = await fetch(`${baseUrl}/api/v1/payments/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentMethod: 'upi', amount: 299 }),
    });
    assert.equal(payRes.status, 200);
    const payBody = (await payRes.json()) as {
      data: { verified: boolean; signature: string };
    };
    assert.equal(payBody.data.verified, true);
    assert(payBody.data.signature.length === 64);
  });
});

test('CMS Dark Stores and Consumer Cart Sync endpoints work cleanly', async () => {
  const db = createMockDb((sql, params) => {
    if (sql.includes('INSERT INTO dark_stores')) {
      return {
        rows: [
          {
            id: params?.[0],
            name: params?.[1],
            city: params?.[2],
            pincode: params?.[3],
            eta_mins: params?.[4],
            is_open: params?.[5],
            surge_fee: params?.[6],
            surge_reason: params?.[7],
          },
        ],
      };
    }
    if (sql.includes('FROM dark_stores')) {
      return {
        rows: [
          {
            id: 'hub-indiranagar',
            name: 'Indiranagar Dark Store',
            city: 'Bengaluru',
            pincode: '560038',
            eta_mins: 10,
            is_open: true,
            surge_fee: 15,
            surge_reason: 'Rain surge',
          },
        ],
      };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const token = await getAdminToken(baseUrl);
    const saveStoreRes = await fetch(`${baseUrl}/api/cms/stores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        id: 'hub-indiranagar',
        name: 'Indiranagar Dark Store',
        city: 'Bengaluru',
        pincode: '560038',
        etaMins: 10,
        isOpen: true,
        surgeFee: 15,
        surgeReason: 'Rain surge',
      }),
    });
    assert.equal(saveStoreRes.status, 201);

    const listStoresRes = await fetch(`${baseUrl}/api/v1/stores`);
    assert.equal(listStoresRes.status, 200);
    const storesBody = (await listStoresRes.json()) as {
      data: { name: string; surgeFee: number }[];
    };
    assert.equal(storesBody.data[0].surgeFee, 15);

    const cartRes = await fetch(`${baseUrl}/api/v1/account/cart`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'usr-rohan',
        items: [{ productId: 'prod-amul-milk', variantId: 'v-amul-500', quantity: 2 }],
      }),
    });
    assert.equal(cartRes.status, 200);

    const subListRes = await fetch(`${baseUrl}/api/v1/account/subscriptions?userId=usr-rohan`);
    assert.equal(subListRes.status, 200);
  });
});

test('CRM Sales Leads, Sales Analytics & CMS Collections endpoints work end-to-end', async () => {
  const db = createMockDb((sql, params) => {
    if (sql.includes('INSERT INTO sales_leads')) {
      return {
        rows: [
          {
            id: params?.[0],
            name: params?.[1],
            phone: params?.[2],
            email: params?.[3],
            company: params?.[4],
            lead_source: params?.[5],
            stage: params?.[6],
            estimated_value: params?.[7],
            assigned_to: params?.[8],
            notes: params?.[9],
            next_follow_up: params?.[10],
            created_at: '2026-11-29T00:00:00.000Z',
            updated_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    if (sql.includes('FROM sales_leads')) {
      return {
        rows: [
          {
            id: 'lead-101',
            name: 'Meera Krishnan',
            phone: '9845011223',
            email: 'meera@freshoffices.in',
            company: 'FreshOffices',
            lead_source: 'Corporate Bulk',
            stage: 'Proposal',
            estimated_value: 48000,
            assigned_to: 'Arjun S.',
            notes: 'Pantry proposal',
            next_follow_up: '2026-12-01',
            created_at: '2026-11-29T00:00:00.000Z',
            updated_at: '2026-11-29T00:00:00.000Z',
          },
        ],
      };
    }
    if (sql.includes('INSERT INTO cms_collections')) {
      return {
        rows: [
          {
            id: params?.[0],
            title: params?.[1],
            subtitle: params?.[2],
            emoji: params?.[3],
            badge: params?.[4],
            category_id: params?.[5],
            tint_bg: params?.[6],
            sort_order: params?.[7],
            is_active: params?.[8],
          },
        ],
      };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const token = await getAdminToken(baseUrl);
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const saveLead = await fetch(`${baseUrl}/api/crm/leads`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        id: 'lead-201',
        name: 'Rhea Menon',
        company: 'Skyline Park',
        stage: 'Qualified',
        estimatedValue: 35000,
      }),
    });
    assert.equal(saveLead.status, 201);

    const analyticsRes = await fetch(`${baseUrl}/api/crm/analytics`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(analyticsRes.status, 200);

    const saveCol = await fetch(`${baseUrl}/api/cms/collections`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        id: 'col-gourmet',
        title: 'Gourmet Chef',
        categoryId: 'fruits-veg',
      }),
    });
    assert.equal(saveCol.status, 201);

    const htmlRes = await fetch(`${baseUrl}/admin/`);
    const html = await htmlRes.text();
    assert(html.includes('lead-crm-dialog'));
    assert(html.includes('collection-cms-dialog'));
    assert(html.includes('combo-cms-dialog'));
    assert(html.includes('create-crm-order-dialog'));
  });
});

test('Storefront customer JWT enforces account scope isolation', async () => {
  const db = createMockDb((sql, params) => {
    if (sql.includes('INSERT INTO users')) {
      return {
        rows: [
          {
            id: 'usr-99',
            full_name: 'Aarav Rao',
            phone: params?.[2] ?? '9876500011',
            email: 'aarav@quickdrop.in',
            wallet_balance: 200,
            loyalty_coins: 15,
            is_pass_member: false,
            preferred_hub: 'Indiranagar',
          },
        ],
      };
    }
    return { rows: [] };
  });

  await withServer(db, async baseUrl => {
    const authRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876500011', fullName: 'Aarav Rao' }),
    });
    assert.equal(authRes.status, 200);
    const { data } = (await authRes.json()) as { data: { token: string } };

    const crossUserRes = await fetch(
      `${baseUrl}/api/v1/account/addresses?userId=usr-rohan`,
      { headers: { Authorization: `Bearer ${data.token}` } },
    );
    assert.equal(crossUserRes.status, 403);

    const ownRes = await fetch(
      `${baseUrl}/api/v1/account/addresses?userId=usr-99`,
      { headers: { Authorization: `Bearer ${data.token}` } },
    );
    assert.equal(ownRes.status, 200);
  });
});

const STAGE_FLOW = [
  'confirmed',
  'packing',
  'assigned',
  'out_for_delivery',
  'delivered',
];

const LEAD_STAGE_FLOW = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Won',
];

const TOKEN_STORAGE_KEY = 'qd_admin_token';

const state = {
  activeStage: 'all',
  orderSearch: '',
  activeLeadStage: 'all',
  leadSearch: '',
  cmsProductSearch: '',
  orders: [],
  leads: [],
  categories: [],
  products: [],
  banners: [],
  collections: [],
  combos: [],
  coupons: [],
  stores: [],
  adminToken: sessionStorage.getItem(TOKEN_STORAGE_KEY) || '',
  eventSource: null,
};

function showToast(msg, isError = false) {
  const el = document.getElementById('toast-bar');
  el.textContent = msg;
  el.className = isError ? 'toast-bar err' : 'toast-bar';
  el.hidden = false;
  clearTimeout(window.__qdToastTimer);
  window.__qdToastTimer = setTimeout(() => {
    el.hidden = true;
  }, isError ? 3600 : 2400);
}

function updateAuthUi() {
  const authBtn = document.getElementById('admin-auth-btn');
  if (authBtn) {
    authBtn.textContent = state.adminToken ? 'Sign Out' : 'Sign In';
  }
}

function downloadCsv(filename, headers, rows) {
  const esc = val => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
  };
  const lines = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeMediaUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (/^(https?:\/\/|\/uploads\/)/i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

function renderVariantRows(variants = [{ id: '', label: '500 ml', price: 99, mrp: 120 }]) {
  const host = document.getElementById('product-variants-rows');
  if (!host) return;
  host.innerHTML = variants
    .map(
      (v, i) => `
      <div class="variant-row" data-variant-index="${i}">
        <input data-var-label value="${escapeHtml(v.label)}" placeholder="Pack (e.g. 500 ml)" required />
        <input data-var-price type="number" min="1" value="${escapeHtml(v.price)}" placeholder="Price ₹" required />
        <input data-var-mrp type="number" min="1" value="${escapeHtml(v.mrp)}" placeholder="MRP ₹" required />
        <button type="button" class="btn btn-ghost btn-sm" data-remove-variant="${i}" ${variants.length <= 1 ? 'disabled' : ''}>✕</button>
      </div>`,
    )
    .join('');
}

function readVariantRowsFromForm(productId) {
  const rows = [...document.querySelectorAll('#product-variants-rows .variant-row')];
  return rows.map((row, idx) => ({
    id: `v-${productId}-${idx + 1}`,
    label: row.querySelector('[data-var-label]').value.trim() || '1 unit',
    price: Number(row.querySelector('[data-var-price]').value || 0),
    mrp: Number(row.querySelector('[data-var-mrp]').value || 0),
  }));
}

function renderBarMetrics(containerId, items, formatter) {
  const host = document.getElementById(containerId);
  if (!host) return;
  if (!items || items.length === 0) {
    host.innerHTML = '<small>No data recorded yet.</small>';
    return;
  }
  const maxVal = Math.max(1, ...items.map(i => i.metric));
  host.innerHTML = items
    .map(item => {
      const pct = Math.max(6, Math.round((item.metric / maxVal) * 100));
      return `
        <div class="bar-row">
          <div class="bar-label-row">
            <span>${escapeHtml(item.label)}</span>
            <span>${escapeHtml(formatter(item))}</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

function connectAdminSse() {
  if (state.eventSource) {
    state.eventSource.close();
    state.eventSource = null;
  }
  const pill = document.getElementById('sse-pill');
  if (!state.adminToken) {
    if (pill) {
      pill.textContent = 'Live Stream: Sign in needed';
      pill.className = 'health-pill';
    }
    return;
  }
  const src = new EventSource(`/api/events/admin?token=${encodeURIComponent(state.adminToken)}`);
  state.eventSource = src;
  src.onopen = () => {
    if (pill) {
      pill.textContent = 'Live Stream: Connected';
      pill.className = 'health-pill ok';
    }
  };
  src.onmessage = evt => {
    try {
      const payload = JSON.parse(evt.data);
      if (payload.type && payload.type !== 'connected') {
        refreshAll().catch(() => {});
      }
    } catch {
      // ignore ping lines
    }
  };
  src.onerror = () => {
    if (pill) {
      pill.textContent = 'Live Stream: Reconnecting';
      pill.className = 'health-pill err';
    }
  };
}

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (state.adminToken) {
    headers.Authorization = `Bearer ${state.adminToken}`;
  }
  const res = await fetch(path, {
    ...options,
    headers,
  });
  if (res.status === 401 && path !== '/api/admin/login') {
    state.adminToken = '';
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    updateAuthUi();
    document.getElementById('admin-login-dialog')?.showModal();
    throw new Error('Admin sign-in required');
  }
  if (res.status === 204) {
    return null;
  }
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.error?.message || body.message || 'API error');
  }
  return body;
}

async function loadHealth() {
  const pill = document.getElementById('db-health-pill');
  try {
    const res = await api('/api/health');
    pill.textContent = `PostgreSQL: ${res.status.toUpperCase()}`;
    pill.className = 'health-pill ok';
  } catch (err) {
    pill.textContent = 'PostgreSQL Offline';
    pill.className = 'health-pill err';
  }
}

async function loadDashboardKpis() {
  const { data } = await api('/api/crm/dashboard');
  document.getElementById('kpi-revenue').textContent = `₹${data.totalRevenue}`;
  document.getElementById('kpi-aov').textContent = `₹${data.averageOrderValue || 0}`;
  document.getElementById('kpi-live').textContent = String(data.liveOrders);
  document.getElementById('kpi-pipeline').textContent = `₹${data.leadPipelineValue || 0}`;
  document.getElementById('kpi-tickets').textContent = String(data.openTickets);
  document.getElementById('kpi-lowstock').textContent = String(data.lowStockProducts);

  const ordersTab = document.querySelector('.tab-btn[data-tab="orders"]');
  if (ordersTab) {
    ordersTab.textContent = data.liveOrders > 0 ? `Order CRM (${data.liveOrders} Live)` : 'Order CRM';
  }
  const salesTab = document.querySelector('.tab-btn[data-tab="sales"]');
  if (salesTab) {
    salesTab.textContent = data.activeLeads > 0 ? `Sales & Leads (${data.activeLeads})` : 'Sales & Leads';
  }
  const ticketsTab = document.querySelector('.tab-btn[data-tab="tickets"]');
  if (ticketsTab) {
    ticketsTab.textContent = data.openTickets > 0 ? `Support Tickets (${data.openTickets})` : 'Support Tickets';
  }
}

async function loadSalesAnalytics() {
  const { data } = await api('/api/crm/analytics');
  renderBarMetrics(
    'analytics-payments',
    data.paymentBreakdown.map(p => ({
      label: p.method.toUpperCase(),
      metric: p.revenue,
      count: p.orderCount,
    })),
    i => `₹${i.metric} (${i.count} ord)`,
  );
  renderBarMetrics(
    'analytics-top-skus',
    data.topProducts.map(p => ({
      label: `${p.name}`,
      metric: p.revenue,
      units: p.unitsSold,
    })),
    i => `₹${i.metric} (${i.units} sold)`,
  );
  renderBarMetrics(
    'analytics-hubs',
    data.hubBreakdown.map(h => ({
      label: h.hubName,
      metric: h.revenue,
      count: h.orderCount,
    })),
    i => `₹${i.metric} (${i.count} ord)`,
  );
  renderBarMetrics(
    'analytics-lead-funnel',
    data.leadFunnel.map(f => ({
      label: f.stage,
      metric: f.value || f.count,
      count: f.count,
      value: f.value,
    })),
    i => `${i.count} leads · ₹${i.value}`,
  );
}

async function loadSalesLeads() {
  const params = new URLSearchParams();
  params.set('stage', state.activeLeadStage);
  if (state.leadSearch.trim()) {
    params.set('q', state.leadSearch.trim());
  }
  const { data } = await api(`/api/crm/leads?${params.toString()}`);
  state.leads = data;

  const tbody = document.getElementById('leads-tbody');
  if (!tbody) return;
  tbody.innerHTML = data
    .map(lead => {
      const idx = LEAD_STAGE_FLOW.indexOf(lead.stage);
      const nextStage =
        idx >= 0 && idx < LEAD_STAGE_FLOW.length - 1 ? LEAD_STAGE_FLOW[idx + 1] : null;
      const stageClass = escapeHtml(lead.stage);
      return `
        <tr>
          <th>${escapeHtml(lead.name)}<br><small>${escapeHtml(lead.company || 'Individual')}</small></th>
          <td>${escapeHtml(lead.phone || '—')}<br><small>${escapeHtml(lead.email || '')}</small></td>
          <td>${escapeHtml(lead.leadSource)}<br><small>Owner: ${escapeHtml(lead.assignedTo)}</small></td>
          <td><strong>₹${escapeHtml(lead.estimatedValue)}</strong></td>
          <td><small>${lead.nextFollowUp ? `Follow-up: ${escapeHtml(lead.nextFollowUp)}<br>` : ''}${escapeHtml(lead.notes || '')}</small></td>
          <td><span class="stage-badge ${stageClass}">${escapeHtml(lead.stage)}</span></td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-edit-lead="${escapeHtml(lead.id)}">Edit</button>
              ${
                nextStage
                  ? `<button type="button" class="btn btn-primary btn-sm" data-advance-lead="${escapeHtml(lead.id)}" data-next-lead-stage="${escapeHtml(nextStage)}">→ ${escapeHtml(nextStage)}</button>`
                  : ''
              }
              <button type="button" class="btn btn-ghost btn-sm" data-delete-lead="${escapeHtml(lead.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function loadOrders() {
  const params = new URLSearchParams();
  params.set('stage', state.activeStage);
  if (state.orderSearch.trim()) {
    params.set('q', state.orderSearch.trim());
  }
  const { data } = await api(`/api/crm/orders?${params.toString()}`);
  state.orders = data;

  const counts = data.reduce((acc, o) => {
    acc[o.stage] = (acc[o.stage] || 0) + 1;
    return acc;
  }, {});
  const bar = document.getElementById('order-analytics-bar');
  if (bar) {
    bar.innerHTML = [...STAGE_FLOW, 'cancelled']
      .map(
        s => `<span class="analytics-chip">${s.replaceAll('_', ' ')}: <strong>${counts[s] || 0}</strong></span>`,
      )
      .join('');
  }

  const tbody = document.getElementById('orders-tbody');
  tbody.innerHTML = data
    .map(order => {
      const idx = STAGE_FLOW.indexOf(order.stage);
      const nextStage =
        idx >= 0 && idx < STAGE_FLOW.length - 1 ? STAGE_FLOW[idx + 1] : null;
      const itemsCount = (order.items || []).reduce((sum, i) => sum + i.quantity, 0);
      const itemSummary =
        itemsCount > 0
          ? `${itemsCount} items (${(order.items || [])
              .slice(0, 2)
              .map(i => i.name.split(' ')[0])
              .join(', ')})`
          : 'Tap Manage';
      const stageLabel = escapeHtml(order.stage.replaceAll('_', ' '));
      return `
        <tr>
          <th>${escapeHtml(order.orderNumber)}<br><small>${escapeHtml(itemSummary)} · OTP ${escapeHtml(order.otp)}</small></th>
          <td>${escapeHtml(order.customerName)}<br><small>${escapeHtml(order.customerPhone)}</small></td>
          <td>${escapeHtml(order.hubName)}<br><small>${escapeHtml(order.deliverySlot || 'Express')} · ${escapeHtml(order.paymentMethod.toUpperCase())}</small></td>
          <td><strong>₹${escapeHtml(order.grandTotal)}</strong>${order.savings > 0 ? `<br><small>Saved ₹${escapeHtml(order.savings)}</small>` : ''}${order.ratingGiven ? `<br><small>★ ${escapeHtml(order.ratingGiven)}/5</small>` : ''}</td>
          <td>${escapeHtml(order.riderName)} · ${escapeHtml(order.etaMins)}m<br><small>${escapeHtml(order.riderCheckpoint || '')}</small></td>
          <td><span class="stage-badge ${escapeHtml(order.stage)}">${stageLabel}</span></td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-view-order="${escapeHtml(order.id)}">Manage</button>
              ${
                nextStage
                  ? `<button type="button" class="btn btn-primary btn-sm" data-advance-order="${escapeHtml(order.id)}" data-next-stage="${escapeHtml(nextStage)}">→ ${escapeHtml(nextStage.replaceAll('_', ' '))}</button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function openOrderDialog(orderId) {
  const { data: order } = await api(`/api/crm/orders/${orderId}`);
  const dialog = document.getElementById('order-detail-dialog');
  document.getElementById('order-dialog-title').textContent =
    `Order #${order.orderNumber} — ${order.stage.toUpperCase()}`;

  const itemsHtml = (order.items || [])
    .map(
      i =>
        `<li>${escapeHtml(i.quantity)}x ${escapeHtml(i.name)} (${escapeHtml(i.variantLabel)}) — ₹${escapeHtml(i.price * i.quantity)}</li>`,
    )
    .join('');

  const msgsHtml = (order.messages || [])
    .map(m => `<li><strong>${escapeHtml(m.sender)}:</strong> ${escapeHtml(m.text)}</li>`)
    .join('');

  const body = document.getElementById('order-dialog-body');
  body.innerHTML = `
    <p><strong>Customer:</strong> ${escapeHtml(order.customerName)} (${escapeHtml(order.customerPhone)})</p>
    <p><strong>Address:</strong> ${escapeHtml(order.addressSummary)} · <strong>OTP:</strong> ${escapeHtml(order.otp)}</p>
    <p><strong>Items:</strong></p>
    <ul>${itemsHtml}</ul>
    <p><strong>Chat Log:</strong></p>
    <ul>${msgsHtml || '<li>No messages yet</li>'}</ul>
    <form id="crm-order-update-form" class="form-grid">
      <label>
        <span>Rider Name</span>
        <input name="riderName" value="${escapeHtml(order.riderName)}" required />
      </label>
      <label>
        <span>Rider Phone</span>
        <input name="riderPhone" value="${escapeHtml(order.riderPhone || '')}" />
      </label>
      <label>
        <span>Stage</span>
        <select name="stage">
          ${[...STAGE_FLOW, 'cancelled']
            .map(
              s =>
                `<option value="${escapeHtml(s)}" ${order.stage === s ? 'selected' : ''}>${escapeHtml(s)}</option>`,
            )
            .join('')}
        </select>
      </label>
      <label>
        <span>ETA (mins)</span>
        <input name="etaMins" type="number" min="0" max="120" value="${escapeHtml(order.etaMins)}" />
      </label>
      <label class="full-span">
        <span>Cancel Reason (optional when cancelling)</span>
        <input name="cancelReason" value="${escapeHtml(order.cancelReason || '')}" placeholder="e.g. Customer requested refund" />
      </label>
      <label class="full-span">
        <span>Send CRM / Rider Message</span>
        <input name="message" placeholder="Type update for customer..." />
      </label>
      <div class="dialog-actions full-span">
        <button type="submit" class="btn btn-primary">Save Order Update</button>
      </div>
    </form>
  `;

  document
    .getElementById('crm-order-update-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const cancelReason = String(fd.get('cancelReason') || '').trim();
      await api(`/api/crm/orders/${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          riderName: fd.get('riderName'),
          riderPhone: String(fd.get('riderPhone') || '').trim() || undefined,
          etaMins: Number(fd.get('etaMins') || 0),
          stage: fd.get('stage'),
          cancelReason: cancelReason || undefined,
        }),
      });
      const msg = String(fd.get('message') || '').trim();
      if (msg) {
        await api(`/api/crm/orders/${order.id}/messages`, {
          method: 'POST',
          body: JSON.stringify({ sender: 'crm_agent', text: msg }),
        });
      }
      dialog.close();
      showToast(`Order #${order.orderNumber} updated`);
      await refreshAll();
    });

  dialog.showModal();
}

function renderProductsTable() {
  const q = state.cmsProductSearch.trim().toLowerCase();
  const filtered = q
    ? state.products.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryId.toLowerCase().includes(q) ||
          (p.tags || []).some(t => t.toLowerCase().includes(q)),
      )
    : state.products;

  document.getElementById('products-tbody').innerHTML = filtered
    .map(p => {
      const variantsText = p.variants
        .map(v => `${escapeHtml(v.label)}: ₹${escapeHtml(v.price)}`)
        .join(', ');
      const mediaUrl = safeMediaUrl(p.imageUrl);
      const thumb = mediaUrl
        ? `<img src="${escapeHtml(mediaUrl)}" alt="${escapeHtml(p.name)}" class="prod-thumb" />`
        : `<span class="prod-thumb" style="display:grid;place-items:center;font-size:20px">${escapeHtml(p.emoji)}</span>`;
      const tagChips = [
        `<span class="mini-chip ${p.isVeg ? 'veg' : 'nonveg'}">${p.isVeg ? 'VEG' : 'NON-VEG'}</span>`,
        p.badgeText ? `<span class="mini-chip">${escapeHtml(p.badgeText)}</span>` : '',
        ...(p.tags || []).slice(0, 3).map(t => `<span class="mini-chip">${escapeHtml(t)}</span>`),
      ].join('');
      return `
        <tr>
          <th>
            <div class="prod-cell">
              ${thumb}
              <div>
                <strong>${escapeHtml(p.name)}</strong><br><small>${escapeHtml(p.brand)} · ${escapeHtml(p.deliveryMins || 10)}m</small>
                <div class="tag-row">${tagChips}</div>
              </div>
            </div>
          </th>
          <td>${escapeHtml(p.categoryId)}<br><small>${escapeHtml(p.subCategory)}</small></td>
          <td>${variantsText}</td>
          <td>${escapeHtml(p.stockLeft ?? '∞')}</td>
          <td>${p.isPublished ? 'Published' : 'Hidden'}</td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-edit-product="${escapeHtml(p.id)}">Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-restock="${escapeHtml(p.id)}" data-stock="${escapeHtml((p.stockLeft ?? 0) + 10)}">+10 Stock</button>
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-pub="${escapeHtml(p.id)}" data-pub="${!p.isPublished}">${p.isPublished ? 'Hide' : 'Publish'}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-delete-product="${escapeHtml(p.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

async function loadCmsData() {
  const [catsRes, prodRes, banRes, colRes, comboRes] = await Promise.all([
    api('/api/cms/categories'),
    api('/api/cms/products'),
    api('/api/cms/banners'),
    api('/api/cms/collections'),
    api('/api/cms/combos'),
  ]);
  state.categories = catsRes.data;
  state.products = prodRes.data;
  state.banners = banRes.data;
  state.collections = colRes.data;
  state.combos = comboRes.data;

  const catOpts = catsRes.data
    .map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.emoji)} ${escapeHtml(c.name)}</option>`)
    .join('');
  document.getElementById('cms-category-select').innerHTML = catOpts;
  document.getElementById('cms-banner-category-select').innerHTML = catOpts;
  document.getElementById('cms-collection-category-select').innerHTML = catOpts;

  const skuOptionsHtml = state.products
    .flatMap(p =>
      p.variants.map(
        v => `<option value="${escapeHtml(p.id)}::${escapeHtml(v.id)}">${escapeHtml(p.emoji)} ${escapeHtml(p.name)} (${escapeHtml(v.label)}) — ₹${escapeHtml(v.price)}</option>`,
      ),
    )
    .join('');

  const skuSelect = document.getElementById('crm-order-sku-select');
  if (skuSelect) {
    skuSelect.innerHTML = skuOptionsHtml;
  }
  const comboSkuSelect = document.getElementById('cms-combo-skus-select');
  if (comboSkuSelect) {
    comboSkuSelect.innerHTML = skuOptionsHtml;
  }

  renderProductsTable();

  document.getElementById('categories-list').innerHTML = catsRes.data
    .map(
      c => `<div class="item-card"><div><span>${escapeHtml(c.emoji)} <strong>${escapeHtml(c.name)}</strong></span><br><small>${escapeHtml(c.subCategories.join(', '))}</small></div><button type="button" class="btn btn-ghost btn-sm" data-edit-category="${escapeHtml(c.id)}">Edit</button></div>`,
    )
    .join('');

  document.getElementById('banners-list').innerHTML = banRes.data
    .map(
      b => `<div class="item-card"><div><strong>${escapeHtml(b.emoji)} ${escapeHtml(b.title)}</strong><br><small>${escapeHtml(b.eyebrow)} · ${escapeHtml(b.categoryId)}</small></div><div class="toolbar-right"><button type="button" class="btn btn-ghost btn-sm" data-edit-banner="${escapeHtml(b.id)}">Edit</button><button type="button" class="btn btn-ghost btn-sm" data-delete-banner="${escapeHtml(b.id)}">Delete</button></div></div>`,
    )
    .join('');

  document.getElementById('collections-list').innerHTML = colRes.data
    .map(
      col => `<div class="item-card"><div><strong>${escapeHtml(col.emoji)} ${escapeHtml(col.title)}</strong> (${escapeHtml(col.badge)})<br><small>${escapeHtml(col.subtitle)}</small></div><div class="toolbar-right"><button type="button" class="btn btn-ghost btn-sm" data-edit-collection="${escapeHtml(col.id)}">Edit</button><button type="button" class="btn btn-ghost btn-sm" data-delete-collection="${escapeHtml(col.id)}">Delete</button></div></div>`,
    )
    .join('');

  const combosHost = document.getElementById('combos-list');
  if (combosHost) {
    combosHost.innerHTML = comboRes.data
      .map(
        cmb => `<div class="item-card"><div><strong>${escapeHtml(cmb.emoji)} ${escapeHtml(cmb.title)}</strong> (${escapeHtml(cmb.comboSavingsLabel)})<br><small>${escapeHtml(cmb.subtitle)} · ${escapeHtml((cmb.items || []).length)} items</small></div><div class="toolbar-right"><button type="button" class="btn btn-ghost btn-sm" data-edit-combo="${escapeHtml(cmb.id)}">Edit</button><button type="button" class="btn btn-ghost btn-sm" data-delete-combo="${escapeHtml(cmb.id)}">Delete</button></div></div>`,
      )
      .join('');
  }
}

async function loadCoupons() {
  const { data } = await api('/api/cms/coupons');
  state.coupons = data;
  document.getElementById('coupons-tbody').innerHTML = data
    .map(
      c => `
        <tr>
          <th>${escapeHtml(c.code)}</th>
          <td>${escapeHtml(c.title)}</td>
          <td>₹${escapeHtml(c.minOrder)}</td>
          <td>${escapeHtml(c.discountType)} (${escapeHtml(c.discountValue)})</td>
          <td>${c.isActive ? 'Active' : 'Paused'}</td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-coupon="${escapeHtml(c.code)}">${c.isActive ? 'Pause' : 'Activate'}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-delete-coupon="${escapeHtml(c.code)}">Delete</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join('');
}

async function loadCustomersAndTickets() {
  const [custRes, tickRes] = await Promise.all([
    api('/api/crm/customers'),
    api('/api/crm/tickets'),
  ]);

  document.getElementById('customers-tbody').innerHTML = custRes.data
    .map(
      u => `
        <tr>
          <th>${escapeHtml(u.fullName)}</th>
          <td>${escapeHtml(u.phone)}<br><small>${escapeHtml(u.email)}</small></td>
          <td>${escapeHtml(u.preferredHub || '—')}</td>
          <td>₹${escapeHtml(u.walletBalance)} · ${escapeHtml(u.loyaltyCoins)} coins</td>
          <td>${escapeHtml(u.orderCount)}</td>
          <td>₹${escapeHtml(u.totalSpent)}</td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-wallet-topup="${escapeHtml(u.id)}">+₹100 Wallet</button>
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-pass="${escapeHtml(u.id)}" data-pass="${!u.isPassMember}">${u.isPassMember ? 'Pass Active' : 'Grant Pass'}</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join('');

  document.getElementById('tickets-list').innerHTML = tickRes.data
    .map(
      t => `
        <div class="item-card">
          <div>
            <strong>${escapeHtml(t.id)} · Order ${escapeHtml(t.orderNumber)}</strong> (${escapeHtml(t.issueType)})<br>
            <small>${escapeHtml(t.customerName)}: ${escapeHtml(t.message)}</small>
          </div>
          <div>
            ${
              t.status === 'Open'
                ? `<button type="button" class="btn btn-primary btn-sm" data-resolve-ticket="${escapeHtml(t.id)}">Mark Resolved</button>`
                : `<span class="stage-badge delivered">Resolved</span>`
            }
          </div>
        </div>
      `,
    )
    .join('');
}

async function loadDarkStores() {
  const { data } = await api('/api/cms/stores');
  state.stores = data;
  const hubSelect = document.getElementById('crm-order-hub-select');
  if (hubSelect) {
    hubSelect.innerHTML = data
      .map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)} (${escapeHtml(s.city)})</option>`)
      .join('');
  }
  const tbody = document.getElementById('stores-tbody');
  if (!tbody) return;
  tbody.innerHTML = data
    .map(
      s => `
        <tr>
          <th>${escapeHtml(s.name)}<br><small>${escapeHtml(s.id)}</small></th>
          <td>${escapeHtml(s.city)} · ${escapeHtml(s.pincode)}</td>
          <td>${escapeHtml(s.etaMins)} mins</td>
          <td>${s.surgeFee > 0 ? `₹${escapeHtml(s.surgeFee)} (${escapeHtml(s.surgeReason || 'Peak')})` : 'None'}</td>
          <td><span class="stage-badge ${s.isOpen ? 'delivered' : 'cancelled'}">${s.isOpen ? 'Open' : 'Closed'}</span></td>
          <td>
            <div class="toolbar-right">
              <button type="button" class="btn btn-ghost btn-sm" data-toggle-store="${escapeHtml(s.id)}">${s.isOpen ? 'Close Hub' : 'Open Hub'}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-surge-store="${escapeHtml(s.id)}">${s.surgeFee > 0 ? 'Clear Surge' : '+₹15 Surge'}</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join('');
}

async function uploadImageFile(file, targetInput) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
  const res = await api('/api/cms/upload-image', {
    method: 'POST',
    body: JSON.stringify({ filename: file.name, dataUrl }),
  });
  targetInput.value = res.data.url;
  showToast(`Uploaded ${res.data.filename}`);
}

async function refreshAll() {
  await Promise.all([
    loadHealth(),
    loadDashboardKpis(),
    loadOrders(),
    loadSalesAnalytics(),
    loadSalesLeads(),
    loadCmsData(),
    loadCoupons(),
    loadCustomersAndTickets(),
    loadDarkStores(),
  ]);
}

document.addEventListener('DOMContentLoaded', () => {
  // Navigation tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Order filters & search
  document.getElementById('order-stage-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-stage]');
    if (!btn) return;
    document.querySelectorAll('#order-stage-filters .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    state.activeStage = btn.dataset.stage;
    loadOrders();
  });

  document.getElementById('order-search-input').addEventListener('input', e => {
    state.orderSearch = e.target.value;
    loadOrders();
  });

  // Lead filters & search
  document.getElementById('lead-stage-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-lead-stage]');
    if (!btn) return;
    document.querySelectorAll('#lead-stage-filters .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    state.activeLeadStage = btn.dataset.leadStage;
    loadSalesLeads();
  });

  document.getElementById('lead-search-input').addEventListener('input', e => {
    state.leadSearch = e.target.value;
    loadSalesLeads();
  });

  document.getElementById('cms-product-search').addEventListener('input', e => {
    state.cmsProductSearch = e.target.value;
    renderProductsTable();
  });

  // Delegated actions across tabs
  document.body.addEventListener('click', async e => {
    try {
    const viewBtn = e.target.closest('[data-view-order]');
    if (viewBtn) {
      await openOrderDialog(viewBtn.dataset.viewOrder);
      return;
    }

    const advBtn = e.target.closest('[data-advance-order]');
    if (advBtn) {
      await api(`/api/crm/orders/${advBtn.dataset.advanceOrder}`, {
        method: 'PATCH',
        body: JSON.stringify({ stage: advBtn.dataset.nextStage }),
      });
      showToast('Order stage updated');
      await refreshAll();
      return;
    }

    const advLeadBtn = e.target.closest('[data-advance-lead]');
    if (advLeadBtn) {
      const targetLead = state.leads.find(l => l.id === advLeadBtn.dataset.advanceLead);
      if (targetLead) {
        await api('/api/crm/leads', {
          method: 'POST',
          body: JSON.stringify({ ...targetLead, stage: advLeadBtn.dataset.nextLeadStage }),
        });
        showToast(`Lead moved to ${advLeadBtn.dataset.nextLeadStage}`);
        await refreshAll();
      }
      return;
    }

    const editLeadBtn = e.target.closest('[data-edit-lead]');
    if (editLeadBtn) {
      const lead = state.leads.find(l => l.id === editLeadBtn.dataset.editLead);
      if (lead) {
        const form = document.getElementById('lead-crm-form');
        form.elements.id.value = lead.id;
        form.elements.name.value = lead.name;
        form.elements.company.value = lead.company || '';
        form.elements.phone.value = lead.phone || '';
        form.elements.email.value = lead.email || '';
        form.elements.leadSource.value = lead.leadSource;
        form.elements.stage.value = lead.stage;
        form.elements.estimatedValue.value = lead.estimatedValue;
        form.elements.assignedTo.value = lead.assignedTo;
        form.elements.nextFollowUp.value = lead.nextFollowUp || '';
        form.elements.notes.value = lead.notes || '';
        document.getElementById('lead-crm-dialog').showModal();
      }
      return;
    }

    const delLeadBtn = e.target.closest('[data-delete-lead]');
    if (delLeadBtn) {
      await api(`/api/crm/leads/${delLeadBtn.dataset.deleteLead}`, { method: 'DELETE' });
      showToast('Lead removed');
      await refreshAll();
      return;
    }

    const restockBtn = e.target.closest('[data-restock]');
    if (restockBtn) {
      await api(`/api/cms/products/${restockBtn.dataset.restock}`, {
        method: 'PATCH',
        body: JSON.stringify({ stockLeft: Number(restockBtn.dataset.stock) }),
      });
      showToast('Stock updated');
      await refreshAll();
      return;
    }

    const pubBtn = e.target.closest('[data-toggle-pub]');
    if (pubBtn) {
      await api(`/api/cms/products/${pubBtn.dataset.togglePub}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: pubBtn.dataset.pub === 'true' }),
      });
      showToast('Visibility updated');
      await refreshAll();
      return;
    }

    const resBtn = e.target.closest('[data-resolve-ticket]');
    if (resBtn) {
      await api(`/api/crm/tickets/${resBtn.dataset.resolveTicket}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ resolutionNote: 'Resolved from CRM dashboard' }),
      });
      showToast('Ticket marked resolved');
      await refreshAll();
      return;
    }

    const editProdBtn = e.target.closest('[data-edit-product]');
    if (editProdBtn) {
      const prod = state.products.find(p => p.id === editProdBtn.dataset.editProduct);
      if (prod) {
        const form = document.getElementById('product-cms-form');
        form.elements.id.value = prod.id;
        form.elements.categoryId.value = prod.categoryId;
        form.elements.subCategory.value = prod.subCategory;
        form.elements.name.value = prod.name;
        form.elements.brand.value = prod.brand;
        form.elements.emoji.value = prod.emoji;
        form.elements.badgeText.value = prod.badgeText || '';
        form.elements.deliveryMins.value = prod.deliveryMins || 10;
        form.elements.stockLeft.value = prod.stockLeft ?? 15;
        form.elements.shelfLife.value = prod.shelfLife || '3 days';
        form.elements.isVeg.checked = prod.isVeg !== false;
        form.elements.tags.value = (prod.tags || []).join(', ');
        form.elements.description.value = prod.description || '';
        form.elements.highlights.value = (prod.highlights || []).join(', ');
        form.elements.imageUrl.value = prod.imageUrl || '';
        renderVariantRows(
          prod.variants.length > 0
            ? prod.variants
            : [{ id: 'v-1', label: '1 unit', price: 99, mrp: 120 }],
        );
        document.getElementById('product-cms-dialog').showModal();
      }
      return;
    }

    const remVarBtn = e.target.closest('[data-remove-variant]');
    if (remVarBtn) {
      const idx = Number(remVarBtn.dataset.removeVariant);
      const current = readVariantRowsFromForm('tmp').filter((_, i) => i !== idx);
      if (current.length > 0) {
        renderVariantRows(current);
      }
      return;
    }

    const delProdBtn = e.target.closest('[data-delete-product]');
    if (delProdBtn) {
      await api(`/api/cms/products/${delProdBtn.dataset.deleteProduct}`, { method: 'DELETE' });
      showToast('Product removed');
      await refreshAll();
      return;
    }

    const delBannerBtn = e.target.closest('[data-delete-banner]');
    if (delBannerBtn) {
      await api(`/api/cms/banners/${delBannerBtn.dataset.deleteBanner}`, { method: 'DELETE' });
      showToast('Banner deleted');
      await refreshAll();
      return;
    }

    const editColBtn = e.target.closest('[data-edit-collection]');
    if (editColBtn) {
      const col = state.collections.find(c => c.id === editColBtn.dataset.editCollection);
      if (col) {
        const form = document.getElementById('collection-cms-form');
        form.elements.id.value = col.id;
        form.elements.categoryId.value = col.categoryId;
        form.elements.title.value = col.title;
        form.elements.badge.value = col.badge;
        form.elements.emoji.value = col.emoji;
        form.elements.tintBg.value = col.tintBg;
        form.elements.subtitle.value = col.subtitle;
        document.getElementById('collection-cms-dialog').showModal();
      }
      return;
    }

    const delColBtn = e.target.closest('[data-delete-collection]');
    if (delColBtn) {
      await api(`/api/cms/collections/${delColBtn.dataset.deleteCollection}`, { method: 'DELETE' });
      showToast('Collection deleted');
      await refreshAll();
      return;
    }

    const editComboBtn = e.target.closest('[data-edit-combo]');
    if (editComboBtn) {
      const cmb = state.combos.find(c => c.id === editComboBtn.dataset.editCombo);
      if (cmb) {
        const form = document.getElementById('combo-cms-form');
        form.elements.id.value = cmb.id;
        form.elements.comboSavingsLabel.value = cmb.comboSavingsLabel || 'SAVE';
        form.elements.title.value = cmb.title;
        form.elements.emoji.value = cmb.emoji || '🥪';
        form.elements.subtitle.value = cmb.subtitle || '';
        const selectedKeys = new Set((cmb.items || []).map(i => `${i.productId}::${i.variantId}`));
        const select = document.getElementById('cms-combo-skus-select');
        if (select) {
          [...select.options].forEach(opt => {
            opt.selected = selectedKeys.has(opt.value);
          });
        }
        document.getElementById('combo-cms-dialog').showModal();
      }
      return;
    }

    const delComboBtn = e.target.closest('[data-delete-combo]');
    if (delComboBtn) {
      await api(`/api/cms/combos/${delComboBtn.dataset.deleteCombo}`, { method: 'DELETE' });
      showToast('Combo bundle deleted');
      await refreshAll();
      return;
    }

    const toggleCouponBtn = e.target.closest('[data-toggle-coupon]');
    if (toggleCouponBtn) {
      const target = state.coupons.find(c => c.code === toggleCouponBtn.dataset.toggleCoupon);
      if (target) {
        await api('/api/cms/coupons', {
          method: 'POST',
          body: JSON.stringify({ ...target, isActive: !target.isActive }),
        });
        showToast(`Coupon ${target.code} updated`);
        await refreshAll();
      }
      return;
    }

    const delCouponBtn = e.target.closest('[data-delete-coupon]');
    if (delCouponBtn) {
      await api(`/api/cms/coupons/${delCouponBtn.dataset.deleteCoupon}`, { method: 'DELETE' });
      showToast('Coupon deleted');
      await refreshAll();
      return;
    }

    const walletBtn = e.target.closest('[data-wallet-topup]');
    if (walletBtn) {
      await api(`/api/crm/customers/${walletBtn.dataset.walletTopup}`, {
        method: 'PATCH',
        body: JSON.stringify({ walletDelta: 100 }),
      });
      showToast('Credited ₹100 wallet bonus');
      await refreshAll();
      return;
    }

    const passBtn = e.target.closest('[data-toggle-pass]');
    if (passBtn) {
      await api(`/api/crm/customers/${passBtn.dataset.togglePass}`, {
        method: 'PATCH',
        body: JSON.stringify({ isPassMember: passBtn.dataset.pass === 'true' }),
      });
      showToast('Pass membership updated');
      await refreshAll();
      return;
    }

    const editCatBtn = e.target.closest('[data-edit-category]');
    if (editCatBtn) {
      const cat = state.categories.find(c => c.id === editCatBtn.dataset.editCategory);
      if (cat) {
        const form = document.getElementById('category-cms-form');
        form.elements.id.value = cat.id;
        form.elements.name.value = cat.name;
        form.elements.shortName.value = cat.shortName;
        form.elements.emoji.value = cat.emoji;
        form.elements.subCategories.value = (cat.subCategories || []).join(', ');
        form.elements.tagline.value = cat.tagline || '';
        document.getElementById('category-cms-dialog').showModal();
      }
      return;
    }

    const editBannerBtn = e.target.closest('[data-edit-banner]');
    if (editBannerBtn) {
      const ban = state.banners.find(b => b.id === editBannerBtn.dataset.editBanner);
      if (ban) {
        const form = document.getElementById('banner-cms-form');
        form.elements.id.value = ban.id;
        form.elements.categoryId.value = ban.categoryId;
        form.elements.eyebrow.value = ban.eyebrow;
        form.elements.emoji.value = ban.emoji;
        form.elements.title.value = ban.title;
        form.elements.subtitle.value = ban.subtitle;
        form.elements.ctaText.value = ban.ctaText;
        form.elements.accentBg.value = ban.accentBg;
        form.elements.imageUrl.value = ban.imageUrl || '';
        document.getElementById('banner-cms-dialog').showModal();
      }
      return;
    }

    const storeToggleBtn = e.target.closest('[data-toggle-store]');
    if (storeToggleBtn) {
      const store = state.stores.find(s => s.id === storeToggleBtn.dataset.toggleStore);
      if (store) {
        await api('/api/cms/stores', {
          method: 'POST',
          body: JSON.stringify({ ...store, isOpen: !store.isOpen }),
        });
        showToast(`${store.name} ${store.isOpen ? 'closed' : 'opened'}`);
        await refreshAll();
      }
      return;
    }

    const storeSurgeBtn = e.target.closest('[data-surge-store]');
    if (storeSurgeBtn) {
      const store = state.stores.find(s => s.id === storeSurgeBtn.dataset.surgeStore);
      if (store) {
        const nextSurge = store.surgeFee > 0 ? 0 : 15;
        await api('/api/cms/stores', {
          method: 'POST',
          body: JSON.stringify({
            ...store,
            surgeFee: nextSurge,
            surgeReason: nextSurge > 0 ? 'Peak demand surge' : null,
          }),
        });
        showToast(nextSurge > 0 ? 'Surge fee ₹15 activated' : 'Surge fee cleared');
        await refreshAll();
      }
    }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed', true);
    }
  });

  // Create Manual CRM Order Dialog
  const createOrderDialog = document.getElementById('create-crm-order-dialog');
  document
    .getElementById('open-create-order-btn')
    .addEventListener('click', () => createOrderDialog.showModal());
  document
    .getElementById('cancel-create-order-dialog')
    .addEventListener('click', () => createOrderDialog.close());
  document.getElementById('create-crm-order-form').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const [productId, variantId] = String(fd.get('productSelection') || '').split('::');
    await api('/api/crm/orders', {
      method: 'POST',
      body: JSON.stringify({
        customerName: fd.get('customerName'),
        customerPhone: fd.get('customerPhone'),
        hubName: fd.get('hubName'),
        addressSummary: fd.get('addressSummary'),
        paymentMethod: fd.get('paymentMethod'),
        deliveryNote: String(fd.get('deliveryNote') || '').trim() || undefined,
        items: [{ productId, variantId, quantity: Number(fd.get('quantity') || 1) }],
      }),
    });
    createOrderDialog.close();
    e.target.reset();
    showToast('CRM Order dispatched & persisted');
    await refreshAll();
  });

  // Sales Lead Dialog
  const leadDialog = document.getElementById('lead-crm-dialog');
  document.getElementById('open-lead-dialog-btn').addEventListener('click', () => {
    const form = document.getElementById('lead-crm-form');
    form.reset();
    form.elements.id.value = `lead-${Date.now().toString().slice(-4)}`;
    leadDialog.showModal();
  });
  document
    .getElementById('cancel-lead-dialog')
    .addEventListener('click', () => leadDialog.close());
  document.getElementById('lead-crm-form').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api('/api/crm/leads', {
      method: 'POST',
      body: JSON.stringify({
        id: fd.get('id'),
        name: fd.get('name'),
        company: fd.get('company'),
        phone: fd.get('phone'),
        email: fd.get('email'),
        leadSource: fd.get('leadSource'),
        stage: fd.get('stage'),
        estimatedValue: Number(fd.get('estimatedValue') || 0),
        assignedTo: fd.get('assignedTo') || 'Sales Ops',
        nextFollowUp: String(fd.get('nextFollowUp') || '').trim() || null,
        notes: fd.get('notes'),
      }),
    });
    leadDialog.close();
    e.target.reset();
    showToast('Sales Lead saved');
    await refreshAll();
  });

  // Product & Coupon modal dialogs
  const productDialog = document.getElementById('product-cms-dialog');
  document
    .getElementById('open-product-dialog-btn')
    .addEventListener('click', () => {
      document.getElementById('product-cms-form').reset();
      renderVariantRows();
      productDialog.showModal();
    });
  document
    .getElementById('add-variant-row-btn')
    .addEventListener('click', () => {
      const current = readVariantRowsFromForm('tmp');
      current.push({ id: '', label: '1 kg', price: 149, mrp: 175 });
      renderVariantRows(current);
    });
  document
    .getElementById('cancel-product-dialog')
    .addEventListener('click', () => productDialog.close());

  document
    .getElementById('product-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const fd = new FormData(form);
      const id = String(fd.get('id')).trim();
      const variants = readVariantRowsFromForm(id);
      const imageUrl = String(fd.get('imageUrl') || '').trim();
      const tags = String(fd.get('tags') || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      const highlights = String(fd.get('highlights') || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      await api('/api/cms/products', {
        method: 'POST',
        body: JSON.stringify({
          id,
          categoryId: fd.get('categoryId'),
          subCategory: fd.get('subCategory'),
          name: fd.get('name'),
          brand: fd.get('brand'),
          emoji: fd.get('emoji') || '📦',
          badgeText: String(fd.get('badgeText') || '').trim() || null,
          deliveryMins: Number(fd.get('deliveryMins') || 10),
          isVeg: form.elements.isVeg.checked,
          shelfLife: fd.get('shelfLife') || '3 days',
          description: fd.get('description') || '',
          highlights,
          tags,
          imageUrl: imageUrl || null,
          stockLeft: Number(fd.get('stockLeft') || 0),
          variants,
        }),
      });
      productDialog.close();
      form.reset();
      renderVariantRows();
      showToast('Product saved to PostgreSQL');
      await refreshAll();
    });

  const couponDialog = document.getElementById('coupon-cms-dialog');
  document
    .getElementById('open-coupon-dialog-btn')
    .addEventListener('click', () => couponDialog.showModal());
  document
    .getElementById('cancel-coupon-dialog')
    .addEventListener('click', () => couponDialog.close());

  document
    .getElementById('coupon-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await api('/api/cms/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: fd.get('code'),
          title: fd.get('title'),
          description: fd.get('description'),
          discountType: fd.get('discountType'),
          discountValue: Number(fd.get('discountValue')),
          minOrder: Number(fd.get('minOrder')),
        }),
      });
      couponDialog.close();
      e.target.reset();
      showToast('Coupon saved to PostgreSQL');
      await refreshAll();
    });

  const categoryDialog = document.getElementById('category-cms-dialog');
  document
    .getElementById('open-category-dialog-btn')
    .addEventListener('click', () => categoryDialog.showModal());
  document
    .getElementById('cancel-category-dialog')
    .addEventListener('click', () => categoryDialog.close());

  document
    .getElementById('category-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const subList = String(fd.get('subCategories') || '')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
      await api('/api/cms/categories', {
        method: 'POST',
        body: JSON.stringify({
          id: fd.get('id'),
          name: fd.get('name'),
          shortName: fd.get('shortName'),
          emoji: fd.get('emoji') || '🛒',
          tagline: fd.get('tagline') || '',
          subCategories: subList,
          isActive: true,
        }),
      });
      categoryDialog.close();
      e.target.reset();
      showToast('Category saved to PostgreSQL');
      await refreshAll();
    });

  const bannerDialog = document.getElementById('banner-cms-dialog');
  document
    .getElementById('open-banner-dialog-btn')
    .addEventListener('click', () => bannerDialog.showModal());
  document
    .getElementById('cancel-banner-dialog')
    .addEventListener('click', () => bannerDialog.close());

  document
    .getElementById('banner-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const imageUrl = String(fd.get('imageUrl') || '').trim();
      await api('/api/cms/banners', {
        method: 'POST',
        body: JSON.stringify({
          id: fd.get('id'),
          categoryId: fd.get('categoryId'),
          eyebrow: fd.get('eyebrow'),
          title: fd.get('title'),
          subtitle: fd.get('subtitle'),
          ctaText: fd.get('ctaText') || 'Shop Now',
          accentBg: fd.get('accentBg') || '#1C1917',
          emoji: fd.get('emoji') || '⚡',
          imageUrl: imageUrl || null,
          isActive: true,
        }),
      });
      bannerDialog.close();
      e.target.reset();
      showToast('Hero banner published');
      await refreshAll();
    });

  const collectionDialog = document.getElementById('collection-cms-dialog');
  document
    .getElementById('open-collection-dialog-btn')
    .addEventListener('click', () => collectionDialog.showModal());
  document
    .getElementById('cancel-collection-dialog')
    .addEventListener('click', () => collectionDialog.close());

  document
    .getElementById('collection-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await api('/api/cms/collections', {
        method: 'POST',
        body: JSON.stringify({
          id: fd.get('id'),
          categoryId: fd.get('categoryId'),
          title: fd.get('title'),
          badge: fd.get('badge'),
          emoji: fd.get('emoji') || '🏬',
          tintBg: fd.get('tintBg') || '#FFF7ED',
          subtitle: fd.get('subtitle') || '',
          isActive: true,
        }),
      });
      collectionDialog.close();
      e.target.reset();
      showToast('Specialty collection saved');
      await refreshAll();
    });

  const comboDialog = document.getElementById('combo-cms-dialog');
  document
    .getElementById('open-combo-dialog-btn')
    .addEventListener('click', () => {
      document.getElementById('combo-cms-form').reset();
      comboDialog.showModal();
    });
  document
    .getElementById('cancel-combo-dialog')
    .addEventListener('click', () => comboDialog.close());

  document
    .getElementById('combo-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      try {
        const fd = new FormData(e.target);
        const select = document.getElementById('cms-combo-skus-select');
        const items = [...(select?.selectedOptions || [])].map(opt => {
          const [productId, variantId] = opt.value.split('::');
          return { productId, variantId };
        });
        if (items.length === 0) {
          showToast('Select at least 1 product SKU for the combo', true);
          return;
        }
        await api('/api/cms/combos', {
          method: 'POST',
          body: JSON.stringify({
            id: fd.get('id'),
            title: fd.get('title'),
            comboSavingsLabel: fd.get('comboSavingsLabel') || 'SAVE',
            emoji: fd.get('emoji') || '🥪',
            subtitle: fd.get('subtitle') || '',
            items,
            isActive: true,
          }),
        });
        comboDialog.close();
        e.target.reset();
        showToast('Smart combo bundle saved');
        await refreshAll();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to save combo', true);
      }
    });

  // CSV Exports & Bulk Import
  document.getElementById('export-orders-csv-btn').addEventListener('click', () => {
    downloadCsv(
      'quickdrop-orders.csv',
      ['OrderNumber', 'Customer', 'Phone', 'Hub', 'Stage', 'Total', 'Payment', 'Rider'],
      state.orders.map(o => [
        o.orderNumber,
        o.customerName,
        o.customerPhone,
        o.hubName,
        o.stage,
        o.grandTotal,
        o.paymentMethod,
        o.riderName,
      ]),
    );
    showToast('Orders CSV exported');
  });

  document.getElementById('export-leads-csv-btn').addEventListener('click', () => {
    downloadCsv(
      'quickdrop-sales-leads.csv',
      ['ID', 'Name', 'Company', 'Phone', 'Email', 'Source', 'Stage', 'Value', 'Owner'],
      state.leads.map(l => [
        l.id,
        l.name,
        l.company,
        l.phone,
        l.email,
        l.leadSource,
        l.stage,
        l.estimatedValue,
        l.assignedTo,
      ]),
    );
    showToast('Sales Leads CSV exported');
  });

  document.getElementById('export-catalog-csv-btn').addEventListener('click', () => {
    downloadCsv(
      'quickdrop-catalog.csv',
      ['ID', 'Name', 'Brand', 'Category', 'Price', 'Stock', 'Published'],
      state.products.map(p => [
        p.id,
        p.name,
        p.brand,
        p.categoryId,
        p.variants[0]?.price ?? 0,
        p.stockLeft ?? '',
        p.isPublished,
      ]),
    );
    showToast('Catalog CSV exported');
  });

  const bulkDialog = document.getElementById('bulk-import-dialog');
  document
    .getElementById('open-bulk-import-btn')
    .addEventListener('click', () => bulkDialog.showModal());
  document
    .getElementById('cancel-bulk-import')
    .addEventListener('click', () => bulkDialog.close());
  document.getElementById('bulk-import-form').addEventListener('submit', async e => {
    e.preventDefault();
    const raw = new FormData(e.target).get('payload');
    const items = JSON.parse(String(raw || '[]'));
    const res = await api('/api/cms/products/bulk', {
      method: 'POST',
      body: JSON.stringify(items),
    });
    bulkDialog.close();
    e.target.reset();
    showToast(`Imported ${res.count} products`);
    await refreshAll();
  });

  // Admin Login / Sign Out
  const loginDialog = document.getElementById('admin-login-dialog');
  document.getElementById('admin-auth-btn').addEventListener('click', () => {
    if (state.adminToken) {
      state.adminToken = '';
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      updateAuthUi();
      connectAdminSse();
      loginDialog.showModal();
    } else {
      loginDialog.showModal();
    }
  });

  document.getElementById('admin-login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await api('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({
          email: fd.get('email'),
          password: fd.get('password'),
        }),
      });
      state.adminToken = res.data.token;
      sessionStorage.setItem(TOKEN_STORAGE_KEY, state.adminToken);
      loginDialog.close();
      updateAuthUi();
      connectAdminSse();
      showToast('Signed in to QuickDrop Command Center');
      await refreshAll();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('product-image-file').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const input = document.querySelector('#product-cms-form input[name="imageUrl"]');
      await uploadImageFile(file, input);
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('banner-image-file').addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const input = document.querySelector('#banner-cms-form input[name="imageUrl"]');
      await uploadImageFile(file, input);
    } catch (err) {
      showToast(err.message);
    }
  });

  const storeDialog = document.getElementById('store-cms-dialog');
  document
    .getElementById('open-store-dialog-btn')
    .addEventListener('click', () => storeDialog.showModal());
  document
    .getElementById('cancel-store-dialog')
    .addEventListener('click', () => storeDialog.close());
  document.getElementById('store-cms-form').addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await api('/api/cms/stores', {
      method: 'POST',
      body: JSON.stringify({
        id: fd.get('id'),
        name: fd.get('name'),
        city: fd.get('city'),
        pincode: fd.get('pincode'),
        etaMins: Number(fd.get('etaMins') || 10),
        surgeFee: Number(fd.get('surgeFee') || 0),
        surgeReason: String(fd.get('surgeReason') || '').trim() || null,
        isOpen: true,
      }),
    });
    storeDialog.close();
    e.target.reset();
    showToast('Dark store saved');
    await refreshAll();
  });

  document
    .getElementById('refresh-all-btn')
    .addEventListener('click', () => refreshAll());

  updateAuthUi();
  loadHealth().catch(() => {});
  if (state.adminToken) {
    connectAdminSse();
    refreshAll().catch(err => showToast(err.message));
  } else {
    loginDialog.showModal();
  }
});

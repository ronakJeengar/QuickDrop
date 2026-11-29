const STAGE_FLOW = [
  'confirmed',
  'packing',
  'assigned',
  'out_for_delivery',
  'delivered',
];

const state = {
  activeStage: 'all',
  orderSearch: '',
  categories: [],
};

function showToast(msg) {
  const el = document.getElementById('toast-bar');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(window.__qdToastTimer);
  window.__qdToastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) {
    return null;
  }
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.message || 'API error');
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
  document.getElementById('kpi-live').textContent = String(data.liveOrders);
  document.getElementById('kpi-tickets').textContent = String(data.openTickets);
  document.getElementById('kpi-lowstock').textContent = String(
    data.lowStockProducts,
  );
}

async function loadOrders() {
  const params = new URLSearchParams();
  params.set('stage', state.activeStage);
  if (state.orderSearch.trim()) {
    params.set('q', state.orderSearch.trim());
  }
  const { data } = await api(`/api/crm/orders?${params.toString()}`);
  const tbody = document.getElementById('orders-tbody');
  tbody.innerHTML = data
    .map(order => {
      const idx = STAGE_FLOW.indexOf(order.stage);
      const nextStage =
        idx >= 0 && idx < STAGE_FLOW.length - 1 ? STAGE_FLOW[idx + 1] : null;
      return `
        <tr>
          <th>${order.orderNumber}</th>
          <td>${order.customerName}<br><small>${order.customerPhone}</small></td>
          <td>${order.hubName}</td>
          <td>₹${order.grandTotal} (${order.paymentMethod.toUpperCase()})</td>
          <td>${order.riderName} · ${order.etaMins}m</td>
          <td><span class="stage-badge ${order.stage}">${order.stage.replaceAll('_', ' ')}</span></td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm" data-view-order="${order.id}">Manage</button>
            ${
              nextStage
                ? `<button type="button" class="btn btn-primary btn-sm" data-advance-order="${order.id}" data-next-stage="${nextStage}">→ ${nextStage.replaceAll('_', ' ')}</button>`
                : ''
            }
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
        `<li>${i.quantity}x ${i.name} (${i.variantLabel}) — ₹${i.price * i.quantity}</li>`,
    )
    .join('');

  const msgsHtml = (order.messages || [])
    .map(m => `<li><strong>${m.sender}:</strong> ${m.text}</li>`)
    .join('');

  const body = document.getElementById('order-dialog-body');
  body.innerHTML = `
    <p><strong>Customer:</strong> ${order.customerName} (${order.customerPhone})</p>
    <p><strong>Address:</strong> ${order.addressSummary}</p>
    <p><strong>Items:</strong></p>
    <ul>${itemsHtml}</ul>
    <p><strong>Chat Log:</strong></p>
    <ul>${msgsHtml || '<li>No messages yet</li>'}</ul>
    <form id="crm-order-update-form" class="form-grid">
      <label>
        <span>Rider Name</span>
        <input name="riderName" value="${order.riderName}" required />
      </label>
      <label>
        <span>Stage</span>
        <select name="stage">
          ${[...STAGE_FLOW, 'cancelled']
            .map(
              s =>
                `<option value="${s}" ${order.stage === s ? 'selected' : ''}>${s}</option>`,
            )
            .join('')}
        </select>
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
      await api(`/api/crm/orders/${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          riderName: fd.get('riderName'),
          stage: fd.get('stage'),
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

async function loadCmsData() {
  const [catsRes, prodRes, banRes] = await Promise.all([
    api('/api/cms/categories'),
    api('/api/cms/products'),
    api('/api/cms/banners'),
  ]);
  state.categories = catsRes.data;

  const select = document.getElementById('cms-category-select');
  select.innerHTML = catsRes.data
    .map(c => `<option value="${c.id}">${c.emoji} ${c.name}</option>`)
    .join('');

  document.getElementById('products-tbody').innerHTML = prodRes.data
    .map(p => {
      const variantsText = p.variants
        .map(v => `${v.label}: ₹${v.price}`)
        .join(', ');
      return `
        <tr>
          <th>${p.emoji} ${p.name}<br><small>${p.brand}</small></th>
          <td>${p.categoryId}<br><small>${p.subCategory}</small></td>
          <td>${variantsText}</td>
          <td>${p.stockLeft ?? '∞'}</td>
          <td>${p.isPublished ? 'Published' : 'Hidden'}</td>
          <td>
            <button type="button" class="btn btn-ghost btn-sm" data-restock="${p.id}" data-stock="${(p.stockLeft ?? 0) + 10}">+10 Stock</button>
            <button type="button" class="btn btn-ghost btn-sm" data-toggle-pub="${p.id}" data-pub="${!p.isPublished}">${p.isPublished ? 'Hide' : 'Publish'}</button>
          </td>
        </tr>
      `;
    })
    .join('');

  document.getElementById('categories-list').innerHTML = catsRes.data
    .map(
      c => `<div class="item-card"><span>${c.emoji} <strong>${c.name}</strong></span><small>${c.subCategories.join(', ')}</small></div>`,
    )
    .join('');

  document.getElementById('banners-list').innerHTML = banRes.data
    .map(
      b => `<div class="item-card"><div><strong>${b.emoji} ${b.title}</strong><br><small>${b.eyebrow}</small></div><span class="stage-badge">${b.categoryId}</span></div>`,
    )
    .join('');
}

async function loadCoupons() {
  const { data } = await api('/api/cms/coupons');
  document.getElementById('coupons-tbody').innerHTML = data
    .map(
      c => `
        <tr>
          <th>${c.code}</th>
          <td>${c.title}</td>
          <td>₹${c.minOrder}</td>
          <td>${c.discountType} (${c.discountValue})</td>
          <td>${c.isActive ? 'Active' : 'Paused'}</td>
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
          <th>${u.fullName}</th>
          <td>${u.phone}<br><small>${u.email}</small></td>
          <td>${u.preferredHub || '—'}</td>
          <td>₹${u.walletBalance} · ${u.loyaltyCoins} coins</td>
          <td>${u.orderCount}</td>
          <td>₹${u.totalSpent}</td>
        </tr>
      `,
    )
    .join('');

  document.getElementById('tickets-list').innerHTML = tickRes.data
    .map(
      t => `
        <div class="item-card">
          <div>
            <strong>${t.id} · Order ${t.orderNumber}</strong> (${t.issueType})<br>
            <small>${t.customerName}: ${t.message}</small>
          </div>
          <div>
            ${
              t.status === 'Open'
                ? `<button type="button" class="btn btn-primary btn-sm" data-resolve-ticket="${t.id}">Mark Resolved</button>`
                : `<span class="stage-badge delivered">Resolved</span>`
            }
          </div>
        </div>
      `,
    )
    .join('');
}

async function refreshAll() {
  await Promise.all([
    loadHealth(),
    loadDashboardKpis(),
    loadOrders(),
    loadCmsData(),
    loadCoupons(),
    loadCustomersAndTickets(),
  ]);
}

document.addEventListener('DOMContentLoaded', () => {
  // Navigation tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document
        .querySelectorAll('.tab-btn')
        .forEach(b => b.classList.remove('active'));
      document
        .querySelectorAll('.panel')
        .forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Order filters & search
  document.getElementById('order-stage-filters').addEventListener('click', e => {
    const btn = e.target.closest('[data-stage]');
    if (!btn) return;
    document
      .querySelectorAll('#order-stage-filters .pill')
      .forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    state.activeStage = btn.dataset.stage;
    loadOrders();
  });

  document.getElementById('order-search-input').addEventListener('input', e => {
    state.orderSearch = e.target.value;
    loadOrders();
  });

  // Delegated actions for orders, CMS, tickets
  document.body.addEventListener('click', async e => {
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
    }
  });

  // Product & Coupon modal dialogs
  const productDialog = document.getElementById('product-cms-dialog');
  document
    .getElementById('open-product-dialog-btn')
    .addEventListener('click', () => productDialog.showModal());
  document
    .getElementById('cancel-product-dialog')
    .addEventListener('click', () => productDialog.close());

  document
    .getElementById('product-cms-form')
    .addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = String(fd.get('id')).trim();
      await api('/api/cms/products', {
        method: 'POST',
        body: JSON.stringify({
          id,
          categoryId: fd.get('categoryId'),
          subCategory: fd.get('subCategory'),
          name: fd.get('name'),
          brand: fd.get('brand'),
          emoji: fd.get('emoji') || '📦',
          stockLeft: Number(fd.get('stockLeft') || 0),
          variants: [
            {
              id: `v-${id}`,
              label: fd.get('variantLabel'),
              price: Number(fd.get('price')),
              mrp: Number(fd.get('mrp')),
            },
          ],
        }),
      });
      productDialog.close();
      e.target.reset();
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

  document
    .getElementById('refresh-all-btn')
    .addEventListener('click', () => refreshAll());

  refreshAll().catch(err => showToast(err.message));
});

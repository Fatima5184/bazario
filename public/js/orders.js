document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

if (!isLoggedIn()) {
  document.getElementById('orders-root').innerHTML = `
    <div class="empty">
      <div class="icon">🔐</div>
      <p>Please login to view your orders</p><br>
      <button class="btn-primary" style="width:auto;padding:10px 24px"
        onclick="location.href='login.html'">Login</button>
    </div>`;
} else { load(); }

async function load() {
  const res    = await fetch(`${API}/orders/mine`, { headers: authHeaders() });
  const orders = await res.json();
  const el     = document.getElementById('orders-root');

  if (!orders.length) {
    el.innerHTML = `
      <div class="empty">
        <div class="icon">📦</div>
        <p>You haven't placed any orders yet!</p><br>
        <button class="btn-primary" style="width:auto;padding:10px 24px"
          onclick="location.href='products.html'">Start Shopping</button>
      </div>`;
    return;
  }

  el.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <strong>Order #${o.id.slice(0,8).toUpperCase()}</strong>
          <span style="margin-left:12px;color:var(--muted)">
            ${new Date(o.placedAt).toLocaleDateString('en-IN',
              {day:'numeric',month:'short',year:'numeric'})}
          </span>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <span class="status-badge status-${o.status}">${o.status}</span>
          <strong>${formatPrice(o.total)}</strong>
        </div>
      </div>
      <div style="padding:16px 20px">
        ${o.items.map(item => `
          <div style="display:flex;align-items:center;gap:12px;
            padding:8px 0;border-bottom:1px solid var(--border)">
            <img src="${item.image}" style="width:56px;height:56px;
              object-fit:contain;background:#f9f9f9;border-radius:4px;padding:4px"
              onclick="location.href='product.html?id=${item.productId}'"
              style="cursor:pointer">
            <div style="flex:1">
              <div style="font-size:0.88rem;font-weight:500">${item.name}</div>
              <div style="font-size:0.78rem;color:var(--muted)">
                Qty: ${item.qty} × ${formatPrice(item.price)}
              </div>
            </div>
            <div style="font-weight:700">${formatPrice(item.price * item.qty)}</div>
          </div>`).join('')}
        <div style="margin-top:12px;font-size:0.82rem;color:var(--muted)">
          📍 ${o.address.addr}, ${o.address.city}, ${o.address.state} — ${o.address.pin}
        </div>
        ${o.status === 'Pending' || o.status === 'Shipped'
          ? `<div style="margin-top:12px">
               <div style="display:flex;gap:0;background:var(--bg);
                 border-radius:4px;overflow:hidden;border:1px solid var(--border);
                 max-width:400px">
                 ${['Pending','Shipped','Delivered'].map(s => `
                   <div style="flex:1;padding:6px;text-align:center;font-size:0.72rem;
                     font-weight:600;
                     background:${['Pending','Shipped','Delivered']
                       .indexOf(s) <= ['Pending','Shipped','Delivered']
                       .indexOf(o.status) ? 'var(--primary)' : 'transparent'};
                     color:${['Pending','Shipped','Delivered']
                       .indexOf(s) <= ['Pending','Shipped','Delivered']
                       .indexOf(o.status) ? '#fff' : 'var(--muted)'}">${s}</div>
                 `).join('')}
               </div>
             </div>` : ''}
      </div>
    </div>`).join('');
}
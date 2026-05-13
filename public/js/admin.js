document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

const user = getUser();
if (!user || user.role !== 'admin') {
  document.querySelector('main').innerHTML = `
    <div class="empty">
      <div class="icon">🔐</div>
      <p>Admin access required.</p>
    </div>`;
}

let allOrders = [], allProducts = [], allUsers = [];
let catChart = null, statusChart = null;

async function loadAll() {
  const [stats, products, orders, users] = await Promise.all([
    fetch(`${API}/admin/stats`,    { headers: authHeaders() }).then(r => r.json()),
    fetch(`${API}/admin/products`, { headers: authHeaders() }).then(r => r.json()),
    fetch(`${API}/admin/orders`,   { headers: authHeaders() }).then(r => r.json()),
    fetch(`${API}/admin/users`,    { headers: authHeaders() }).then(r => r.json()),
  ]);

  allOrders = orders; allProducts = products; allUsers = users;

  document.getElementById('last-refresh').textContent =
    'Last updated: ' + new Date().toLocaleTimeString();

  renderStats(stats);
  renderCharts(orders, products);
  renderRecentOrders(orders.slice(0, 5));
  renderProducts(products);
  renderOrders(orders);
  renderUsers(users);
}

function renderStats(s) {
  const cards = [
    { val: s.totalOrders,   key: 'Total Orders',   color: '#2874f0', icon: '🧾' },
    { val: formatPrice(s.revenue), key: 'Revenue', color: '#26a541', icon: '💰' },
    { val: s.totalUsers,    key: 'Total Users',    color: '#ff6161', icon: '👥' },
    { val: s.totalProducts, key: 'Products',       color: '#ff9f00', icon: '📦' },
    { val: s.pendingOrders, key: 'Pending Orders', color: '#9c27b0', icon: '⏳' },
  ];

  document.getElementById('stats-root').innerHTML = cards.map((c,i) => `
    <div class="stat-card" style="border-left-color:${c.color};
      animation-delay:${i*0.08}s">
      <div style="font-size:1.5rem;margin-bottom:4px">${c.icon}</div>
      <div class="val" style="color:${c.color}">${c.val}</div>
      <div class="key">${c.key}</div>
    </div>`).join('');
}

function renderCharts(orders, products) {
  const cats    = [...new Set(products.map(p => p.category))];
  const catRev  = cats.map(cat => {
    const catProds = products.filter(p => p.category === cat);
    return orders.reduce((s, o) =>
      s + o.items.filter(i => catProds.find(p => p.id === i.productId))
                 .reduce((ss, i) => ss + i.price * i.qty, 0), 0);
  });

  if (catChart) catChart.destroy();
  catChart = new Chart(document.getElementById('catChart'), {
    type: 'doughnut',
    data: {
      labels: cats,
      datasets: [{
        data: catRev,
        backgroundColor: ['#2874f0','#26a541','#ff9f00','#ff6161','#9c27b0'],
        borderWidth: 2, borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom', labels: { font: { size: 11 } } } }
    }
  });

  const statuses  = ['Pending','Shipped','Delivered','Cancelled'];
  const statusCnt = statuses.map(s => orders.filter(o => o.status === s).length);

  if (statusChart) statusChart.destroy();
  statusChart = new Chart(document.getElementById('statusChart'), {
    type: 'bar',
    data: {
      labels: statuses,
      datasets: [{
        data: statusCnt,
        backgroundColor: ['#ff9f00','#2874f0','#26a541','#ff6161'],
        borderRadius: 6, borderSkipped: false
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}

function renderRecentOrders(orders) {
  document.getElementById('recent-orders').innerHTML = orders.length
    ? `<table><thead><tr>
        <th>ID</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th>
       </tr></thead><tbody>
        ${orders.map(o => `<tr>
          <td style="font-family:monospace">#${o.id.slice(0,8).toUpperCase()}</td>
          <td>${o.userName}</td>
          <td style="font-weight:700">${formatPrice(o.total)}</td>
          <td><span class="status-badge status-${o.status}">${o.status}</span></td>
          <td style="color:var(--muted)">${new Date(o.placedAt)
            .toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</td>
        </tr>`).join('')}
       </tbody></table>`
    : '<div class="empty"><p>No orders yet</p></div>';
}

function renderProducts(products) {
  document.getElementById('products-tbody').innerHTML = products.map(p => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${p.images[0]}" style="width:40px;height:40px;
            object-fit:contain;background:#f9f9f9;border-radius:4px;padding:2px">
          <div>
            <div style="font-weight:500;font-size:0.85rem">${p.name}</div>
            <div style="font-size:0.75rem;color:var(--muted)">${p.brand}</div>
          </div>
        </div>
      </td>
      <td><span style="background:#e3f2fd;color:#1565c0;padding:3px 8px;
        border-radius:2px;font-size:0.75rem;font-weight:600">${p.category}</span></td>
      <td style="font-weight:700">${formatPrice(p.price)}</td>
      <td>
        <span style="color:${p.stock < 10 ? 'var(--secondary)' : 'var(--success)'};
          font-weight:600">${p.stock}</span>
      </td>
      <td>★ ${p.rating}</td>
      <td style="display:flex;gap:6px">
        <button class="btn-sm btn-delete"
          onclick="deleteProduct('${p.id}','${p.name}')">Delete</button>
      </td>
    </tr>`).join('');
}

function renderOrders(orders) {
  document.getElementById('orders-tbody').innerHTML = orders.map(o => `
    <tr>
      <td style="font-family:monospace;font-size:0.82rem">
        #${o.id.slice(0,8).toUpperCase()}
      </td>
      <td>${o.userName}</td>
      <td style="color:var(--muted);font-size:0.82rem">
        ${o.items.length} item${o.items.length > 1 ? 's' : ''}
      </td>
      <td style="font-weight:700">${formatPrice(o.total)}</td>
      <td style="color:var(--muted);font-size:0.82rem">
        ${new Date(o.placedAt).toLocaleDateString('en-IN',
          {day:'numeric',month:'short',year:'numeric'})}
      </td>
      <td>
        <select onchange="updateStatus('${o.id}', this.value)"
          style="padding:5px 8px;border:1px solid var(--border);
          border-radius:4px;font-family:inherit;font-size:0.82rem;
          background:var(--white);cursor:pointer">
          ${['Pending','Shipped','Delivered','Cancelled'].map(s =>
            `<option value="${s}" ${o.status===s?'selected':''}>${s}</option>`
          ).join('')}
        </select>
      </td>
    </tr>`).join('');
}

function renderUsers(users) {
  document.getElementById('users-tbody').innerHTML = users.map(u => `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:32px;height:32px;background:var(--primary);
            color:#fff;border-radius:50%;display:flex;align-items:center;
            justify-content:center;font-weight:700;font-size:0.85rem">
            ${u.name[0].toUpperCase()}
          </div>
          ${u.name}
        </div>
      </td>
      <td style="color:var(--muted)">${u.email}</td>
      <td><span style="background:${u.role==='admin'?'#e8f5e9':'#f5f5f5'};
        color:${u.role==='admin'?'#2e7d32':'var(--muted)'};
        padding:3px 8px;border-radius:2px;font-size:0.75rem;font-weight:700">
        ${u.role.toUpperCase()}</span></td>
      <td style="color:var(--muted);font-size:0.82rem">
        ${new Date(u.createdAt).toLocaleDateString('en-IN',
          {day:'numeric',month:'short',year:'numeric'})}
      </td>
      <td style="color:var(--muted)">${(u.wishlist||[]).length} items</td>
    </tr>`).join('');
}

function switchTab(tab) {
  ['overview','products','orders','users'].forEach(t => {
    document.getElementById(`tab-${t}`).style.display = t === tab ? 'block' : 'none';
    document.getElementById(`t-${t}`).className =
      t === tab ? 'tab-btn active' : 'tab-btn';
  });
}

function showAddProduct() {
  const f = document.getElementById('add-product-form');
  f.style.display = f.style.display === 'none' ? 'block' : 'none';
}

async function submitProduct() {
  const name  = document.getElementById('p-name').value.trim();
  const price = document.getElementById('p-price').value;
  const orig  = document.getElementById('p-orig').value;
  const cat   = document.getElementById('p-cat').value;
  const brand = document.getElementById('p-brand').value.trim();
  const stock = document.getElementById('p-stock').value;
  const desc  = document.getElementById('p-desc').value.trim();

  if (!name || !price || !brand) { toast('Fill required fields', 'error'); return; }

  const res = await fetch(`${API}/admin/products`, {
    method:  'POST',
    headers: authHeaders(),
    body:    JSON.stringify({
      name, price: +price, originalPrice: +(orig||price),
      category: cat, brand, stock: +(stock||0),
      description: desc, rating: 0, reviews: 0,
      images: [`https://placehold.co/400x400?text=${encodeURIComponent(name)}`],
      tags: [cat.toLowerCase()]
    })
  });

  if (res.ok) {
    toast('Product added! ✅');
    document.getElementById('add-product-form').style.display = 'none';
    loadAll();
  } else { toast('Failed to add product', 'error'); }
}

async function deleteProduct(id, name) {
  if (!confirm(`Delete "${name}"?`)) return;
  await fetch(`${API}/admin/products/${id}`, {
    method: 'DELETE', headers: authHeaders()
  });
  toast('Product deleted');
  loadAll();
}

async function updateStatus(id, status) {
  await fetch(`${API}/admin/orders/${id}`, {
    method:  'PUT',
    headers: authHeaders(),
    body:    JSON.stringify({ status })
  });
  toast(`Order updated to ${status} ✅`);
  loadAll();
}

loadAll();
setInterval(loadAll, 30000);
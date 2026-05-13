document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

if (!isLoggedIn()) {
  location.href = 'login.html';
}

let userData = null;

async function loadProfile() {
  const res  = await fetch(`${API}/auth/me`, { headers: authHeaders() });
  userData   = await res.json();

  document.getElementById('avatar-letter').textContent  = userData.name[0].toUpperCase();
  document.getElementById('profile-name').textContent   = userData.name;
  document.getElementById('profile-email').textContent  = userData.email;
  document.getElementById('edit-name').value            = userData.name;
  document.getElementById('edit-phone').value           = userData.phone  || '';
  document.getElementById('edit-email').value           = userData.email;
  document.getElementById('edit-since').value           =
    new Date(userData.createdAt).toLocaleDateString('en-IN',
      { day:'numeric', month:'long', year:'numeric' });

  renderAddresses();
  loadOrders();
  loadWishlist();
}

function showSection(sec) {
  ['info','addr','orders','wish'].forEach(s => {
    document.getElementById(`sec-${s}`).style.display = s === sec ? 'block' : 'none';
    const btn = document.getElementById(`m-${s}`);
    if (btn) btn.className = s === sec
      ? 'profile-menu-btn active'
      : 'profile-menu-btn';
  });
}

async function saveProfile() {
  const name  = document.getElementById('edit-name').value.trim();
  const phone = document.getElementById('edit-phone').value.trim();
  const msg   = document.getElementById('profile-msg');

  if (!name) { msg.style.color = 'var(--secondary)'; msg.textContent = 'Name cannot be empty'; return; }

  const res = await fetch(`${API}/users/profile`, {
    method:  'PUT',
    headers: authHeaders(),
    body:    JSON.stringify({ name, phone })
  });

  if (res.ok) {
    const updated = await res.json();
    const user    = getUser();
    setAuth(getToken(), { ...user, name: updated.name });
    document.getElementById('profile-name').textContent  = updated.name;
    document.getElementById('avatar-letter').textContent = updated.name[0].toUpperCase();
    msg.style.color  = 'var(--success)';
    msg.textContent  = '✅ Profile updated!';
    toast('Profile saved!');
    setTimeout(() => msg.textContent = '', 3000);
  } else {
    msg.style.color = 'var(--secondary)';
    msg.textContent = '❌ Failed to update profile';
  }
}

function renderAddresses() {
  const list = document.getElementById('addr-list');
  const addrs = userData.addresses || [];

  if (!addrs.length) {
    list.innerHTML = `<div class="empty"><p>No saved addresses yet</p></div>`;
    return;
  }

  list.innerHTML = addrs.map((a, i) => `
    <div style="background:var(--white);border-radius:4px;
      box-shadow:0 2px 8px rgba(0,0,0,0.1);padding:16px 20px;
      margin-bottom:12px;display:flex;justify-content:space-between;align-items:start">
      <div>
        <div style="font-weight:600;margin-bottom:4px">${a.name} · ${a.phone}</div>
        <div style="font-size:0.88rem;color:var(--muted);line-height:1.6">
          ${a.addr}, ${a.city}, ${a.state} — ${a.pin}
        </div>
      </div>
      <button onclick="removeAddress(${i})"
        style="background:none;border:none;color:var(--secondary);
        cursor:pointer;font-size:0.82rem;font-weight:600">Remove</button>
    </div>`).join('');
}

async function addAddress() {
  const name  = document.getElementById('a-name').value.trim();
  const phone = document.getElementById('a-phone').value.trim();
  const addr  = document.getElementById('a-addr').value.trim();
  const city  = document.getElementById('a-city').value.trim();
  const state = document.getElementById('a-state').value.trim();
  const pin   = document.getElementById('a-pin').value.trim();

  if (!name || !addr || !city || !pin) {
    toast('Please fill all address fields', 'error'); return;
  }

  const newAddr   = { name, phone, addr, city, state, pin };
  const addresses = [...(userData.addresses || []), newAddr];

  const res = await fetch(`${API}/users/profile`, {
    method:  'PUT',
    headers: authHeaders(),
    body:    JSON.stringify({ addresses })
  });

  if (res.ok) {
    userData = await res.json();
    toast('Address saved! 📍');
    ['a-name','a-phone','a-addr','a-city','a-state','a-pin']
      .forEach(id => document.getElementById(id).value = '');
    renderAddresses();
  } else { toast('Failed to save address', 'error'); }
}

async function removeAddress(idx) {
  const addresses = [...(userData.addresses || [])];
  addresses.splice(idx, 1);

  const res = await fetch(`${API}/users/profile`, {
    method:  'PUT',
    headers: authHeaders(),
    body:    JSON.stringify({ addresses })
  });

  if (res.ok) {
    userData = await res.json();
    toast('Address removed');
    renderAddresses();
  }
}

async function loadOrders() {
  const orders = await fetch(`${API}/orders/mine`, { headers: authHeaders() })
    .then(r => r.json());
  const el = document.getElementById('profile-orders');

  if (!orders.length) {
    el.innerHTML = `<div class="empty">
      <div class="icon">📦</div><p>No orders yet</p><br>
      <button class="btn-primary" style="width:auto;padding:10px 24px"
        onclick="location.href='products.html'">Start Shopping</button>
    </div>`;
    return;
  }

  el.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <strong>#${o.id.slice(0,8).toUpperCase()}</strong>
          <span style="margin-left:10px;color:var(--muted)">
            ${new Date(o.placedAt).toLocaleDateString('en-IN',
              {day:'numeric',month:'short',year:'numeric'})}
          </span>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="status-badge status-${o.status}">${o.status}</span>
          <strong>${formatPrice(o.total)}</strong>
        </div>
      </div>
      <div style="padding:12px 20px;display:flex;gap:10px;flex-wrap:wrap">
        ${o.items.map(item => `
          <img src="${item.image}" title="${item.name}"
            style="width:50px;height:50px;object-fit:contain;
            background:#f9f9f9;border-radius:4px;padding:3px;
            cursor:pointer"
            onclick="location.href='product.html?id=${item.productId}'">`
        ).join('')}
        <div style="display:flex;align-items:center;margin-left:auto">
          <button onclick="location.href='orders.html'"
            style="background:none;border:1px solid var(--primary);
            color:var(--primary);padding:6px 14px;border-radius:4px;
            cursor:pointer;font-family:inherit;font-size:0.82rem;font-weight:600">
            View Details
          </button>
        </div>
      </div>
    </div>`).join('');
}

async function loadWishlist() {
  const wish     = JSON.parse(localStorage.getItem('baz_wish') || '[]');
  const products = await fetch(`${API}/products`).then(r => r.json());
  const wishlisted = products.filter(p => wish.includes(p.id));
  const el = document.getElementById('profile-wish');

  if (!wishlisted.length) {
    el.innerHTML = `<div class="empty">
      <div class="icon">❤️</div><p>Your wishlist is empty</p><br>
      <button class="btn-primary" style="width:auto;padding:10px 24px"
        onclick="location.href='products.html'">Explore Products</button>
    </div>`;
    return;
  }

  el.innerHTML = `<div class="product-grid">
    ${wishlisted.map(p => {
      const disc = discount(p.originalPrice, p.price);
      return `
        <div class="product-card" onclick="location.href='product.html?id=${p.id}'">
          ${disc ? `<div class="badge">${disc}% OFF</div>` : ''}
          <img src="${p.images[0]}" alt="${p.name}">
          <div class="info">
            <div class="name">${p.name}</div>
            <div>
              <span class="price">${formatPrice(p.price)}</span>
              ${p.originalPrice > p.price
                ? `<span class="original">${formatPrice(p.originalPrice)}</span>`
                : ''}
            </div>
            <div class="rating">★ ${p.rating}</div>
            <button onclick="event.stopPropagation();addToCart('${p.id}',1)"
              style="width:100%;margin-top:8px;background:var(--primary);
              color:#fff;border:none;padding:7px;border-radius:4px;
              cursor:pointer;font-family:inherit;font-weight:600;font-size:0.82rem">
              🛒 Add to Cart
            </button>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}

loadProfile();
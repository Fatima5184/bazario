document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

let products = [];

async function load() {
  const cart = getCart();
  const ids  = Object.keys(cart);

  if (!ids.length) {
    document.getElementById('cart-root').innerHTML = `
      <div class="empty">
        <div class="icon">🛒</div>
        <p>Your cart is empty!</p>
        <br>
        <button class="btn-primary" style="width:auto;padding:10px 28px"
          onclick="location.href='products.html'">
          Start Shopping
        </button>
      </div>`;
    return;
  }

  products = await fetch(`${API}/products`).then(r => r.json());
  renderCart();
}

function renderCart() {
  const cart     = getCart();
  const ids      = Object.keys(cart);
  const inCart   = products.filter(p => ids.includes(p.id));
  const subtotal = inCart.reduce((s,p) => s + p.price * cart[p.id], 0);
  const saved    = inCart.reduce((s,p) => s + (p.originalPrice - p.price) * cart[p.id], 0);
  const delivery = subtotal > 500 ? 0 : 40;
  const total    = subtotal + delivery;
  const count    = ids.length;

  document.getElementById('cart-title-count').textContent = `(${count} item${count>1?'s':''})`;

  document.getElementById('cart-root').innerHTML = `
    <div class="cart-layout">
      <div>
        <div class="cart-items">
          <div style="padding:14px 20px;background:#e8f5e9;font-size:0.82rem;
            color:var(--success);font-weight:600;border-bottom:1px solid var(--border)">
            ${delivery === 0 ? '✓ FREE delivery on this order!' :
              `Add items worth ${formatPrice(500 - subtotal)} more for FREE delivery`}
          </div>
          ${inCart.map(p => cartItem(p, cart[p.id])).join('')}
        </div>
      </div>
      <div>
        <div class="order-summary">
          <div style="font-weight:700;font-size:1rem;
            margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border)">
            Price Details
          </div>
          <div class="summary-row">
            <span>Price (${count} items)</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Discount</span>
            <span style="color:var(--success)">− ${formatPrice(saved)}</span>
          </div>
          <div class="summary-row">
            <span>Delivery</span>
            <span style="color:var(--success)">
              ${delivery === 0 ? 'FREE' : formatPrice(delivery)}
            </span>
          </div>
          <div class="summary-total">
            <span>Total Amount</span>
            <span>${formatPrice(total)}</span>
          </div>
          ${saved > 0 ? `
          <div style="color:var(--success);font-size:0.82rem;
            font-weight:600;margin-bottom:12px">
            You save ${formatPrice(saved)} on this order 🎉
          </div>` : ''}
          <button class="checkout-btn"
            onclick="location.href='checkout.html'">
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>`;
}

function cartItem(p, qty) {
  const disc = discount(p.originalPrice, p.price);
  return `
    <div class="cart-item" id="ci-${p.id}">
      <img src="${p.images[0]}" alt="${p.name}"
        onclick="location.href='product.html?id=${p.id}'" style="cursor:pointer">
      <div class="cart-item-info">
        <div class="cart-item-name"
          onclick="location.href='product.html?id=${p.id}'"
          style="cursor:pointer">${p.name}</div>
        <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px">${p.brand}</div>
        <div class="cart-item-price">
          ${formatPrice(p.price)}
          ${p.originalPrice > p.price
            ? `<span style="font-size:0.78rem;color:var(--muted);
                text-decoration:line-through;margin-left:6px">
                ${formatPrice(p.originalPrice)}
              </span>
              <span style="font-size:0.78rem;color:var(--success);
                font-weight:600;margin-left:4px">${disc}% off</span>`
            : ''}
        </div>
        <div class="cart-qty">
          <button onclick="changeQty('${p.id}', -1)">−</button>
          <span style="font-weight:600;min-width:24px;text-align:center">${qty}</span>
          <button onclick="changeQty('${p.id}', 1)">+</button>
          <button class="remove-btn" onclick="removeItem('${p.id}')">Remove</button>
        </div>
      </div>
    </div>`;
}

function changeQty(pid, delta) {
  const cart = getCart();
  cart[pid]  = (cart[pid] || 1) + delta;
  if (cart[pid] <= 0) { delete cart[pid]; }
  saveCart(cart);
  if (!Object.keys(cart).length) { load(); return; }
  renderCart();
}

function removeItem(pid) {
  const cart = getCart();
  delete cart[pid];
  saveCart(cart);
  toast('Item removed from cart');
  if (!Object.keys(cart).length) { load(); return; }
  renderCart();
}

load();
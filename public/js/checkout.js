document.getElementById('nav-root').innerHTML = makeNavbar('');
updateCartCount();

if (!isLoggedIn()) {
  toast('Please login to checkout', 'error');
  setTimeout(() => location.href = 'login.html', 1000);
}

let savedAddress = {};
let allProducts  = [];

document.querySelectorAll('input[name="pay"]').forEach(r => {
  r.addEventListener('change', () => {
    document.getElementById('upi-fields').style.display  =
      r.value === 'upi'  ? 'block' : 'none';
    document.getElementById('card-fields').style.display =
      r.value === 'card' ? 'block' : 'none';
  });
});

async function loadSidebar() {
  const cart = getCart();
  allProducts = await fetch(`${API}/products`).then(r => r.json());
  const inCart = allProducts.filter(p => cart[p.id]);
  const total  = inCart.reduce((s,p) => s + p.price * cart[p.id], 0);
  const delivery = total > 500 ? 0 : 40;

  document.getElementById('checkout-items').innerHTML =
    inCart.map(p => `
      <div style="display:flex;justify-content:space-between;
        font-size:0.82rem;padding:6px 0;border-bottom:1px solid var(--border)">
        <span>${p.name} × ${cart[p.id]}</span>
        <span style="font-weight:600">${formatPrice(p.price * cart[p.id])}</span>
      </div>`).join('') +
    `<div style="display:flex;justify-content:space-between;
      font-size:0.82rem;padding:6px 0;color:var(--success)">
      <span>Delivery</span>
      <span>${delivery === 0 ? 'FREE' : formatPrice(delivery)}</span>
    </div>`;

  document.getElementById('checkout-total').textContent =
    formatPrice(total + delivery);
}

function setStep(n) {
  [1,2,3].forEach(i => {
    document.getElementById(`step${i}`).style.display = i === n ? 'block' : 'none';
    const ind = document.getElementById(`step${i}-ind`);
    ind.className = i < n ? 'step done' : i === n ? 'step active' : 'step';
  });
}

function goStep1() { setStep(1); }

function goStep2() {
  const name  = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const addr  = document.getElementById('addr').value.trim();
  const city  = document.getElementById('city').value.trim();
  const state = document.getElementById('state').value.trim();
  const pin   = document.getElementById('pin').value.trim();

  if (!name || !phone || !addr || !city || !state || !pin) {
    toast('Please fill all address fields', 'error'); return;
  }
  if (phone.length < 10) { toast('Enter valid phone number', 'error'); return; }
  if (pin.length !== 6)  { toast('Enter valid 6-digit pincode', 'error'); return; }

  savedAddress = { name, phone, addr, city, state, pin };
  setStep(2);
}

function goStep3() {
  const cart   = getCart();
  const inCart = allProducts.filter(p => cart[p.id]);
  const total  = inCart.reduce((s,p) => s + p.price * cart[p.id], 0);
  const pay    = document.querySelector('input[name="pay"]:checked').value;
  const payLabel = { cod:'Cash on Delivery', upi:'UPI Payment', card:'Card Payment' };

  document.getElementById('confirm-address').innerHTML = `
    <strong>📍 Deliver to:</strong><br>
    ${savedAddress.name} · ${savedAddress.phone}<br>
    ${savedAddress.addr}, ${savedAddress.city},
    ${savedAddress.state} — ${savedAddress.pin}<br>
    <strong style="margin-top:6px;display:block">
      💳 Payment: ${payLabel[pay]}
    </strong>`;

  document.getElementById('confirm-items').innerHTML =
    inCart.map(p => `
      <div style="display:flex;align-items:center;gap:12px;
        padding:10px 0;border-bottom:1px solid var(--border)">
        <img src="${p.images[0]}" style="width:50px;height:50px;
          object-fit:contain;background:#f9f9f9;border-radius:4px;padding:4px">
        <div style="flex:1">
          <div style="font-size:0.85rem;font-weight:500">${p.name}</div>
          <div style="font-size:0.78rem;color:var(--muted)">
            Qty: ${cart[p.id]} × ${formatPrice(p.price)}
          </div>
        </div>
        <div style="font-weight:700">${formatPrice(p.price * cart[p.id])}</div>
      </div>`).join('');

  setStep(3);
}

async function placeOrder() {
  if (!isLoggedIn()) { location.href = 'login.html'; return; }
  const cart   = getCart();
  const inCart = allProducts.filter(p => cart[p.id]);
  const items  = inCart.map(p => ({
    productId: p.id, name: p.name,
    price: p.price, qty: cart[p.id],
    image: p.images[0]
  }));
  const total = inCart.reduce((s,p) => s + p.price * cart[p.id], 0);

  const res = await fetch(`${API}/orders`, {
    method:  'POST',
    headers: authHeaders(),
    body:    JSON.stringify({ items, address: savedAddress, total })
  });

  if (res.ok) {
    saveCart({});
    document.getElementById('step3').innerHTML = `
      <div style="text-align:center;padding:32px 0">
        <div style="font-size:4rem;margin-bottom:16px">🎉</div>
        <h2 style="color:var(--success);margin-bottom:8px">Order Placed!</h2>
        <p style="color:var(--muted);margin-bottom:24px">
          Thank you for shopping with Bazario!<br>
          Your order is confirmed and will be delivered soon.
        </p>
        <button class="btn-primary" style="width:auto;padding:10px 28px"
          onclick="location.href='orders.html'">
          Track My Orders →
        </button>
      </div>`;
  } else {
    toast('Failed to place order. Try again.', 'error');
  }
}

loadSidebar();
setStep(1);
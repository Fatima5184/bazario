document.getElementById('nav-root').innerHTML = makeNavbar('');
if (isLoggedIn()) location.href = 'index.html';

function showTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('login-form').style.display    = isLogin ? 'block' : 'none';
  document.getElementById('register-form').style.display = isLogin ? 'none'  : 'block';
  document.getElementById('tab-login').style.background  = isLogin ? 'var(--primary)' : '#fff';
  document.getElementById('tab-login').style.color       = isLogin ? '#fff' : 'var(--muted)';
  document.getElementById('tab-reg').style.background    = isLogin ? '#fff' : 'var(--primary)';
  document.getElementById('tab-reg').style.color         = isLogin ? 'var(--muted)' : '#fff';
}

async function doLogin() {
  const email    = document.getElementById('l-email').value.trim();
  const password = document.getElementById('l-pass').value;
  const msg      = document.getElementById('login-msg');
  if (!email || !password) { msg.textContent = 'Please fill all fields'; return; }

  const res  = await fetch(`${API}/auth/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email, password })
  });
  const data = await res.json();

  if (res.ok) {
    setAuth(data.token, data.user);
    toast('Welcome back, ' + data.user.name + '! 👋');
    setTimeout(() => location.href = 'index.html', 800);
  } else {
    msg.textContent = data.error || 'Login failed';
  }
}

async function doRegister() {
  const name     = document.getElementById('r-name').value.trim();
  const email    = document.getElementById('r-email').value.trim();
  const password = document.getElementById('r-pass').value;
  const msg      = document.getElementById('reg-msg');
  if (!name || !email || !password) { msg.textContent = 'Please fill all fields'; return; }
  if (password.length < 6) { msg.textContent = 'Password must be 6+ characters'; return; }

  const res  = await fetch(`${API}/auth/register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ name, email, password })
  });
  const data = await res.json();

  if (res.ok) {
    setAuth(data.token, data.user);
    toast('Account created! Welcome to Bazario 🎉');
    setTimeout(() => location.href = 'index.html', 800);
  } else {
    msg.textContent = data.error || 'Registration failed';
  }
}

document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const isLogin = document.getElementById('login-form').style.display !== 'none';
    if (isLogin) doLogin(); else doRegister();
  }
});
const navbar = document.getElementById('navbar');
const authBtn = document.getElementById('authBtn');
const profileLink = document.getElementById('profileLink');
const authModal = document.getElementById('authModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const authSlider = document.getElementById('authSlider');

const showRegisterBtn = document.getElementById('showRegisterBtn');
const showLoginBtn = document.getElementById('showLoginBtn');

const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginStatus = document.getElementById('loginStatus');
const registerStatus = document.getElementById('registerStatus');

// 1. Sticky Scroll Glow Effect
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

// 2. Update Header Auth UI
function updateAuthUI() {
  const savedUser = localStorage.getItem('loggedInUser');
  if (savedUser) {
    authBtn.textContent = 'Logout';
    authBtn.classList.add('logged-in');
    profileLink.textContent = `Profile (${savedUser})`;
  } else {
    authBtn.textContent = 'Login';
    authBtn.classList.remove('logged-in');
    profileLink.textContent = 'Profile';
  }
}

// 3. Open Modal or Logout
authBtn.addEventListener('click', () => {
  const savedUser = localStorage.getItem('loggedInUser');
  if (savedUser) {
    localStorage.removeItem('loggedInUser');
    updateAuthUI();
  } else {
    authSlider.classList.remove('slide-register');
    loginStatus.textContent = '';
    registerStatus.textContent = '';
    authModal.classList.add('open');
    authModal.setAttribute('aria-hidden', 'false');
    document.getElementById('loginIdentifier').focus();
  }
});

// 4. Slide Left to Registration Form / Slide Back to Login
showRegisterBtn.addEventListener('click', () => {
  loginStatus.textContent = '';
  authSlider.classList.add('slide-register');
  document.getElementById('regUsername').focus();
});

showLoginBtn.addEventListener('click', () => {
  registerStatus.textContent = '';
  authSlider.classList.remove('slide-register');
  document.getElementById('loginIdentifier').focus();
});

// 5. Close Modal
function closeModal() {
  authModal.classList.remove('open');
  authModal.setAttribute('aria-hidden', 'true');
}

closeModalBtn.addEventListener('click', closeModal);
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && authModal.classList.contains('open')) closeModal();
});

// 6. Submit Login to Vercel Serverless Function (/api/login)
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password = document.getElementById('loginPassword').value;

  loginStatus.classList.remove('error');
  loginStatus.textContent = 'Signing in...';

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Login failed');

    localStorage.setItem('loggedInUser', data.username);
    updateAuthUI();
    loginForm.reset();
    closeModal();
  } catch (err) {
    loginStatus.classList.add('error');
    loginStatus.textContent = err.message;
  }
});

// 7. Submit Registration to Vercel Serverless Function (/api/register)
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;

  registerStatus.classList.remove('error');
  registerStatus.textContent = 'Creating account...';

  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });
    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Registration failed');

    registerStatus.textContent = 'Account created! Sliding to login...';
    registerForm.reset();

    setTimeout(() => {
      registerStatus.textContent = '';
      authSlider.classList.remove('slide-register');
      document.getElementById('loginIdentifier').value = username;
      document.getElementById('loginPassword').focus();
    }, 900);
  } catch (err) {
    registerStatus.classList.add('error');
    registerStatus.textContent = err.message;
  }
});

updateAuthUI();

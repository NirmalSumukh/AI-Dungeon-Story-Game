// backend/public/js/auth.js
// Front-end helpers for login/register UI in EJS pages.

async function register(evt) {
  evt.preventDefault();
  const username = document.querySelector('#reg_username')?.value;
  const password = document.querySelector('#reg_password')?.value;

  try {
    const data = await window.AIStoryAPI.api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    alert(`Welcome ${data?.user?.username}! Logged in.`);
    window.location.href = '/';
  } catch (err) {
    alert(err.message);
  }
}

async function login(evt) {
  evt.preventDefault();
  const username = document.querySelector('#login_username')?.value;
  const password = document.querySelector('#login_password')?.value;

  try {
    const data = await window.AIStoryAPI.api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    alert(`Welcome back ${data?.user?.username}!`);
    window.location.href = '/';
  } catch (err) {
    alert(err.message);
  }
}

async function logout() {
  try {
    await window.AIStoryAPI.api('/api/auth/logout', { method: 'POST' });
    alert('Logged out.');
    window.location.href = '/';
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const regForm = document.querySelector('#registerForm');
  const loginForm = document.querySelector('#loginForm');
  const logoutBtn = document.querySelector('#logoutBtn');

  if (regForm) regForm.addEventListener('submit', register);
  if (loginForm) loginForm.addEventListener('submit', login);
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});

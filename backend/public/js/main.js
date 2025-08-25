// backend/public/js/main.js
// Shared client helpers for AJAX calls and UI utilities.

async function api(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed: ${res.status}`);
  }
  return data;
}

// Export to global scope for simple usage in EJS pages
window.AIStoryAPI = {
  api
};

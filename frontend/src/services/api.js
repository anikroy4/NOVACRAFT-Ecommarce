const DEFAULT_RENDER_API = 'https://novacraft-ecommarce.onrender.com/api';

function resolveApiBase() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (raw) {
    return raw.endsWith('/api') ? raw : `${raw}/api`;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1';
    const isRender = host.endsWith('.onrender.com');
    if (isLocal || isRender) {
      return '/api';
    }
  }
  return DEFAULT_RENDER_API;
}

const API_BASE = resolveApiBase();

let inMemoryAccessToken = localStorage.getItem('novacart_access_token') || null;
let refreshPromise = null;

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
  if (token) {
    localStorage.setItem('novacart_access_token', token);
  } else {
    localStorage.removeItem('novacart_access_token');
  }
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

async function attemptRefresh() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Refresh failed');
        const data = await res.json();
        setAccessToken(data.accessToken);
        return data.accessToken;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, retry = true) {
  const { method = 'GET', body, headers = {} } = options;

  const requestHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (inMemoryAccessToken) {
    requestHeaders.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    // Retry once on transient network hiccup (e.g. Render free-tier cold wake-up)
    if (retry && method === 'GET') {
      await new Promise((r) => setTimeout(r, 1500));
      return apiRequest(path, options, false);
    }
    throw err;
  }

  if ([502, 503, 504].includes(res.status) && retry && method === 'GET') {
    await new Promise((r) => setTimeout(r, 1500));
    return apiRequest(path, options, false);
  }

  if (res.status === 401 && retry && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const newToken = await attemptRefresh();
    if (newToken) {
      return apiRequest(path, options, false);
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

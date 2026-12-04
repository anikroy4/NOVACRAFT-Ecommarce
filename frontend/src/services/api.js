function normalizeApiBase(raw) {
  const trimmed = (raw || '/api').trim().replace(/\/+$/, '');
  if (!trimmed) return '/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL);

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

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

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

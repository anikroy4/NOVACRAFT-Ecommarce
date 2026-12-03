// Modern Web Guidance color-scheme manager:
// Uses <meta name="color-scheme"> ("light dark" | "light" | "dark") reflected into CSS `color-scheme`
// so `light-dark()` tokens and native browser UI stay in sync without FOUC or JS-only classes.

const STORAGE_KEY = 'color-scheme';

function getMeta() {
  return document.querySelector('meta[name="color-scheme"]');
}

export function getStoredScheme() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getSystemScheme() {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getEffectiveScheme() {
  return getStoredScheme() ?? getSystemScheme();
}

export function applyColorScheme(value) {
  const meta = getMeta();
  const next = value === 'light' || value === 'dark' ? value : null;

  try {
    if (next) localStorage.setItem(STORAGE_KEY, next);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Still apply even when storage is blocked
  }

  if (meta) {
    meta.content = next ?? 'light dark';
  }
  return next ?? 'light dark';
}

// Two-state toggle rule from Modern Web Guidance:
// Target = opposite of currently rendered scheme. If target matches OS preference, clear stored override.
export function toggleColorScheme() {
  const currentRendered = getEffectiveScheme();
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();
  return applyColorScheme(target === system ? null : target);
}

export function subscribeColorSchemeSync(onChange) {
  const onStorage = (e) => {
    if (e.key !== STORAGE_KEY) return;
    const meta = getMeta();
    const val = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
    if (meta) meta.content = val ?? 'light dark';
    onChange?.(getEffectiveScheme(), val ?? 'system');
  };

  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onMedia = () => {
    onChange?.(getEffectiveScheme(), getStoredScheme() ?? 'system');
  };

  window.addEventListener('storage', onStorage);
  media.addEventListener('change', onMedia);
  return () => {
    window.removeEventListener('storage', onStorage);
    media.removeEventListener('change', onMedia);
  };
}

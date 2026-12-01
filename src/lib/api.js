// ── Token storage ──────────────────────────────────────────────────────────────

const TOKEN_KEY = 'share_jwt';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ── Core fetch ─────────────────────────────────────────────────────────────────

const BASE = process.env.NEXT_PUBLIC_WP_API;

async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers,
    ...options,
    // Caller-supplied headers win, but always keep Authorization if we have a token.
    ...(options.headers
      ? { headers: { ...headers, ...options.headers } }
      : {}),
  });

  if (res.status === 401) {
    // JWT expired or invalid — clear it and redirect to login.
    clearToken();
    if (typeof window !== 'undefined') {
      window.location.replace('/login');
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `API error ${res.status}`);
  }
  return res.json();
}

// ── Auth ───────────────────────────────────────────────────────────────────────

/**
 * Request a magic-link email.
 * @param {string} email
 */
export async function requestMagicLink(email) {
  // /auth/register creates the user if needed, then sends the magic link.
  // /auth/request-link only works for existing users (silent no-op otherwise).
  return apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/**
 * Exchange a one-time token from the magic-link URL for a JWT.
 * Automatically stores the JWT in localStorage.
 * @param {string} token
 */
export async function verifyMagicLink(token) {
  // WP endpoint is GET /auth/verify?token=xxx (not POST)
  const data = await apiFetch(`/auth/verify?token=${encodeURIComponent(token)}`);
  if (data.token) setToken(data.token);
  return data;
}

/**
 * Fetch the currently authenticated donor's profile.
 */
export async function getMe() {
  return apiFetch('/auth/me');
}

// ── Projects ───────────────────────────────────────────────────────────────────

export async function getProjects({ page = 1, charityId } = {}) {
  const params = new URLSearchParams({ page });
  if (charityId) params.set('charity_id', charityId);
  return apiFetch(`/projects?${params}`);
}

export async function getProject(id) {
  return apiFetch(`/projects/${id}`);
}

// ── Skip presets ───────────────────────────────────────────────────────────────

/**
 * Returns presets with `label` (string) and `amount_pence` (integer),
 * normalised from the API's `name` and `amount` (£ float) fields.
 */
export async function getSkipPresets() {
  const presets = await apiFetch('/skip-presets');
  return presets.map((p) => ({
    ...p,
    label:        p.label        ?? p.name,
    amount_pence: p.amount_pence ?? Math.round((p.amount ?? 0) * 100),
  }));
}

// ── Donor ──────────────────────────────────────────────────────────────────────

export async function getPot() {
  return apiFetch('/donor/pot');
}

export async function logSkip({ amount_pence, preset_id, note = '' }) {
  return apiFetch('/donor/skip', {
    method: 'POST',
    body: JSON.stringify({ amount_pence, preset_id, note }),
  });
}

export async function createGiveIntent({ project_id, gift_aid = false }) {
  return apiFetch('/donor/give', {
    method: 'POST',
    body: JSON.stringify({ project_id, gift_aid }),
  });
}

export async function declareGiftAid() {
  return apiFetch('/donor/gift-aid', { method: 'POST' });
}

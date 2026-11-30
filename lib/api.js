const BASE = process.env.NEXT_PUBLIC_WP_API;

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `API error ${res.status}`);
  }
  return res.json();
}

export async function getProjects({ page = 1, charityId } = {}) {
  const params = new URLSearchParams({ page });
  if (charityId) params.set('charity_id', charityId);
  return apiFetch(`/projects?${params}`);
}

export async function getProject(id) {
  return apiFetch(`/projects/${id}`);
}

export async function getSkipPresets() {
  return apiFetch('/skip-presets');
}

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

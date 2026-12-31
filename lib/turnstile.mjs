// Canonical Cloudflare Turnstile (2026) bot verification + single-use replay guard ($0.00/mes)
// for Sistema de Gestión Financiera (versionmil — Next.js App Router).

export const BDS_TURNSTILE_SITEKEY = '0x4AAAAAAHKns41bx5gaMih9';
export const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
export const TURNSTILE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Production allowlist ONLY (never include localhost or 127.0.0.1 in production verification)
export const VERSIONMIL_PRODUCTION_HOSTNAMES = Object.freeze([
  'versionmil.vercel.app',
  'constructacr.com',
  'www.constructacr.com',
]);

export function normalizeTurnstileAction(action, fallback = 'financial_entry') {
  const candidate = String(action ?? '').trim();
  return /^[A-Za-z0-9_-]{1,32}$/.test(candidate) ? candidate : fallback;
}

export function getTurnstileWidgetProps(action = 'financial_entry', theme = 'auto') {
  const safeAction = normalizeTurnstileAction(action);
  return {
    className: 'cf-turnstile',
    'data-sitekey': BDS_TURNSTILE_SITEKEY,
    'data-action': safeAction,
    'data-theme': theme,
  };
}

export function createReplayGuard(maxEntries = 2048, ttlMs = 15 * 60 * 1000) {
  const seen = new Map();
  return {
    has(token, now = Date.now()) {
      const exp = seen.get(token);
      if (!exp) return false;
      if (exp < now) {
        seen.delete(token);
        return false;
      }
      return true;
    },
    mark(token, now = Date.now()) {
      if (seen.size >= maxEntries) {
        const oldest = seen.keys().next().value;
        if (oldest !== undefined) seen.delete(oldest);
      }
      seen.set(token, now + ttlMs);
    },
  };
}

const defaultReplayGuard = createReplayGuard();

export async function verifyTurnstileToken({
  token,
  secret,
  expectedAction,
  expectedHostnames = VERSIONMIL_PRODUCTION_HOSTNAMES,
  remoteIp = '',
  replayGuard = defaultReplayGuard,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (typeof secret !== 'string' || !secret.trim()) {
    return { ok: false, status: 500, reason: 'missing_turnstile_secret' };
  }
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return { ok: false, status: 403, reason: 'invalid_token_format' };
  }
  const allowSet = new Set(
    (Array.isArray(expectedHostnames) ? expectedHostnames : String(expectedHostnames).split(','))
      .map((h) => String(h).trim().toLowerCase())
      .filter(Boolean),
  );
  if (allowSet.size === 0) {
    return { ok: false, status: 500, reason: 'empty_hostname_allowlist' };
  }
  if (replayGuard && replayGuard.has(token)) {
    return { ok: false, status: 403, reason: 'token_replayed' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, status: 403, reason: 'siteverify_unreachable' };
  }

  let result;
  try {
    const body = new URLSearchParams({
      secret: secret.trim(),
      response: token,
    });
    if (remoteIp) body.set('remoteip', String(remoteIp));
    const res = await fetchImpl(TURNSTILE_SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body,
    });
    if (!res.ok) {
      return { ok: false, status: 403, reason: `siteverify_http_${res.status}` };
    }
    result = await res.json();
  } catch {
    return { ok: false, status: 403, reason: 'siteverify_unreachable' };
  }

  if (!result || result.success !== true) {
    return {
      ok: false,
      status: 403,
      reason: 'verification_failed',
      errorCodes: Array.isArray(result?.['error-codes']) ? result['error-codes'] : [],
    };
  }
  if (expectedAction && result.action !== expectedAction) {
    return { ok: false, status: 403, reason: 'action_mismatch' };
  }
  const host = String(result.hostname ?? '').trim().toLowerCase();
  if (!allowSet.has(host)) {
    return { ok: false, status: 403, reason: 'hostname_mismatch' };
  }

  if (replayGuard) replayGuard.mark(token);
  return { ok: true, status: 200, hostname: host, action: result.action || expectedAction || '' };
}

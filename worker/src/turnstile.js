const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(env, token, remoteIp) {
  if (!env.TURNSTILE_SECRET) {
    if (env.DRY_RUN === 'true') return { ok: true, skipped: true };
    return { ok: false, reason: 'not_configured' };
  }
  if (!token || typeof token !== 'string' || token.length > 4096) {
    return { ok: false, reason: 'missing_token' };
  }

  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET,
    response: token
  });
  if (remoteIp) body.set('remoteip', remoteIp);

  let response;
  try {
    response = await fetch(VERIFY_URL, {
      method: 'POST',
      body,
      signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(5000) : undefined
    });
  } catch (error) {
    return { ok: false, reason: 'verify_unreachable' };
  }

  if (!response.ok) return { ok: false, reason: 'verify_failed' };
  const data = await response.json();
  if (!data.success) {
    const codes = Array.isArray(data['error-codes']) ? data['error-codes'].join(',') : 'unknown';
    return { ok: false, reason: codes };
  }
  if (env.TURNSTILE_HOSTNAME && data.hostname !== env.TURNSTILE_HOSTNAME) {
    return { ok: false, reason: 'hostname_mismatch' };
  }
  return { ok: true };
}

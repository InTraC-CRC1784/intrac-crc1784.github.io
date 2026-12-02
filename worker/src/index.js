import { GitHubError, createIssue } from './github.js';
import { buildIssue, validateSubmission } from './issue.js';
import { verifyTurnstile } from './turnstile.js';

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
const memoryHits = new Map();

function getAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || 'https://intrac-crc1784.github.io')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function json(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    }
  });
}

function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

async function checkRateLimit(env, ip) {
  const window = Math.floor(Date.now() / RATE_WINDOW_MS);
  const key = `${ip}:${window}`;

  if (env.RATE_LIMIT && typeof env.RATE_LIMIT.get === 'function') {
    const stored = Number(await env.RATE_LIMIT.get(key)) || 0;
    if (stored >= RATE_MAX) return false;
    await env.RATE_LIMIT.put(key, String(stored + 1), { expirationTtl: 900 });
    return true;
  }

  if (memoryHits.size > 5000) memoryHits.clear();
  const stored = memoryHits.get(key) || 0;
  if (stored >= RATE_MAX) return false;
  memoryHits.set(key, stored + 1);
  return true;
}

function parseLabels(env) {
  const labels = String(env.ISSUE_LABELS || 'consulting')
    .split(',')
    .map((label) => label.trim())
    .filter(Boolean);
  return labels.length > 0 ? labels : ['consulting'];
}

async function handle(request, env) {
  const url = new URL(request.url);
  if (url.pathname !== '/' && url.pathname !== '/consulting') {
    return json({ ok: false, error: 'Not found.' }, 404);
  }

  const origin = request.headers.get('Origin') || '';
  const allowedOrigins = getAllowedOrigins(env);
  const originAllowed = !origin || allowedOrigins.includes(origin);
  if (!originAllowed) {
    return json({ ok: false, error: 'Origin not allowed.' }, 403);
  }
  const cors = origin ? corsHeaders(origin) : {};

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== 'POST') {
    return json({ ok: false, error: 'Method not allowed.' }, 405, cors);
  }

  const declaredLength = Number(request.headers.get('Content-Length')) || 0;
  if (declaredLength > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'Request is too large.' }, 413, cors);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ ok: false, error: 'Request is too large.' }, 413, cors);
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (error) {
    return json({ ok: false, error: 'Invalid request.' }, 400, cors);
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return json({ ok: false, error: 'Invalid request.' }, 400, cors);
  }

  const ip = clientIp(request);
  const withinLimit = await checkRateLimit(env, ip);
  if (!withinLimit) {
    return json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' }, 429, cors);
  }

  // Honeypot: accept silently so bots do not learn that they were filtered.
  if (typeof payload.website === 'string' && payload.website.trim() !== '') {
    return json({ ok: true }, 201, cors);
  }

  const result = validateSubmission(payload);
  if (!result.ok) {
    return json({ ok: false, error: 'invalid_request', fields: result.fields }, 400, cors);
  }

  const turnstile = await verifyTurnstile(env, payload.turnstile_token, ip);
  if (!turnstile.ok) {
    return json({
      ok: false,
      error: 'Verification failed. Please reload the page and try again.'
    }, 403, cors);
  }

  const issue = buildIssue(result.values, {
    labels: parseLabels(env),
    site: env.SITE_URL || 'https://intrac-crc1784.github.io/consulting/'
  });

  if (env.DRY_RUN === 'true') {
    return json({ ok: true, dry_run: true, preview: { title: issue.title, body: issue.body } }, 201, cors);
  }

  try {
    const created = await createIssue(env, issue);
    return json({ ok: true, ...created }, 201, cors);
  } catch (error) {
    const status = error instanceof GitHubError ? 502 : 500;
    return json({
      ok: false,
      error: 'Your request could not be created. Please try again later.'
    }, status, cors);
  }
}

export default {
  fetch(request, env) {
    return handle(request, env);
  }
};

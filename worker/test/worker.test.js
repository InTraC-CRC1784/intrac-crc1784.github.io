import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const { default: worker } = await import('../src/index.js');

const env = {
  DRY_RUN: 'true',
  ALLOWED_ORIGINS: 'https://intrac-crc1784.github.io',
  TARGET_OWNER: 'InTraC-CRC1784',
  TARGET_REPO: 'consulting-requests'
};

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.org',
  project: 'A01',
  pis: '',
  modalities: ['scrna-seq'],
  platform: 'intrac-kb',
  question: 'We have a single-cell dataset from murine thrombi and want statistical advice.',
  availability: '1-month',
  meeting: 'munich',
  consent: true
};

function submit(body, { origin = 'https://intrac-crc1784.github.io', ip = '203.0.113.1' } = {}) {
  return worker.fetch(new Request('https://worker.example/consulting', {
    method: 'POST',
    headers: {
      'Origin': origin,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': ip
    },
    body: JSON.stringify(body)
  }), env);
}

test('returns a dry-run preview for a valid submission', async () => {
  const response = await submit(valid, { ip: '203.0.113.10' });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.ok, true);
  assert.equal(body.dry_run, true);
  assert.match(body.preview.title, /^Consulting A01/);
});

test('sets the CORS header for allowed origins', async () => {
  const response = await submit(valid, { ip: '203.0.113.11' });
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), 'https://intrac-crc1784.github.io');
});

test('rejects unknown origins', async () => {
  const response = await submit(valid, { origin: 'https://evil.example', ip: '203.0.113.12' });
  assert.equal(response.status, 403);
});

test('answers preflight requests', async () => {
  const response = await worker.fetch(new Request('https://worker.example/consulting', {
    method: 'OPTIONS',
    headers: {
      'Origin': 'https://intrac-crc1784.github.io',
      'Access-Control-Request-Method': 'POST'
    }
  }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Methods'), 'POST, OPTIONS');
});

test('silently accepts honeypot submissions', async () => {
  const response = await submit({ ...valid, website: 'https://spam.example' }, { ip: '203.0.113.13' });
  assert.equal(response.status, 201);
  const body = await response.json();
  assert.equal(body.dry_run, undefined);
  assert.equal(body.preview, undefined);
});

test('returns field errors', async () => {
  const response = await submit({ ...valid, email: 'bad' }, { ip: '203.0.113.14' });
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.fields.email.length > 0, true);
});

test('rejects malformed JSON', async () => {
  const response = await worker.fetch(new Request('https://worker.example/consulting', {
    method: 'POST',
    headers: {
      'Origin': 'https://intrac-crc1784.github.io',
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '203.0.113.15'
    },
    body: '{not json'
  }), env);
  assert.equal(response.status, 400);
});

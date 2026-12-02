import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const { GitHubError, createIssue } = await import('../src/github.js');

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

function makeEnv(overrides = {}) {
  return {
    GITHUB_APP_ID: '12345',
    GITHUB_PRIVATE_KEY: privateKey,
    GITHUB_INSTALLATION_ID: '67890',
    TARGET_OWNER: 'InTraC-CRC1784',
    TARGET_REPO: 'consulting-requests',
    ...overrides
  };
}

function fakeFetch(handler) {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init = {}) => {
    const call = { url: String(url), init };
    calls.push(call);
    return handler(call, calls.length);
  };
  return {
    calls,
    restore() { globalThis.fetch = original; }
  };
}

test('creates an issue with an installation token derived from the app JWT', async () => {
  const env = makeEnv({ GITHUB_INSTALLATION_ID: '11111' });
  const mock = fakeFetch((call) => {
    if (call.url.endsWith('/access_tokens')) {
      return new Response(JSON.stringify({
        token: 'ghs_test_token',
        expires_at: new Date(Date.now() + 3600 * 1000).toISOString()
      }), { status: 201, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ html_url: 'https://github.com/x/y/issues/7', number: 7 }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  });

  try {
    const result = await createIssue(env, { title: 'Title', body: 'Body', labels: ['consulting'] });
    assert.deepEqual(result, { issue_url: 'https://github.com/x/y/issues/7', issue_number: 7 });
    assert.equal(mock.calls.length, 2);

    assert.match(mock.calls[0].url, /\/app\/installations\/11111\/access_tokens$/);
    assert.match(mock.calls[0].init.headers.Authorization, /^Bearer ey/);

    assert.match(mock.calls[1].url, /\/repos\/InTraC-CRC1784\/consulting-requests\/issues$/);
    assert.equal(mock.calls[1].init.headers.Authorization, 'Bearer ghs_test_token');
    const body = JSON.parse(mock.calls[1].init.body);
    assert.deepEqual(body, { title: 'Title', body: 'Body', labels: ['consulting'] });
  } finally {
    mock.restore();
  }
});

test('retries without labels when GitHub rejects the label', async () => {
  const env = makeEnv({ GITHUB_INSTALLATION_ID: '22222', GITHUB_APP_ID: '999' });
  let issueCalls = 0;
  const mock = fakeFetch((call) => {
    if (call.url.endsWith('/access_tokens')) {
      return new Response(JSON.stringify({
        token: 'ghs_label_token',
        expires_at: new Date(Date.now() + 3600 * 1000).toISOString()
      }), { status: 201, headers: { 'Content-Type': 'application/json' } });
    }
    issueCalls += 1;
    if (issueCalls === 1) {
      return new Response(JSON.stringify({ message: 'Validation Failed' }), { status: 422 });
    }
    return new Response(JSON.stringify({ html_url: 'https://github.com/x/y/issues/8', number: 8 }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  });

  try {
    const result = await createIssue(env, { title: 'Title', body: 'Body', labels: ['missing'] });
    assert.equal(result.issue_number, 8);
    assert.equal(issueCalls, 2);
    const retryBody = JSON.parse(mock.calls[2].init.body);
    assert.deepEqual(retryBody, { title: 'Title', body: 'Body' });
  } finally {
    mock.restore();
  }
});

test('rejects path traversal in owner or repo', async () => {
  await assert.rejects(
    () => createIssue(makeEnv({ TARGET_REPO: '..' }), { title: 'T', body: 'B', labels: [] }),
    (error) => error instanceof GitHubError && error.message === 'invalid_target_repo'
  );
});

test('fails closed without a PKCS#8 private key', async () => {
  await assert.rejects(
    () => createIssue(makeEnv({
      GITHUB_INSTALLATION_ID: '33333',
      GITHUB_APP_ID: '555',
      GITHUB_PRIVATE_KEY: 'not a key'
    }), { title: 'T', body: 'B', labels: [] }),
    (error) => error instanceof GitHubError && error.message === 'private_key_not_pkcs8'
  );
});

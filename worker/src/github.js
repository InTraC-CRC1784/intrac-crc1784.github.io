const GITHUB_API = 'https://api.github.com';
const encoder = new TextEncoder();
const USER_AGENT = 'intrac-consulting-worker';

let tokenCache = null;

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'GitHubError';
    this.status = status;
  }
}

function base64urlBytes(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlText(value) {
  return base64urlBytes(encoder.encode(value));
}

function pemToDer(pem) {
  const normalized = String(pem || '').replace(/\\n/g, '\n');
  const match = normalized.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/);
  if (!match) throw new GitHubError('private_key_not_pkcs8', 500);
  const binary = atob(match[1].replace(/\s+/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function createAppJwt(env) {
  if (!env.GITHUB_APP_ID) throw new GitHubError('missing_app_id', 500);
  const now = Math.floor(Date.now() / 1000);
  const header = base64urlText(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64urlText(JSON.stringify({
    iat: now - 60,
    exp: now + 540,
    iss: String(env.GITHUB_APP_ID)
  }));
  const data = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToDer(env.GITHUB_PRIVATE_KEY),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(data));
  return `${data}.${base64urlBytes(new Uint8Array(signature))}`;
}

async function installationToken(env) {
  if (!env.GITHUB_INSTALLATION_ID) throw new GitHubError('missing_installation_id', 500);
  if (!env.GITHUB_APP_ID) throw new GitHubError('missing_app_id', 500);

  const cacheKey = `${env.GITHUB_APP_ID}:${env.GITHUB_INSTALLATION_ID}`;
  if (tokenCache && tokenCache.key === cacheKey && tokenCache.expiresAt - 60 > Date.now()) {
    return tokenCache.token;
  }

  const jwt = await createAppJwt(env);
  const response = await fetch(`${GITHUB_API}/app/installations/${env.GITHUB_INSTALLATION_ID}/access_tokens`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${jwt}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': USER_AGENT
    }
  });

  if (!response.ok) throw new GitHubError('installation_token_failed', response.status);
  const data = await response.json();
  if (!data.token) throw new GitHubError('installation_token_missing', 502);

  tokenCache = {
    key: cacheKey,
    token: data.token,
    expiresAt: Date.parse(data.expires_at) || Date.now() + 50 * 60 * 1000
  };
  return data.token;
}

function repoPath(env) {
  const owner = String(env.TARGET_OWNER || '');
  const repo = String(env.TARGET_REPO || '');
  const validName = (name) => /^[A-Za-z0-9_-][A-Za-z0-9_.-]*$/.test(name) && name !== '.' && name !== '..';
  if (!validName(owner) || !validName(repo)) {
    throw new GitHubError('invalid_target_repo', 500);
  }
  return `${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

export async function createIssue(env, issue) {
  const path = `${GITHUB_API}/repos/${repoPath(env)}/issues`;
  const token = await installationToken(env);
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': USER_AGENT,
    'Content-Type': 'application/json'
  };

  const payload = { title: issue.title, body: issue.body, labels: issue.labels || [] };
  let response = await fetch(path, { method: 'POST', headers, body: JSON.stringify(payload) });

  if (response.status === 422 && payload.labels.length > 0) {
    response = await fetch(path, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: issue.title, body: issue.body })
    });
  }

  if (!response.ok) throw new GitHubError('issue_create_failed', response.status);

  const data = await response.json();
  return { issue_url: data.html_url, issue_number: data.number };
}

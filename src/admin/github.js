// Talks to GitHub for the admin panel. Every save is a commit to the repository;
// Vercel sees the commit and rebuilds the website.

export const REPO = 'Balamurugan2633/green-world-relocators-madurai';
export const BRANCH = 'main';
export const GUIDES_DIR = 'content/guides';
export const POSTS_DIR = 'content/posts';
export const UPLOADS_DIR = 'public/uploads';
export const SITE_URL = 'https://madurai.gwrelocator.com/';

const TOKEN_KEY = 'gwr-admin-token';
export const savedToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class AuthError extends Error {}

// Opens the GitHub login window served by /api/auth and waits for the token.
export function login() {
  return new Promise((resolve, reject) => {
    const w = 560;
    const h = 720;
    const popup = window.open('/api/auth', 'gwr-login', `width=${w},height=${h},left=${(screen.width - w) / 2},top=${(screen.height - h) / 2}`);
    if (!popup) return reject(new Error('Your browser blocked the login window. Allow pop-ups for this site and try again.'));

    const timer = setInterval(() => {
      if (popup.closed) {
        cleanup();
        reject(new Error('The login window was closed before finishing.'));
      }
    }, 600);
    function cleanup() {
      clearInterval(timer);
      window.removeEventListener('message', onMessage);
    }
    function onMessage(e) {
      if (e.origin !== window.location.origin || typeof e.data !== 'string') return;
      if (e.data === 'authorizing:github') {
        e.source.postMessage('authorizing:github', e.origin);
        return;
      }
      const m = /^authorization:github:(success|error):([\s\S]*)$/.exec(e.data);
      if (!m) return;
      cleanup();
      const content = JSON.parse(m[2]);
      if (m[1] === 'success') resolve(content.token);
      else reject(new Error(content.message || 'Login failed.'));
    }
    window.addEventListener('message', onMessage);
  });
}

export function createClient(token) {
  async function api(path, { method = 'GET', body, raw = false } = {}) {
    const headers = {
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body) headers['Content-Type'] = 'application/json';
    const res = await fetch(`https://api.github.com${path}`, { method, headers, body: body && JSON.stringify(body), cache: 'no-store' });
    if (res.status === 401) throw new AuthError('Your login has expired. Please sign in again.');
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || `GitHub error ${res.status}`);
    }
    if (res.status === 204) return null;
    return raw ? res.text() : res.json();
  }

  const contents = (path) => `/repos/${REPO}/contents/${path}`;

  return {
    async me() {
      const [user, repo] = await Promise.all([api('/user'), api(`/repos/${REPO}`)]);
      return { user, canEdit: Boolean(repo?.permissions?.push) };
    },

    async listFiles(dir) {
      const files = (await api(`${contents(dir)}?ref=${BRANCH}`)) ?? [];
      const jsonFiles = files.filter((f) => f.type === 'file' && f.name.endsWith('.json'));
      return Promise.all(
        jsonFiles.map(async (f) => {
          const text = await api(`${contents(f.path)}?ref=${BRANCH}`, { raw: true });
          let data;
          try {
            data = JSON.parse(text);
          } catch {
            data = { h1: `${f.name} (could not be read)` };
          }
          return { path: f.path, sha: f.sha, data };
        }),
      );
    },

    async exists(path) {
      return Boolean(await api(`${contents(path)}?ref=${BRANCH}`));
    },

    async putFile(path, base64, message, sha) {
      const res = await api(contents(path), { method: 'PUT', body: { message, content: base64, branch: BRANCH, ...(sha && { sha }) } });
      return { sha: res.content.sha, commit: res.commit.sha };
    },

    async deleteFile(path, sha, message) {
      const res = await api(contents(path), { method: 'DELETE', body: { message, sha, branch: BRANCH } });
      return { commit: res.commit.sha };
    },

    // Changes to the website content since a date, newest first.
    async contentHistory(since) {
      const list = (await api(`/repos/${REPO}/commits?sha=${BRANCH}&path=content&since=${since}&per_page=100`)) ?? [];
      return list.map((c) => ({
        sha: c.sha,
        message: c.commit.message,
        date: c.commit.author?.date,
        name: c.author?.login || c.commit.author?.name,
        avatar: c.author?.avatar_url,
      }));
    },

    // The newest commit on the branch and whether Vercel has finished building it.
    async latestBuild() {
      const head = await api(`/repos/${REPO}/commits/${BRANCH}`);
      if (!head) return null;
      const status = await this.deployState(head.sha);
      return { sha: head.sha, date: head.commit.author?.date, message: head.commit.message.split('\n')[0], state: status?.state ?? 'unknown', url: status?.url };
    },

    // Vercel reports its build on the commit: pending, success or failure.
    async deployState(commit) {
      const res = await api(`/repos/${REPO}/commits/${commit}/status`);
      const vercel = res?.statuses?.find((s) => /vercel/i.test(s.context));
      return vercel ? { state: vercel.state, url: vercel.target_url } : null;
    },
  };
}

export const textToBase64 = (text) => {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

// Resizes a photo to at most 1344 px wide and converts it to WebP, so uploads
// stay small and fast on phones. Returns { base64, dataUrl, name }.
export async function preparePhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose a photo file (JPG, PNG or WebP).');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('This photo could not be opened.'));
      i.src = url;
    });
    const scale = Math.min(1, 1344 / img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/webp', 0.82);
    const base = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'photo';
    return { base64: dataUrl.split(',')[1], dataUrl, name: `${base}-${Date.now().toString(36)}.webp`, width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

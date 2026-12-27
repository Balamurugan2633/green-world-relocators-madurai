// Talks to GitHub for the admin panel, through the website's own /api/github.
// Every save is a commit to the repository; Vercel sees the commit and rebuilds the website.

export const REPO = 'Balamurugan2633/green-world-relocators-madurai';
export const BRANCH = 'main';
export const GUIDES_DIR = 'content/guides';
export const POSTS_DIR = 'content/posts';
export const UPLOADS_DIR = 'public/uploads';
export const SITE_URL = 'https://green-world-relocators-madurai.vercel.app/';

const TOKEN_KEY = 'gwr-admin-session';
const NAME_KEY = 'gwr-admin-name';
export const savedToken = () => localStorage.getItem(TOKEN_KEY);
export const savedName = () => localStorage.getItem(NAME_KEY) || 'admin';
export const saveToken = (token, name) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(NAME_KEY, name);
};
export const clearToken = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(NAME_KEY);
  localStorage.removeItem('gwr-admin-token');
};

export class AuthError extends Error {}

// Checks the username and password with /api/login and returns a session
// token. The password itself lives only in Vercel's settings.
export async function login(username, password) {
  let res;
  try {
    res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  } catch {
    throw new Error('Could not reach the website. Check your internet connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) throw new Error(data.message || 'Sign-in failed. Please try again.');
  return data;
}

export function createClient(token) {
  // Every request goes through /api/github, which adds the GitHub key on the server.
  async function api(path, { method = 'GET', body, raw = false } = {}) {
    let res;
    try {
      res = await fetch('/api/github', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ method, path, body, raw }),
        cache: 'no-store',
      });
    } catch {
      throw new Error('Could not reach the website. Check your internet connection and try again.');
    }
    if (res.status === 401) throw new AuthError('Your login has expired. Please sign in again.');
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || `Something went wrong (error ${res.status}).`);
    }
    if (res.status === 204) return null;
    return raw ? res.text() : res.json();
  }

  const contents = (path) => `/repos/${REPO}/contents/${path}`;

  return {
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

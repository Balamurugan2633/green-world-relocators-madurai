// Passes the admin panel's requests to GitHub using the GITHUB_TOKEN kept in
// Vercel, so the browser never sees a GitHub key. Only reading this website's
// repository and changing files in content/ and public/uploads/ is allowed.
import { REPO, missingSettings, readBody, readSession, sendJson } from './_session.js';

const base = `/repos/${REPO}`;
const READ = new RegExp(`^${base}/(contents/[\\w./-]+|commits(/\\w+(/status)?)?)(\\?[\\w=&%.,:/+-]*)?$`);
const WRITE = new RegExp(`^${base}/contents/(content/(guides|posts)/[\\w.-]+\\.json|public/uploads/[\\w.-]+\\.webp)$`);

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { message: 'Use POST.' });
  const missing = missingSettings();
  if (missing.length) return sendJson(res, 500, { message: `Admin is not set up yet. Add ${missing.join(', ')} in Vercel, then redeploy.` });
  if (!readSession(req)) return sendJson(res, 401, { message: 'Your login has expired. Please sign in again.' });

  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendJson(res, 400, { message: 'Bad request.' });
  }
  const method = String(body.method || 'GET').toUpperCase();
  const path = String(body.path || '');
  const allowed =
    !path.includes('..') && (method === 'GET' ? READ.test(path) : (method === 'PUT' || method === 'DELETE') && WRITE.test(path));
  if (!allowed) return sendJson(res, 403, { message: 'This change is not allowed from the admin panel.' });

  let response;
  try {
    response = await fetch(`https://api.github.com${path}`, {
      method,
      headers: {
        Accept: body.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'gwr-admin',
        ...(body.body && { 'Content-Type': 'application/json' }),
      },
      body: body.body ? JSON.stringify(body.body) : undefined,
    });
  } catch {
    return sendJson(res, 502, { message: 'Could not reach GitHub. Please try again.' });
  }

  // A GitHub 401, or a refused change, means the key in Vercel is wrong or
  // expired, not that the editor's own login has run out.
  if (response.status === 401 || (response.status === 403 && method !== 'GET')) {
    return sendJson(res, 502, { message: 'The GitHub key saved in Vercel (GITHUB_TOKEN) is missing, expired or cannot change the repository.' });
  }
  res.statusCode = response.status;
  res.setHeader('Content-Type', response.headers.get('content-type') || 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(response.status === 204 ? '' : await response.text());
}

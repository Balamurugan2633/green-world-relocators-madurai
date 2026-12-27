// Step 1 of the admin login: send the editor to GitHub to approve access.
// Needs GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET set in Vercel (see README).
import { randomBytes } from 'node:crypto';

export default function handler(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('Admin login is not set up: add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Vercel, then redeploy.');
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const state = randomBytes(16).toString('hex');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `https://${host}/api/callback`,
    scope: 'repo',
    state,
  }).toString();

  res.statusCode = 302;
  res.setHeader('Set-Cookie', `gwr_oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.setHeader('Location', url.toString());
  res.end();
}

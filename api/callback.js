// Step 2 of the admin login: GitHub sends the editor back here with a code,
// which is exchanged for a token and handed to the admin window.
const page = (status, content) => {
  const message = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`).replace(/</g, '\\u003c');
  return `<!doctype html><html><body><p>${status === 'success' ? 'Logged in. You can close this window.' : 'Login failed. Close this window and try again.'}</p>
<script>
(function () {
  if (!window.opener) return;
  function receive(e) {
    if (e.origin !== window.location.origin) return;
    window.opener.postMessage(${message}, e.origin);
    window.removeEventListener('message', receive);
  }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', window.location.origin);
})();
</script></body></html>`;
};

const send = (res, status, content) => {
  res.statusCode = status === 'success' ? 200 : 400;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Set-Cookie', 'gwr_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  res.end(page(status, content));
};

export default async function handler(req, res) {
  const url = new URL(req.url, `https://${req.headers.host}`);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = /(?:^|;\s*)gwr_oauth_state=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];

  if (!code || !state || state !== cookie) return send(res, 'error', { message: 'Login expired or was tampered with. Please try again.' });

  try {
    const response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code }),
    });
    const data = await response.json();
    if (!data.access_token) return send(res, 'error', { message: data.error_description || 'GitHub did not return a token.' });
    return send(res, 'success', { token: data.access_token, provider: 'github' });
  } catch {
    return send(res, 'error', { message: 'Could not reach GitHub. Please try again.' });
  }
}

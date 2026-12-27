// Admin sign-in with a username and password kept in Vercel's environment
// variables (ADMIN_USERNAME, ADMIN_PASSWORD), never in the code.
import { createSession, missingSettings, readBody, sameText, sendJson } from './_session.js';

// Slows down password guessing: a short pause on every failure, and a lock
// after 5 failures from the same address within 10 minutes.
const failures = new Map();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const LOCK = 10 * 60 * 1000;

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { message: 'Use POST.' });
  const missing = missingSettings();
  if (missing.length) return sendJson(res, 500, { message: `Admin login is not set up yet. Add ${missing.join(', ')} in Vercel, then redeploy.` });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const record = failures.get(ip);
  if (record && record.count >= 5 && Date.now() - record.last < LOCK) {
    return sendJson(res, 429, { message: 'Too many wrong attempts. Wait 10 minutes and try again.' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch {
    return sendJson(res, 400, { message: 'Bad request.' });
  }
  const username = process.env.ADMIN_USERNAME.trim();
  const userOk = sameText(String(body.username ?? '').trim().toLowerCase(), username.toLowerCase());
  const passOk = sameText(String(body.password ?? ''), process.env.ADMIN_PASSWORD);

  if (!userOk || !passOk) {
    const fresh = !record || Date.now() - record.last >= LOCK;
    failures.set(ip, { count: fresh ? 1 : record.count + 1, last: Date.now() });
    await pause(800);
    return sendJson(res, 401, { message: 'Wrong username or password.' });
  }
  failures.delete(ip);
  return sendJson(res, 200, { token: createSession(username), name: username });
}

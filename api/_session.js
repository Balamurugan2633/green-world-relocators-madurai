// Shared helpers for the admin API. Vercel does not publish files that start
// with "_" as endpoints, so this file is only imported by login.js and github.js.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const REPO = 'Balamurugan2633/green-world-relocators-madurai';
const WEEK = 7 * 24 * 60 * 60 * 1000;

// Signs sessions with SESSION_SECRET, or failing that a key made from the
// password and GitHub key, so changing the password signs everyone out.
const secret = () =>
  process.env.SESSION_SECRET || createHash('sha256').update(`gwr|${process.env.ADMIN_PASSWORD}|${process.env.GITHUB_TOKEN}`).digest('hex');

const sign = (data) => createHmac('sha256', secret()).update(data).digest('base64url');

// Compares two strings in constant time, so timing does not leak the password.
export const sameText = (a, b) => {
  const x = createHash('sha256').update(String(a)).digest();
  const y = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(x, y);
};

export function createSession(username) {
  const data = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + WEEK })).toString('base64url');
  return `${data}.${sign(data)}`;
}

export function readSession(req) {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];
  if (!token) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig || !sameText(sig, sign(data))) return null;
  try {
    const session = JSON.parse(Buffer.from(data, 'base64url').toString());
    return session.exp > Date.now() ? session : null;
  } catch {
    return null;
  }
}

export const missingSettings = () => ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'GITHUB_TOKEN'].filter((k) => !process.env[k]);

export function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text || '{}');
}

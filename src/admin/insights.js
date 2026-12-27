// Real numbers for the admin dashboard: content checks and time helpers.
import { normaliseGuide } from '../blog.js';
import { normalisePost } from '../posts.js';

const words = (s) => String(s ?? '').split(/\s+/).filter(Boolean).length;

export function normaliseAll(guides, posts) {
  return {
    guides: guides.map((f) => ({ ...f, kind: 'guide', item: normaliseGuide(f.data, f.path) })),
    posts: posts.map((f) => ({ ...f, kind: 'post', item: normalisePost(f.data, f.path) })),
  };
}

// Problems that hurt how a page looks in Google or reads on the site.
export function contentChecks(guides, posts) {
  const issues = [];
  const add = (f, title, problem, level = 'warn') => issues.push({ path: f.path, kind: f.kind, title, problem, level });
  for (const f of [...guides, ...posts]) {
    const it = f.item;
    const title = f.kind === 'post' ? it.title : it.h1;
    if (it.published === false) continue;
    const mt = (f.data.metaTitle ?? '').trim();
    const md = (f.data.description ?? '').trim();
    if (!mt) add(f, title, 'Missing Google title', 'error');
    else if (mt.length > 65) add(f, title, `Google title is ${mt.length} characters (aim for under 60)`);
    if (!md) add(f, title, 'Missing Google description', 'error');
    else if (md.length > 170) add(f, title, `Google description is ${md.length} characters (aim for 120–160)`);
    else if (md.length < 90) add(f, title, `Google description is short (${md.length} characters)`);
    if (!(f.data.imageAlt ?? '').trim()) add(f, title, 'Photo has no description');
    if (f.kind === 'post' && words(it.body) < 300) add(f, title, `Article is short (${words(it.body)} words, aim for 300+)`);
    if (f.kind === 'guide' && it.faqs.length < 2) add(f, title, 'Fewer than 2 FAQs');
    if (f.kind === 'guide' && it.sections.length < 2) add(f, title, 'Fewer than 2 sections');
  }
  return issues.sort((a, b) => (a.level === 'error' ? -1 : 0) - (b.level === 'error' ? -1 : 0));
}

export function relativeTime(iso) {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  const units = [['minute', 60], ['hour', 3600], ['day', 86400], ['week', 604800], ['month', 2629800], ['year', 31557600]];
  let unit = units[0];
  for (const u of units) if (s >= u[1]) unit = u;
  const n = Math.floor(s / unit[1]);
  return `${n} ${unit[0]}${n === 1 ? '' : 's'} ago`;
}

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export const longDate = () =>
  new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// Groups commits into the last `weeks` weeks, oldest first.
export function weeklyActivity(commits, weeks = 12) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay() - (weeks - 1) * 7);
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i * 7);
    return { start: d, count: 0 };
  });
  for (const c of commits) {
    const t = new Date(c.date);
    const i = Math.floor((t - start) / 604800000);
    if (i >= 0 && i < weeks) buckets[i].count += 1;
  }
  return buckets;
}

// Turns a commit message like "Add article: house-shifting-checklist" into words.
export function describeCommit(message) {
  const first = message.split('\n')[0];
  const m = /^(Add|Update|Delete|Rename|Upload photo for) (guide|article)s?:?\s*(.*)$/i.exec(first);
  if (!m) return { action: 'Updated', text: first };
  const action = { add: 'Published', update: 'Edited', delete: 'Deleted', rename: 'Renamed', 'upload photo for': 'Added photo to' }[m[1].toLowerCase()];
  return { action, text: `${m[2]} · ${m[3].replace(/-/g, ' ')}` };
}

import { useMemo, useState } from 'react';
import { formatDate, normalisePost, postCategories, readingMinutes } from '../posts.js';
import { Thumb } from './Dashboard.jsx';
import { Svg } from './ui.jsx';

export default function Posts({ posts, photoCache, onOpen, onNew, onRefresh }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const items = useMemo(() => posts.map((f) => ({ ...f, post: normalisePost(f.data, f.path) })).sort((a, b) => b.post.date.localeCompare(a.post.date)), [posts]);
  const live = items.filter((i) => i.post.published !== false).length;
  const usedCategories = postCategories.filter((c) => items.some((i) => i.post.category === c));

  const shown = items.filter(({ post }) => {
    if (filter === 'hidden') return post.published === false;
    if (filter !== 'all' && post.category !== filter) return false;
    const q = query.trim().toLowerCase();
    return !q || [post.title, post.slug, post.category].some((s) => s.toLowerCase().includes(q));
  });

  return (
    <div className="a-page">
      <header className="a-page-head">
        <div>
          <p className="a-eyebrow">Blog</p>
          <h1>Articles</h1>
          <p className="a-lead">Helpful articles about moving, packing and costs. Each one is its own page that people can find on Google.</p>
        </div>
        <button type="button" className="a-btn primary big" onClick={onNew}><Svg name="plus" /> New article</button>
      </header>

      <div className="a-stats">
        <div><strong>{items.length}</strong><span>Articles</span></div>
        <div><strong>{live}</strong><span>Live on website</span></div>
        <div><strong>{items.length - live}</strong><span>Hidden</span></div>
        <div><strong>{items[0] ? formatDate(items[0].post.date).replace(/ \d{4}$/, '') : '—'}</strong><span>Latest article</span></div>
      </div>

      <div className="a-toolbar">
        <label className="a-search">
          <Svg name="search" />
          <span className="sr-only">Search articles</span>
          <input type="search" placeholder="Search by title, category or web address" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="a-chips" role="group" aria-label="Filter articles">
          {['all', ...usedCategories, 'hidden'].map((key) => (
            <button key={key} type="button" className={filter === key ? 'active' : ''} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {key === 'all' ? 'All' : key === 'hidden' ? 'Hidden' : key}
            </button>
          ))}
        </div>
        <button type="button" className="a-icon-btn" onClick={onRefresh} aria-label="Reload articles" title="Reload">↻</button>
      </div>

      {shown.length === 0 ? (
        <div className="a-empty">
          <h2>{items.length ? 'No articles match' : 'No articles yet'}</h2>
          <p>{items.length ? 'Try a different search or filter.' : 'Write your first article to start your blog.'}</p>
          {!items.length && <button type="button" className="a-btn primary" onClick={onNew}><Svg name="plus" /> New article</button>}
        </div>
      ) : (
        <ul className="a-rows">
          {shown.map(({ path, post }) => (
            <li key={path}>
              <button type="button" className="a-row-card" onClick={() => onOpen(path)}>
                <Thumb guide={post} photoCache={photoCache} className="a-row-img" />
                <span className="a-row-body">
                  <span className="a-card-tags">
                    <span className="a-tag">{post.category}</span>
                    <span className={`a-status ${post.published === false ? 'hidden' : 'live'}`}>{post.published === false ? 'Hidden' : 'Live'}</span>
                  </span>
                  <span className="a-card-title">{post.title}</span>
                  <span className="a-row-excerpt">{post.excerpt}</span>
                  <span className="a-card-meta">{formatDate(post.date)} · {readingMinutes(post.body)} min read · /blog/{post.slug}/</span>
                </span>
                <span className="a-card-edit"><Svg name="edit" size={16} /> Edit</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { guideGroups, normaliseGuide } from '../blog.js';
import Photo from '../components/Photo.jsx';
import { Svg } from './ui.jsx';

export const groupLabel = { city: 'City route', state: 'State / region', local: 'Local', service: 'Service' };

export function Thumb({ guide, photoCache, className = '' }) {
  if (guide.upload) {
    const src = photoCache[guide.upload] ?? guide.upload;
    return <img className={className} src={src} alt="" loading="lazy" />;
  }
  return <span className={className}><Photo name={guide.image} alt="" sizes="320px" /></span>;
}

const filters = [
  { key: 'all', label: 'All' },
  ...guideGroups.map((g) => ({ key: g.key, label: groupLabel[g.key] })),
  { key: 'hidden', label: 'Hidden' },
];

export default function Dashboard({ guides, photoCache, onOpen, onNew, onRefresh }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('order');

  const items = useMemo(() => guides.map((f) => ({ ...f, guide: normaliseGuide(f.data, f.path) })), [guides]);
  const live = items.filter((i) => i.guide.published !== false).length;

  const shown = items
    .filter(({ guide }) => {
      if (filter === 'hidden') return guide.published === false;
      if (filter !== 'all' && guide.group !== filter) return false;
      const q = query.trim().toLowerCase();
      return !q || [guide.h1, guide.place, guide.slug].some((s) => s.toLowerCase().includes(q));
    })
    .sort((a, b) =>
      sort === 'name'
        ? a.guide.h1.localeCompare(b.guide.h1)
        : sort === 'place'
          ? a.guide.place.localeCompare(b.guide.place)
          : (a.guide.order ?? 999) - (b.guide.order ?? 999),
    );

  return (
    <div className="a-page">
      <header className="a-page-head">
        <div>
          <p className="a-eyebrow">Blog</p>
          <h1>Moving guides</h1>
          <p className="a-lead">Each guide is its own page on the website, written for one route people search for on Google.</p>
        </div>
        <button type="button" className="a-btn primary big" onClick={onNew}><Svg name="plus" /> New guide</button>
      </header>

      <div className="a-stats">
        <div><strong>{items.length}</strong><span>Guides</span></div>
        <div><strong>{live}</strong><span>Live on website</span></div>
        <div><strong>{items.length - live}</strong><span>Hidden</span></div>
        <div><strong>{new Set(items.map((i) => i.guide.place)).size}</strong><span>Destinations</span></div>
      </div>

      <div className="a-toolbar">
        <label className="a-search">
          <Svg name="search" />
          <span className="sr-only">Search guides</span>
          <input type="search" placeholder="Search by title, destination or web address" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="a-chips" role="group" aria-label="Filter guides">
          {filters.map((f) => (
            <button key={f.key} type="button" className={filter === f.key ? 'active' : ''} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="a-sort">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="order">Website order</option>
            <option value="name">Title A–Z</option>
            <option value="place">Destination A–Z</option>
          </select>
        </label>
        <button type="button" className="a-icon-btn" onClick={onRefresh} aria-label="Reload guides" title="Reload">↻</button>
      </div>

      {shown.length === 0 ? (
        <div className="a-empty">
          <h2>{items.length ? 'No guides match' : 'No guides yet'}</h2>
          <p>{items.length ? 'Try a different search or filter.' : 'Create your first moving guide to add a page to the website.'}</p>
          {!items.length && <button type="button" className="a-btn primary" onClick={onNew}><Svg name="plus" /> New guide</button>}
        </div>
      ) : (
        <ul className="a-cards">
          {shown.map(({ path, guide }) => (
            <li key={path}>
              <button type="button" className="a-card" onClick={() => onOpen(path)}>
                <Thumb guide={guide} photoCache={photoCache} className="a-card-img" />
                <span className="a-card-body">
                  <span className="a-card-tags">
                    <span className={`a-tag ${guide.group}`}>{groupLabel[guide.group]}</span>
                    <span className={`a-status ${guide.published === false ? 'hidden' : 'live'}`}>{guide.published === false ? 'Hidden' : 'Live'}</span>
                  </span>
                  <span className="a-card-title">{guide.h1}</span>
                  <span className="a-card-meta">/blog/{guide.slug}/</span>
                  <span className="a-card-foot">
                    <span>{guide.sections.length} sections · {guide.faqs.length} FAQs</span>
                    <span className="a-card-edit"><Svg name="edit" size={16} /> Edit</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

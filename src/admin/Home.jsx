import { useEffect, useMemo, useState } from 'react';
import { formatDate, readingMinutes } from '../posts.js';
import { Thumb } from './Dashboard.jsx';
import { contentChecks, describeCommit, greeting, longDate, normaliseAll, relativeTime, weeklyActivity } from './insights.js';
import { Svg } from './ui.jsx';

function StatCard({ label, value, sub, icon, tone, children }) {
  return (
    <div className="a-kpi">
      <div className="a-kpi-top">
        <span>{label}</span>
        <span className={`a-kpi-icon ${tone}`}><Svg name={icon} size={20} /></span>
      </div>
      <strong>{value}</strong>
      {children}
      <p>{sub}</p>
    </div>
  );
}

function ActivityChart({ buckets }) {
  const max = Math.max(1, ...buckets.map((b) => b.count));
  const total = buckets.reduce((n, b) => n + b.count, 0);
  const label = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return (
    <div className="a-chart">
      <div className="a-chart-grid" aria-hidden="true"><span /><span /><span /><span /></div>
      <ul className="a-chart-bars" aria-label={`${total} content changes in the last ${buckets.length} weeks`}>
        {buckets.map((b, i) => (
          <li key={i} title={`Week of ${label(b.start)}: ${b.count} change${b.count === 1 ? '' : 's'}`}>
            <span className="a-bar-value">{b.count || ''}</span>
            <span className={`a-bar${i === buckets.length - 1 ? ' current' : ''}`} style={{ height: `${(b.count / max) * 100}%` }} />
            <span className="a-bar-label">{i % 2 === buckets.length % 2 ? '' : label(b.start)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Home({ client, me, guides, posts, photoCache, go, deploy }) {
  const [history, setHistory] = useState(null);
  const [build, setBuild] = useState(null);

  useEffect(() => {
    const since = new Date(Date.now() - 12 * 7 * 86400000).toISOString();
    client.contentHistory(since).then(setHistory, () => setHistory([]));
    client.latestBuild().then(setBuild, () => setBuild(null));
  }, [client, deploy?.state]);

  const { guides: g, posts: p } = useMemo(() => normaliseAll(guides, posts), [guides, posts]);
  const issues = useMemo(() => contentChecks(g, p), [g, p]);
  const livePosts = p.filter((x) => x.item.published !== false);
  const liveGuides = g.filter((x) => x.item.published !== false);
  const pages = 2 + livePosts.length + liveGuides.length;
  const latest = [...p].sort((a, b) => b.item.date.localeCompare(a.item.date));
  const buckets = weeklyActivity(history ?? []);
  const thisWeek = buckets.at(-1)?.count ?? 0;
  const lastWeek = buckets.at(-2)?.count ?? 0;
  const lastChange = history?.[0];
  const name = me?.user?.name?.split(' ')[0] || me?.user?.login || '';
  const buildState = deploy?.state === 'pending' ? 'pending' : build?.state;

  return (
    <div className="a-page a-home">
      <section className="a-hero">
        <div className="a-hero-main">
          <p className="a-hero-date">{longDate()}</p>
          <h1>{greeting()}{name && `, ${name}`}</h1>
          <p className="a-hero-text">
            You have <strong>{livePosts.length} article{livePosts.length === 1 ? '' : 's'}</strong> and <strong>{liveGuides.length} route guide{liveGuides.length === 1 ? '' : 's'}</strong> live on your website.
            {issues.length > 0 && <> <strong>{issues.length} quick fix{issues.length === 1 ? '' : 'es'}</strong> could improve how they show in Google.</>}
          </p>
          <dl className="a-hero-stats">
            <div><dt>Pages on website</dt><dd>{pages}</dd></div>
            <div><dt>Articles</dt><dd>{livePosts.length}</dd></div>
            <div><dt>Route guides</dt><dd>{liveGuides.length}</dd></div>
            <div><dt>Last update</dt><dd className="small">{lastChange ? relativeTime(lastChange.date) : '—'}</dd></div>
          </dl>
        </div>
        <div className="a-hero-actions">
          <button type="button" className="a-btn glass" onClick={() => go('new-guide')}><Svg name="plus" /> New guide</button>
          <button type="button" className="a-btn highlight" onClick={() => go('new-article')}><Svg name="edit" /> Write an article</button>
        </div>
      </section>

      <div className="a-kpis">
        <StatCard label="Articles" value={p.length} icon="edit" tone="blue" sub={`${livePosts.length} live · ${p.length - livePosts.length} hidden`} />
        <StatCard label="Moving guides" value={g.length} icon="spark" tone="green" sub={`${liveGuides.length} live · ${g.length - liveGuides.length} hidden`} />
        <StatCard label="Changes this week" value={history ? thisWeek : '…'} icon="up" tone="amber" sub="Edits published to the website">
          {history && (
            <span className={`a-trend ${thisWeek > lastWeek ? 'up' : thisWeek < lastWeek ? 'down' : ''}`}>
              {thisWeek > lastWeek ? '↗' : thisWeek < lastWeek ? '↘' : '→'} {lastWeek} last week
            </span>
          )}
        </StatCard>
        <StatCard
          label="Website status"
          value={{ success: 'Live', pending: 'Updating', failure: 'Failed', error: 'Failed' }[buildState] ?? '—'}
          icon="desktop"
          tone={buildState === 'failure' || buildState === 'error' ? 'red' : buildState === 'pending' ? 'amber' : 'violet'}
          sub={build ? `Last build ${relativeTime(build.date)}` : 'Checking…'}
        />
      </div>

      <div className="a-grid">
        <section className="a-box span-2">
          <header className="a-box-head">
            <div>
              <h2>Publishing activity</h2>
              <p>Changes to articles and guides · last 12 weeks</p>
            </div>
            <span className="a-pill"><span className="a-dot-sm" /> This week: {thisWeek}</span>
          </header>
          {history ? <ActivityChart buckets={buckets} /> : <div className="a-loading small"><span className="a-spinner" /> Loading activity…</div>}
        </section>

        <section className="a-box">
          <header className="a-box-head">
            <div>
              <h2>Content health</h2>
              <p>Automatic checks for Google</p>
            </div>
          </header>
          <div className="a-health">
            <div className="a-health-score">
              <strong>{issues.length === 0 ? '✓' : issues.length}</strong>
              <span>{issues.length === 0 ? 'Everything looks good' : `thing${issues.length === 1 ? '' : 's'} to improve`}</span>
            </div>
            <div className="a-health-bar" aria-hidden="true">
              <span className="ok" style={{ flex: Math.max(0, pages - new Set(issues.map((i) => i.path)).size) }} />
              <span className="warn" style={{ flex: new Set(issues.filter((i) => i.level !== 'error').map((i) => i.path)).size }} />
              <span className="err" style={{ flex: new Set(issues.filter((i) => i.level === 'error').map((i) => i.path)).size }} />
            </div>
            <ul className="a-legend">
              <li><span className="ok" /> Pages with no issues</li>
              <li><span className="warn" /> Could be better</li>
              <li><span className="err" /> Missing information</li>
            </ul>
            <ul className="a-issues">
              {issues.slice(0, 5).map((i, n) => (
                <li key={n}>
                  <button type="button" onClick={() => go(encodeURIComponent(i.path))}>
                    <span className={`a-issue-dot ${i.level}`} />
                    <span><strong>{i.title}</strong><em>{i.problem}</em></span>
                  </button>
                </li>
              ))}
            </ul>
            {issues.length > 5 && <p className="a-hint">and {issues.length - 5} more. Open a page to see its counters.</p>}
          </div>
        </section>

        <section className="a-box span-2">
          <header className="a-box-head">
            <div>
              <h2>Latest articles</h2>
              <p>Newest first</p>
            </div>
            <button type="button" className="a-btn ghost sm" onClick={() => go('articles')}>View all</button>
          </header>
          {latest.length === 0 ? (
            <div className="a-empty small"><p>No articles yet.</p><button type="button" className="a-btn primary" onClick={() => go('new-article')}>Write your first article</button></div>
          ) : (
            <ul className="a-mini-list">
              {latest.slice(0, 5).map(({ path, item }) => (
                <li key={path}>
                  <button type="button" onClick={() => go(encodeURIComponent(path))}>
                    <Thumb guide={item} photoCache={photoCache} className="a-mini-img" />
                    <span className="a-mini-body">
                      <strong>{item.title}</strong>
                      <span>{item.category} · {formatDate(item.date)} · {readingMinutes(item.body)} min read</span>
                    </span>
                    <span className={`a-status ${item.published === false ? 'hidden' : 'live'}`}>{item.published === false ? 'Hidden' : 'Live'}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="a-box">
          <header className="a-box-head">
            <div>
              <h2>Recent activity</h2>
              <p>Who changed what</p>
            </div>
          </header>
          {!history ? (
            <div className="a-loading small"><span className="a-spinner" /></div>
          ) : history.length === 0 ? (
            <p className="a-hint pad">No changes in the last 12 weeks.</p>
          ) : (
            <ol className="a-activity">
              {history.slice(0, 6).map((c) => {
                const d = describeCommit(c.message);
                return (
                  <li key={c.sha}>
                    {c.avatar ? <img src={c.avatar} alt="" width="28" height="28" /> : <span className="a-avatar">{(c.name ?? '?')[0].toUpperCase()}</span>}
                    <div>
                      <p><strong>{d.action}</strong> {d.text}</p>
                      <span>{c.name} · {relativeTime(c.date)}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import './admin.css';
import logoWhite from '../assets/img/logo-white.png';
import Dashboard from './Dashboard.jsx';
import Editor from './Editor.jsx';
import Home from './Home.jsx';
import PostEditor from './PostEditor.jsx';
import Posts from './Posts.jsx';
import { AuthError, GUIDES_DIR, POSTS_DIR, clearToken, createClient, login, savedName, savedToken, saveToken } from './github.js';
import { contentChecks, normaliseAll } from './insights.js';
import { Svg, Toasts } from './ui.jsx';

// Local testing only: /admin/?demo reads the content from disk without logging in.
const DEMO = import.meta.env.DEV && new URLSearchParams(location.search).has('demo');

function demoClient() {
  const files = import.meta.glob('../../content/*/*.json', { eager: true, import: 'default' });
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 300));
  const day = 86400000;
  return {
    listFiles: (dir) => wait(Object.entries(files).filter(([p]) => p.startsWith(`../../${dir}/`)).map(([p, data]) => ({ path: p.replace('../../', ''), sha: 'demo', data: structuredClone(data) }))),
    exists: () => wait(false),
    putFile: () => wait({ sha: 'demo', commit: 'demo' }),
    deleteFile: () => wait({ commit: 'demo' }),
    deployState: () => wait({ state: 'success' }),
    contentHistory: () => wait(Object.entries(files).map(([p], i) => ({ sha: p, message: `Add ${p.includes('posts') ? 'article' : 'guide'}: ${p.split('/').pop().replace('.json', '')}`, date: new Date(Date.now() - (i % 4) * 9 * day - i * 3600000).toISOString(), name: 'demo' }))),
    latestBuild: () => wait({ sha: 'demo', date: new Date(Date.now() - 3600000).toISOString(), state: 'success' }),
  };
}

// Dark by default; remembered per browser.
function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('gwr-admin-theme') || 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('gwr-admin-theme', theme);
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

function LoginScreen({ onLogin, error: initialError }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [show, setShow] = useState(false);
  useTheme();
  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      onLogin(await login(form.get('username'), form.get('password')));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <div className="a-login">
      <div className="a-login-brand">
        <img src={logoWhite} alt="" width="480" height="178" />
        <h1>Green World Relocators</h1>
        <p>Admin console</p>
      </div>
      <form className="a-login-card" onSubmit={submit}>
        <h2>Sign in to manage your website</h2>
        <p>Write articles, edit moving guides, upload photos and publish changes to the live site.</p>
        <div className="a-field">
          <label htmlFor="login-user">Username</label>
          <div className="a-login-input">
            <Svg name="user" size={18} />
            <input id="login-user" name="username" autoComplete="username" autoCapitalize="none" spellCheck="false" required autoFocus />
          </div>
        </div>
        <div className="a-field">
          <label htmlFor="login-pass">Password</label>
          <div className="a-login-input">
            <Svg name="lock" size={18} />
            <input id="login-pass" name="password" type={show ? 'text' : 'password'} autoComplete="current-password" required />
            <button type="button" className="a-login-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
              <Svg name={show ? 'eye-off' : 'eye'} size={18} />
            </button>
          </div>
        </div>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button type="submit" className="a-btn highlight big" disabled={busy}>
          {busy ? <span className="a-spinner light" /> : <Svg name="login" size={20} />}
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

// Finds articles and guides by title from anywhere. Press / to focus.
function GlobalSearch({ items, onOpen }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const term = q.trim().toLowerCase();
  const results = term ? items.filter((i) => `${i.title} ${i.slug} ${i.meta}`.toLowerCase().includes(term)).slice(0, 7) : [];
  const choose = (r) => {
    onOpen(r.path);
    setQ('');
    setOpen(false);
    input.current?.blur();
  };
  return (
    <div className="a-gsearch">
      <Svg name="search" />
      <input
        ref={input}
        type="search"
        value={q}
        placeholder="Search articles and guides…"
        aria-label="Search articles and guides"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === 'Enter' && results[active]) choose(results[active]);
          if (e.key === 'Escape') input.current.blur();
        }}
      />
      <kbd>/</kbd>
      {open && term && (
        <ul className="a-gsearch-results" role="listbox">
          {results.length === 0 && <li className="none">No matches for “{q}”</li>}
          {results.map((r, i) => (
            <li key={r.path} role="option" aria-selected={i === active}>
              <button type="button" className={i === active ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(r)}>
                <span className={`a-tag ${r.kind === 'post' ? '' : 'state'}`}>{r.kind === 'post' ? 'Article' : 'Guide'}</span>
                <span className="a-gsearch-title">{r.title}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Popover({ button, children, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    window.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="a-pop" ref={ref}>
      {button({ open, toggle: () => setOpen((o) => !o), label })}
      {open && <div className="a-pop-panel" role="dialog" aria-label={label}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

function AdminApp({ token, name, onLogout }) {
  const client = useRef(DEMO ? demoClient() : createClient(token)).current;
  const [theme, toggleTheme] = useTheme();
  const me = useMemo(() => ({ user: { login: name || 'admin', name: name ? name[0].toUpperCase() + name.slice(1) : 'Admin', avatar_url: '' } }), [name]);
  const [guides, setGuides] = useState(null);
  const [posts, setPosts] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState(() => location.hash.slice(1) || 'dashboard');
  const [toasts, setToasts] = useState([]);
  const [deploy, setDeploy] = useState(null); // { state, url }
  const [photoCache, setPhotoCache] = useState({}); // uploaded photos not yet deployed
  const [navOpen, setNavOpen] = useState(false);

  const toast = useCallback((t) => {
    const id = Math.random();
    setToasts((all) => [...all, { ...t, id }]);
    setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), t.kind === 'error' ? 10000 : 6000);
  }, []);

  const handleError = useCallback(
    (e) => {
      if (e instanceof AuthError) onLogout(e.message);
      else toast({ kind: 'error', title: 'Something went wrong', text: e.message });
    },
    [onLogout, toast],
  );

  const reload = useCallback(async () => {
    try {
      setLoadError('');
      const [g, p] = await Promise.all([client.listFiles(GUIDES_DIR), client.listFiles(POSTS_DIR)]);
      setGuides(g);
      setPosts(p);
    } catch (e) {
      if (e instanceof AuthError) onLogout(e.message);
      else setLoadError(e.message);
    }
  }, [client, onLogout]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Keep the view in the address bar so refresh and the back button work.
  useEffect(() => {
    const onHash = () => setView(location.hash.slice(1) || 'dashboard');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = useCallback((v) => {
    location.hash = v === 'dashboard' ? '' : v;
    setView(v);
    setNavOpen(false);
    window.scrollTo(0, 0);
  }, []);

  // Follows Vercel's build of the latest commit until it is live or fails.
  const trackDeploy = useCallback(
    (commit) => {
      setDeploy({ state: 'pending' });
      let tries = 0;
      const tick = async () => {
        tries += 1;
        const s = await client.deployState(commit).catch(() => null);
        if (s?.state === 'success') {
          setDeploy({ state: 'success', url: s.url });
          toast({ kind: 'success', title: 'Your changes are live', text: 'The website has been rebuilt with your latest changes.' });
          return;
        }
        if (s && s.state !== 'pending') {
          setDeploy({ state: 'failure', url: s.url });
          toast({ kind: 'error', title: 'The website build failed', text: 'Your change is saved, but the site was not updated. Open the build log for details.', link: s.url && { href: s.url, label: 'Build log' } });
          return;
        }
        if (tries > 60) {
          setDeploy(null);
          return;
        }
        setTimeout(tick, 5000);
      };
      setTimeout(tick, 4000);
    },
    [client, toast],
  );

  const normalised = useMemo(() => (guides && posts ? normaliseAll(guides, posts) : null), [guides, posts]);
  const issues = useMemo(() => (normalised ? contentChecks(normalised.guides, normalised.posts) : []), [normalised]);
  const searchItems = useMemo(
    () =>
      normalised
        ? [
            ...normalised.posts.map((f) => ({ path: f.path, kind: 'post', title: f.item.title, slug: f.item.slug, meta: f.item.category })),
            ...normalised.guides.map((f) => ({ path: f.path, kind: 'guide', title: f.item.h1, slug: f.item.slug, meta: f.item.place })),
          ]
        : [],
    [normalised],
  );

  // Views: dashboard, articles, guides, new-article, new-guide, or the path of a file being edited.
  const path = decodeURIComponent(view);
  const section =
    view === 'dashboard' ? 'dashboard'
      : view === 'articles' || view === 'new-article' || path.startsWith(`${POSTS_DIR}/`) ? 'articles'
        : 'guides';
  const editing = !['dashboard', 'articles', 'guides'].includes(view);
  const addPhoto = (p, dataUrl) => setPhotoCache((c) => ({ ...c, [p]: dataUrl }));

  const slugsExcept = (exceptPath) =>
    new Set([
      ...(normalised?.guides ?? []).filter((g) => g.path !== exceptPath).map((g) => g.item.slug),
      ...(normalised?.posts ?? []).filter((p) => p.path !== exceptPath).map((p) => p.item.slug),
    ]);

  const saved = (setList, listView) => (file, commit, message) => {
    setList((all) => [...all.filter((x) => x.path !== file.previousPath && x.path !== file.path), ...(file.deleted ? [] : [file])]);
    toast({ kind: 'success', title: message, text: 'The website is updating. It usually takes about a minute.' });
    trackDeploy(commit);
    if (file.deleted) go(listView);
    else if (file.path !== path) go(encodeURIComponent(file.path));
  };

  const navItem = (target, label, icon, { count, active } = {}) => (
    <a href={`#${target === 'dashboard' ? '' : target}`} className={active ?? section === target ? 'active' : ''} aria-current={section === target && !editing ? 'page' : undefined} onClick={(e) => { e.preventDefault(); go(target); }}>
      <Svg name={icon} size={19} /> <span>{label}</span>
      {count != null && <span className="a-count">{count}</span>}
    </a>
  );

  const titles = { dashboard: 'Dashboard', articles: 'Articles', guides: 'Moving guides' };

  let content;
  if (loadError) {
    content = (
      <div className="a-empty">
        <h2>Could not load your content</h2>
        <p>{loadError}</p>
        <button type="button" className="a-btn primary" onClick={reload}>Try again</button>
      </div>
    );
  } else if (!guides || !posts) {
    content = <div className="a-loading"><span className="a-spinner" /> Loading your content…</div>;
  } else if (editing && section === 'articles') {
    content = (
      <PostEditor key={view} client={client} takenSlugs={slugsExcept(path)} file={view === 'new-article' ? null : posts.find((p) => p.path === path)}
        photoCache={photoCache} addPhoto={addPhoto} onBack={() => go('articles')} onSaved={saved(setPosts, 'articles')} onError={handleError} />
    );
  } else if (editing) {
    content = (
      <Editor key={view} client={client} guides={guides} takenSlugs={slugsExcept(path)} file={view === 'new-guide' ? null : guides.find((g) => g.path === path)}
        photoCache={photoCache} addPhoto={addPhoto} onBack={() => go('guides')} onSaved={saved(setGuides, 'guides')} onError={handleError} />
    );
  } else if (section === 'dashboard') {
    content = <Home client={client} me={me} guides={guides} posts={posts} photoCache={photoCache} go={go} deploy={deploy} />;
  } else if (section === 'articles') {
    content = <Posts posts={posts} photoCache={photoCache} onOpen={(p) => go(encodeURIComponent(p))} onNew={() => go('new-article')} onRefresh={reload} />;
  } else {
    content = <Dashboard guides={guides} photoCache={photoCache} onOpen={(p) => go(encodeURIComponent(p))} onNew={() => go('new-guide')} onRefresh={reload} />;
  }

  const initial = (me?.user?.name || me?.user?.login || '?')[0].toUpperCase();

  return (
    <div className={`a-shell${editing ? ' is-editing' : ''}${navOpen ? ' nav-open' : ''}`}>
      <aside className="a-side" aria-label="Admin menu">
        <a className="a-side-brand" href="#" onClick={(e) => { e.preventDefault(); go('dashboard'); }}>
          <span className="a-brand-mark"><img src={logoWhite} alt="" width="480" height="178" /></span>
          <span className="a-brand-text"><strong>Green World</strong><span>Admin console</span></span>
        </a>
        <nav className="a-side-nav">
          <p className="a-side-label">Overview</p>
          {navItem('dashboard', 'Dashboard', 'grid')}
          <p className="a-side-label">Content</p>
          {navItem('articles', 'Articles', 'edit', { count: posts?.length, active: section === 'articles' && view !== 'new-article' })}
          {navItem('new-article', 'Write new article', 'plus-box', { active: view === 'new-article' })}
          {navItem('guides', 'Moving guides', 'route', { count: guides?.length, active: section === 'guides' && view !== 'new-guide' })}
          {navItem('new-guide', 'New guide', 'plus-box', { active: view === 'new-guide' })}
          <p className="a-side-label">Website</p>
          <a href="/" target="_blank" rel="noopener noreferrer"><Svg name="external" size={19} /> <span>View website</span></a>
          <a href="/blog/" target="_blank" rel="noopener noreferrer"><Svg name="external" size={19} /> <span>View blog</span></a>
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer"><Svg name="sitemap" size={19} /> <span>Sitemap</span></a>
        </nav>
        {deploy && (
          <div className={`a-deploy ${deploy.state}`}>
            <span className="a-dot" />
            <div>
              <strong>{{ pending: 'Updating website…', success: 'Website is up to date', failure: 'Website update failed' }[deploy.state]}</strong>
              <p>{{ pending: 'Usually takes about a minute.', success: 'Your latest changes are live.', failure: 'Your change is saved, but the website update failed.' }[deploy.state]}</p>
              {deploy.url && <a href={deploy.url} target="_blank" rel="noopener noreferrer">Build details</a>}
            </div>
          </div>
        )}
        <div className="a-side-user">
          {me?.user.avatar_url ? <img src={me.user.avatar_url} alt="" width="38" height="38" /> : <span className="a-avatar lg">{initial}</span>}
          <div>
            <strong>{me?.user.name || me?.user.login || '…'}</strong>
            <span>Editor</span>
          </div>
          <button type="button" className="a-icon-btn" onClick={() => onLogout()} aria-label="Sign out" title="Sign out"><Svg name="logout" /></button>
        </div>
      </aside>
      <button type="button" className="a-scrim" aria-label="Close menu" onClick={() => setNavOpen(false)} />

      <div className="a-body">
        {!editing && (
          <header className="a-top">
            <button type="button" className="a-icon-btn a-menu-btn" onClick={() => setNavOpen(true)} aria-label="Open menu"><Svg name="menu" /></button>
            <nav className="a-crumbs" aria-label="Breadcrumb">
              <a href="#" onClick={(e) => { e.preventDefault(); go('dashboard'); }} aria-label="Dashboard"><Svg name="home" size={17} /></a>
              <span aria-hidden="true">›</span>
              <strong>{titles[section]}</strong>
            </nav>
            <GlobalSearch items={searchItems} onOpen={(p) => go(encodeURIComponent(p))} />
            <button type="button" className="a-top-btn" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
              <Svg name={theme === 'dark' ? 'sun' : 'moon'} size={19} />
            </button>
            <Popover
              label="Content checks"
              button={({ toggle, open, label }) => (
                <button type="button" className={`a-top-btn${open ? ' on' : ''}`} onClick={toggle} aria-expanded={open} aria-label={`${label}: ${issues.length}`}>
                  <Svg name="bell" size={19} />
                  {issues.length > 0 && <span className="a-badge-dot" />}
                </button>
              )}
            >
              {(close) => (
                <div className="a-notes">
                  <header><strong>Content checks</strong><span>{issues.length ? `${issues.length} to review` : 'All clear'}</span></header>
                  {issues.length === 0 ? (
                    <p className="a-hint pad">Every live page has a Google title, description and photo description.</p>
                  ) : (
                    <ul className="a-issues">
                      {issues.slice(0, 8).map((i, n) => (
                        <li key={n}>
                          <button type="button" onClick={() => { close(); go(encodeURIComponent(i.path)); }}>
                            <span className={`a-issue-dot ${i.level}`} />
                            <span><strong>{i.title}</strong><em>{i.problem}</em></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Popover>
            <Popover
              label="Account"
              button={({ toggle, open }) => (
                <button type="button" className={`a-user-btn${open ? ' on' : ''}`} onClick={toggle} aria-expanded={open}>
                  {me?.user.avatar_url ? <img src={me.user.avatar_url} alt="" width="32" height="32" /> : <span className="a-avatar">{initial}</span>}
                  <span className="a-user-name">{me?.user.name?.split(' ')[0] || me?.user.login || '…'}</span>
                  <Svg name="down" size={16} />
                </button>
              )}
            >
              {(close) => (
                <div className="a-menu">
                  <p className="a-menu-head"><strong>{me?.user.name || me?.user.login}</strong><span>@{me?.user.login}</span></p>
                  <button type="button" onClick={() => { close(); go('new-article'); }}><Svg name="edit" /> Write an article</button>
                  <button type="button" onClick={() => { close(); toggleTheme(); }}><Svg name={theme === 'dark' ? 'sun' : 'moon'} /> {theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
                  <a href="/" target="_blank" rel="noopener noreferrer" onClick={close}><Svg name="external" /> View website</a>
                  <button type="button" className="danger" onClick={() => onLogout()}><Svg name="logout" /> Sign out</button>
                </div>
              )}
            </Popover>
          </header>
        )}
        <main className="a-main">{content}</main>
      </div>
      <Toasts toasts={toasts} dismiss={(id) => setToasts((all) => all.filter((t) => t.id !== id))} />
    </div>
  );
}

function Root() {
  const [session, setSession] = useState(() => (DEMO ? { token: 'demo', name: 'demo' } : savedToken() && { token: savedToken(), name: savedName() }));
  const [error, setError] = useState('');
  const logout = useCallback((message = '') => {
    clearToken();
    setSession(null);
    setError(message);
  }, []);
  if (!session) return <LoginScreen error={error} onLogin={({ token, name }) => { saveToken(token, name); setSession({ token, name }); }} />;
  return <AdminApp token={session.token} name={session.name} onLogout={logout} />;
}

createRoot(document.getElementById('admin')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

import { StrictMode, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import './admin.css';
import logoWhite from '../assets/img/logo-white.png';
import Dashboard from './Dashboard.jsx';
import Editor from './Editor.jsx';
import { AuthError, clearToken, createClient, login, savedToken, saveToken } from './github.js';
import { Svg, Toasts } from './ui.jsx';

// Local testing only: /admin/?demo reads the public repository without logging in.
const DEMO = import.meta.env.DEV && new URLSearchParams(location.search).has('demo');

// Demo client for local testing: reads the guides from disk, saves nowhere.
function demoClient() {
  const files = import.meta.glob('../../content/guides/*.json', { eager: true, import: 'default' });
  const wait = (v) => new Promise((r) => setTimeout(() => r(v), 400));
  return {
    listGuides: () => wait(Object.entries(files).map(([p, data]) => ({ path: p.replace('../../', ''), sha: 'demo', data: structuredClone(data) }))),
    exists: () => wait(false),
    putFile: () => wait({ sha: 'demo', commit: 'demo' }),
    deleteFile: () => wait({ commit: 'demo' }),
    deployState: () => wait({ state: 'success' }),
  };
}

function LoginScreen({ onToken, error: initialError }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const start = async () => {
    setBusy(true);
    setError('');
    try {
      onToken(await login());
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  return (
    <div className="a-login">
      <div className="a-login-brand">
        <img src={logoWhite} alt="" width="480" height="178" />
        <h1>Green World Relocators</h1>
        <p>Website admin</p>
      </div>
      <div className="a-login-card">
        <h2>Sign in to manage your website</h2>
        <p>Add and edit moving guides, upload photos and publish changes to the live site.</p>
        <button type="button" className="a-btn primary big" onClick={start} disabled={busy}>
          <Svg name="github" size={20} />
          {busy ? 'Waiting for GitHub…' : 'Sign in with GitHub'}
        </button>
        {error && <p className="a-error" role="alert">{error}</p>}
        <p className="a-login-note">Only GitHub accounts with access to the website’s repository can sign in.</p>
      </div>
    </div>
  );
}

function AdminApp({ token, onLogout }) {
  const client = useRef(DEMO ? demoClient() : createClient(token)).current;
  const [me, setMe] = useState(null);
  const [guides, setGuides] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [view, setView] = useState(() => location.hash.slice(1) || 'list');
  const [toasts, setToasts] = useState([]);
  const [deploy, setDeploy] = useState(null); // { state, url }
  const [photoCache, setPhotoCache] = useState({}); // uploaded photos not yet deployed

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
      setGuides(await client.listGuides());
    } catch (e) {
      if (e instanceof AuthError) onLogout(e.message);
      else setLoadError(e.message);
    }
  }, [client, onLogout]);

  useEffect(() => {
    (DEMO ? Promise.resolve({ user: { login: 'demo', avatar_url: '' }, canEdit: true }) : client.me()).then(setMe, handleError);
    reload();
  }, [client, reload, handleError]);

  // Keep the view in the address bar so refresh and the back button work.
  useEffect(() => {
    const onHash = () => setView(location.hash.slice(1) || 'list');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (v) => {
    location.hash = v === 'list' ? '' : v;
    setView(v);
    window.scrollTo(0, 0);
  };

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

  if (me && !me.canEdit) {
    return (
      <div className="a-login">
        <div className="a-login-card">
          <h2>No access to this website</h2>
          <p>You are signed in as <strong>{me.user.login}</strong>, but this GitHub account cannot edit the website. Ask the owner to add you as a collaborator on the repository.</p>
          <button type="button" className="a-btn ghost" onClick={() => onLogout()}>Sign out</button>
        </div>
      </div>
    );
  }

  const editing = view !== 'list';
  return (
    <div className={`a-shell${editing ? ' is-editing' : ''}`}>
      <aside className="a-side">
        <a className="a-side-brand" href="#" onClick={(e) => { e.preventDefault(); go('list'); }}>
          <img src={logoWhite} alt="" width="480" height="178" />
          <span>Website admin</span>
        </a>
        <nav className="a-side-nav" aria-label="Admin">
          <a href="#" className="active" onClick={(e) => { e.preventDefault(); go('list'); }}><Svg name="edit" /> Moving guides</a>
          <a href="/" target="_blank" rel="noopener noreferrer"><Svg name="external" /> View website</a>
          <a href="/blog/" target="_blank" rel="noopener noreferrer"><Svg name="external" /> View blog</a>
        </nav>
        {deploy && (
          <div className={`a-deploy ${deploy.state}`}>
            <span className="a-dot" />
            <div>
              <strong>{{ pending: 'Updating website…', success: 'Website is up to date', failure: 'Website update failed' }[deploy.state]}</strong>
              <p>{{ pending: 'Usually takes about a minute.', success: 'Your latest changes are live.', failure: 'Your change is saved in GitHub.' }[deploy.state]}</p>
              {deploy.url && <a href={deploy.url} target="_blank" rel="noopener noreferrer">Build details</a>}
            </div>
          </div>
        )}
        <div className="a-side-user">
          {me?.user.avatar_url && <img src={me.user.avatar_url} alt="" width="32" height="32" />}
          <span>{me?.user.login ?? '…'}</span>
          <button type="button" className="a-icon-btn" onClick={() => onLogout()} aria-label="Sign out" title="Sign out"><Svg name="logout" /></button>
        </div>
      </aside>

      <main className="a-main">
        {loadError ? (
          <div className="a-empty">
            <h2>Could not load your guides</h2>
            <p>{loadError}</p>
            <button type="button" className="a-btn primary" onClick={reload}>Try again</button>
          </div>
        ) : !guides ? (
          <div className="a-loading"><span className="a-spinner" /> Loading your guides…</div>
        ) : editing ? (
          <Editor
            key={view}
            client={client}
            guides={guides}
            file={view === 'new' ? null : guides.find((g) => g.path === decodeURIComponent(view))}
            photoCache={photoCache}
            addPhoto={(path, dataUrl) => setPhotoCache((c) => ({ ...c, [path]: dataUrl }))}
            onBack={() => go('list')}
            onSaved={(file, commit, message) => {
              setGuides((all) => [...all.filter((g) => g.path !== file.previousPath && g.path !== file.path), ...(file.deleted ? [] : [file])]);
              toast({ kind: 'success', title: message, text: 'The website is updating. It usually takes about a minute.' });
              trackDeploy(commit);
              if (file.deleted) go('list');
              else if (file.path !== decodeURIComponent(view)) go(encodeURIComponent(file.path));
            }}
            onError={handleError}
          />
        ) : (
          <Dashboard guides={guides} photoCache={photoCache} onOpen={(path) => go(encodeURIComponent(path))} onNew={() => go('new')} onRefresh={reload} />
        )}
      </main>
      <Toasts toasts={toasts} dismiss={(id) => setToasts((all) => all.filter((t) => t.id !== id))} />
    </div>
  );
}

function Root() {
  const [token, setToken] = useState(() => (DEMO ? 'demo' : savedToken()));
  const [error, setError] = useState('');
  const logout = useCallback((message = '') => {
    clearToken();
    setToken(null);
    setError(message);
  }, []);
  if (!token) return <LoginScreen error={error} onToken={(t) => { saveToken(t); setToken(t); }} />;
  return <AdminApp token={token} onLogout={logout} />;
}

createRoot(document.getElementById('admin')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

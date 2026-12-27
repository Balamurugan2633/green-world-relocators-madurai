// Live preview inside the admin: renders the real guide or article page with the site's own
// components and styles, from the draft the editor sends.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '../styles.css';
import App from '../App.jsx';
import { normaliseGuide } from '../blog.js';
import { normalisePost } from '../posts.js';

function Preview() {
  const [page, setPage] = useState(null);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== location.origin || e.data?.type !== 'gwr-preview') return;
      if (e.data.kind === 'post') {
        const post = normalisePost(e.data.data);
        setPage({ type: 'post', path: `blog/${post.slug}/`, post });
      } else {
        const guide = normaliseGuide(e.data.data);
        setPage({ type: 'guide', path: `blog/${guide.slug}/`, guide });
      }
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage('gwr-preview-ready', location.origin);
    // Links would leave the preview; keep the editor in place.
    const stop = (e) => e.target.closest('a[href]') && e.preventDefault();
    document.addEventListener('click', stop, true);
    return () => {
      window.removeEventListener('message', onMessage);
      document.removeEventListener('click', stop, true);
    };
  }, []);

  return page && <App page={page} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);

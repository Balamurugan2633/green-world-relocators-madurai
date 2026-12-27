// Live preview inside the admin: renders the real guide page with the site's own
// components and styles, from the draft the editor sends.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '../styles.css';
import App from '../App.jsx';
import { normaliseGuide } from '../blog.js';

function Preview() {
  const [guide, setGuide] = useState(null);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== location.origin || e.data?.type !== 'gwr-guide') return;
      setGuide(normaliseGuide(e.data.guide));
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

  if (!guide) return null;
  return <App page={{ type: 'guide', path: `blog/${guide.slug}/`, guide }} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Preview />
  </StrictMode>,
);

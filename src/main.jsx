import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import './styles.css';
import App from './App.jsx';
import { pageForLocation, pages } from './pages.js';

const root = document.getElementById('root');
// Prerendered pages name their path; the dev server works it out from the URL.
const page = pages.find((p) => p.path === root.dataset.page) ?? pageForLocation(window.location.pathname);
const app = (
  <StrictMode>
    <App page={page} />
  </StrictMode>
);

// Production HTML is prerendered; the dev server starts empty.
if (root.firstElementChild) hydrateRoot(root, app);
else {
  if (page.title) document.title = page.title;
  createRoot(root).render(app);
}

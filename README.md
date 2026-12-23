# Green World Relocators – Madurai landing page

React + Vite single-page site.

    npm install
    npm run dev       # development, http://localhost:5173
    npm run build     # production files in dist/
    npm run preview   # check the production build

- **Text, phone number, services, areas, FAQs:** `src/content.js`
  (the hero, introduction and section headings are in `src/components/`)
- **Title and search description:** `index.html`
- **Colours and layout:** `src/styles.css`
- **Images:** the site uses the compressed copies in `src/assets/img/`; the originals in `assets/` are not deployed.

To publish, run `npm run build` and upload the contents of `dist/` to the web root.

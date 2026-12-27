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

## Blog / moving guides

- **Guides:** `src/blog.js`. Each entry becomes its own page at `/blog/<slug>/`, with its
  own title, description, canonical link and FAQs. `npm run build` also writes `sitemap.xml`
  with every page.
- To add a guide, copy an entry, give it a new `slug`, and write content that is genuinely
  specific to that route. Pages where only the city name changes will not rank.
- After publishing, submit `https://madurai.gwrelocator.com/sitemap.xml` in Google Search Console.

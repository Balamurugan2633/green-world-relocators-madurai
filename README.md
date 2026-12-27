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

- **Guides:** one JSON file per guide in `content/guides/`. Each becomes its own page at
  `/blog/<slug>/` with its own title, description, canonical link and FAQs. The build also
  writes `sitemap.xml` with every page.
- Write content that is genuinely specific to each route. Pages where only the city name
  changes will not rank.

## Admin panel (/admin)

Open `https://<site>/admin/`, log in with GitHub, and add or edit guides and photos. Each
Publish saves to GitHub and Vercel rebuilds the site in about a minute. Only GitHub accounts
with write access to the repository can log in and save.

One-time setup:

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: `https://green-world-relocators-madurai.vercel.app`
   - Authorization callback URL: `https://green-world-relocators-madurai.vercel.app/api/callback`
2. Copy the Client ID and generate a Client secret.
3. Vercel → project → Settings → Environment Variables: add `GITHUB_CLIENT_ID` and
   `GITHUB_CLIENT_SECRET`, then redeploy.
4. When the site moves to its own domain, change both URLs in the OAuth App, and
   `site_url` / `display_url` in `public/admin/config.yml`.

The login code is in `api/auth.js` and `api/callback.js`.

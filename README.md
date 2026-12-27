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

## Blog articles

- **Articles:** one JSON file per article in `content/posts/`, with the text in Markdown
  (`## heading`, `**bold**`, `- list`, `1. step`, `> tip`, `[link](url)`). Each becomes its own page at
  `/blog/<slug>/` with date, category, reading time, an "In this article" list and BlogPosting
  data for Google. The newest three also appear on the homepage.
- Articles and guides share `/blog/`, so the build stops if two use the same web address.

## Admin panel (/admin)

A custom admin app (`admin/`, code in `src/admin/`). Open `https://<site>/admin/` and sign in
with GitHub to write articles, add or edit moving guides, hide or delete them and upload photos, with a live preview of
the real page. Each Publish commits to GitHub; Vercel rebuilds the site in about a minute,
and the admin shows when it is live. Only GitHub accounts with write access to the
repository can sign in. Uploaded photos are resized to WebP and saved in `public/uploads/`.

To try the admin locally without signing in: `npm run dev`, then open
`http://localhost:5173/admin/?demo` (reads local guides, saves nothing).

One-time setup:

1. GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: `https://green-world-relocators-madurai.vercel.app`
   - Authorization callback URL: `https://green-world-relocators-madurai.vercel.app/api/callback`
2. Copy the Client ID and generate a Client secret.
3. Vercel → project → Settings → Environment Variables: add `GITHUB_CLIENT_ID` and
   `GITHUB_CLIENT_SECRET`, then redeploy.
4. When the site moves to its own domain, change both URLs in the OAuth App, and `SITE_URL` in `src/admin/github.js`.

The login code is in `api/auth.js` and `api/callback.js`.

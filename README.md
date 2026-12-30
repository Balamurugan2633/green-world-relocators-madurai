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
with the admin username and password to write articles, add or edit moving guides, hide or
delete them and upload photos, with a live preview of the real page. Each Publish saves the
change to the GitHub repository; Vercel rebuilds the site in about a minute, and the admin
shows when it is live. Uploaded photos are resized to WebP and saved in `public/uploads/`.

To try the admin locally without signing in: `npm run dev`, then open
`http://localhost:5173/admin/?demo` (reads local guides, saves nothing).

### One-time setup

Vercel → project → Settings → Environment Variables. Add these, then redeploy:

| Name | Value |
|---|---|
| `ADMIN_USERNAME` | the admin username |
| `ADMIN_PASSWORD` | the admin password |
| `GITHUB_TOKEN` | a fine-grained GitHub token (below) |
| `SESSION_SECRET` | optional: any long random text. Changing it signs everyone out |

The password is never in the code, because the repository is public.

To make `GITHUB_TOKEN`: GitHub → Settings → Developer settings → Personal access tokens →
Fine-grained tokens → Generate new token. Repository access: only this repository.
Permissions: **Contents: Read and write** and **Commit statuses: Read-only**. Pick an
expiry date and renew the token before then; the admin says so when it has expired.

How it works: `api/login.js` checks the username and password and gives the browser a signed
session for 7 days (5 wrong tries lock that address for 10 minutes). `api/github.js` adds
the GitHub token on the server, so the browser never sees it, and only allows reading this
repository and changing files in `content/` and `public/uploads/`.

The site is served at `https://madurai.gwrelocator.com/`. DNS for gwrelocator.com is managed
by Vercel (nameservers `ns1.vercel-dns.com` and `ns2.vercel-dns.com`). To move it to another
domain, replace that address in `src/content.js`, `index.html`, `public/robots.txt` and
`src/admin/github.js`, then submit the new sitemap in Search Console.

# Jaineela — Digital Restaurant Menu

A responsive restaurant website and QR-ready digital menu built with React, Vite, Tailwind CSS and Framer Motion. Menu data, categories, uploaded images and administrator accounts are stored by a separate Express API using SQLite; the browser is not the database.

## What is included

- Restaurant landing page, live searchable/category-filtered menu and featured dishes.
- Protected admin sign-in and dashboard to add, edit, remove and mark menu items unavailable; manage categories and view menu statistics.
- Restaurant QR generator with editable destination and PNG download.
- HTTP-only admin session cookie, hashed server-side password, input validation, login rate limiting, upload size/type limits and allowed-origin checks.
- SEO metadata, page titles, Restaurant JSON-LD, favicon, robots.txt and sitemap.xml.
- Sample categories and menu data are inserted into a new database automatically.

## Requirements

- Node.js 20 LTS or later and npm.
- Windows PowerShell, macOS Terminal, or a Linux shell.

## Run locally

1. Install the project dependencies:

   ```sh
   npm install
   ```

2. Create a private environment file by copying `.env.example` to `.env`. In PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Edit `.env` before starting the API:

   - Set `JWT_SECRET` to a unique random value of at least 32 characters.
   - Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters. These are server-only environment variables; never add them to a `VITE_` variable.
   - Keep `CLIENT_ORIGIN=http://localhost:5173` for local development.
   - Set `PUBLIC_MENU_URL` to the URL that a printed QR code should open. For local testing, use `http://localhost:5173/menu`.

4. Start the frontend and API together:

   ```sh
   npm run dev
   ```

5. Visit `http://localhost:5173` for the restaurant site, `http://localhost:5173/menu` for the customer menu, and `http://localhost:5173/admin/login` for the owner sign-in. The API listens on port 3001.

The SQLite database is created at `server/data/menu.sqlite`; uploaded images are written to `server/uploads`. Both directories are ignored by Git. Back up these files before replacing the local database. To initialize a clean sample database, stop the server and remove only the database files you intend to replace.

## Production deployment

The frontend is a static Vite build. The Express API needs a persistent disk for the SQLite database and uploaded images. Do not deploy this SQLite setup to an ephemeral/serverless filesystem: database writes would not be durable. A straightforward production setup is a static frontend on Netlify or Vercel and the API on a Node host with a persistent volume (for example, Render with a paid persistent disk).

### 1. Deploy the API

Create a Node web service from this repository:

- Build command: `npm install`
- Start command: `npm start`
- Node version: 20 LTS or later
- Attach a persistent disk and set:
  - `DATABASE_PATH=/var/data/menu.sqlite`
  - `UPLOAD_DIR=/var/data/uploads`
- Run one API instance for this SQLite deployment. Do not mount the same SQLite file into multiple independently running API instances.
- Add server environment variables:
  - `NODE_ENV=production`
  - `PORT` (use the platform-provided port)
  - `JWT_SECRET` (unique random value, 32+ characters)
  - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (private; strong unique password)
  - `CLIENT_ORIGIN=https://YOUR-FRONTEND-DOMAIN` (exact origin, no path; comma-separate explicitly approved origins if needed)
  - `PUBLIC_MENU_URL=https://YOUR-FRONTEND-DOMAIN/menu`

The API initializes tables and sample content on first launch. The initial administrator is inserted once. Changing `ADMIN_PASSWORD` later does not overwrite the stored account hash; rotate it in the server-side `admins` table through a controlled database maintenance process.

### 2. Deploy the frontend

#### GitHub Pages

This repository includes a GitHub Actions workflow for `https://digheprasad.github.io/hoteljaineela/`. It builds with the project-site base path, creates the SPA fallback, deploys the Pages artifact, and refreshes the compiled files at the repository root for branch-based Pages. Push to `main` to publish; no Pages source change is required.

To load live menu data and enable admin functions, set the Actions variable `VITE_API_URL` to the public HTTPS origin of the separately hosted API (no trailing slash and no `/api` suffix). Configure that API's `CLIENT_ORIGIN` as `https://digheprasad.github.io` and `PUBLIC_MENU_URL` as `https://digheprasad.github.io/hoteljaineela/menu`.

The API host must allow credentialed CORS from the GitHub Pages origin. Without the API, customer pages show clearly marked sample dishes; these are not saved or synced. Menu edits, login and image uploads require a deployed API with persistent storage.

#### Netlify or Vercel

For Netlify or Vercel, import the repository and set:

- Build command: `npm run build`
- Publish/output directory: `dist`
- `VITE_API_URL=https://YOUR-API-HOST` (API origin only, no `/api` suffix)
- `VITE_SITE_URL=https://YOUR-FRONTEND-DOMAIN` (canonical public origin)

The included `netlify.toml` and `vercel.json` proxy API and uploads through the frontend domain and provide client-side route fallback. Replace `YOUR-BACKEND-HOST.example` with the API's HTTPS host. Leave `VITE_API_URL` empty when using these same-origin proxy rules; set it to `https://YOUR-API-HOST` only when intentionally calling the API directly. Same-origin proxying avoids third-party-cookie restrictions. Configure the API host's `CLIENT_ORIGIN` to the final deployed frontend origin so authenticated requests are accepted. The admin session cookie is HTTP-only and secure in production.

After deployment, test `/`, `/menu`, `/admin/login`, menu search/filtering, an admin menu edit, image upload and the QR download. Keep the API disk attached and configure regular database/disk backups.

## Google Search Console

1. Replace the example hostname in `web/index.html`, `public/robots.txt`, and `public/sitemap.xml` with the production domain. Set `VITE_SITE_URL` to that same canonical origin and rebuild.
2. Add the site as a Domain or URL-prefix property in Google Search Console.
3. For HTML-tag verification, replace `REPLACE_WITH_GOOGLE_SEARCH_CONSOLE_TOKEN` in `web/index.html` with the token Google provides, deploy, then click Verify. DNS verification is also supported by Google.
4. Open `https://YOUR-FRONTEND-DOMAIN/sitemap.xml` and submit that URL under **Sitemaps** in Search Console.
5. Confirm `https://YOUR-FRONTEND-DOMAIN/robots.txt` points to the deployed sitemap. Admin routes are excluded from crawling.

The restaurant name is set to Jaineela and the location to Sangola, Maharashtra. Confirm the menu, opening hours, map pin, imagery and example domain before going live. Images use remote Unsplash demo URLs; replace them with licensed hotel photography for production.

## Useful commands

- `npm run dev` — frontend and API with reload.
- `npm run build` — production frontend build.
- `npm run preview` — preview the static build locally.
- `npm start` — start only the API.
- `npm run lint` — lint project source.

## Environment variables

See `.env.example` for the full list. Only `VITE_*` variables are embedded into the frontend build and therefore public. Never put passwords, JWT secrets or other private credentials in `VITE_*` variables.

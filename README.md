# TX Ropers Construction

Public website for TX Ropers Construction, LLC — Bellville, Texas.

## Pages

- **Home** — Brand hero, featured services, quote process
- **Services** — Residential and commercial service lists, including barndominiums
- **Projects** — Photo gallery (`public/projects/` + `src/data/projects.ts`)
- **About** — Mission, credentials, service area, hours
- **Contact** — Office phone/email and quote request form
- **Privacy** — Quote-form and review-form privacy note
- **Testimonials** — Approved customer comments at `/testimonials`
- **Leave a Review** — Customer review form at `/review`
- **Photo uploads** — Unlisted office page at `/office/photos`

## Hours

Monday–Friday, 8:00 a.m.–5:00 p.m. Closed Saturday and Sunday.

## Employee console

The employee console source is still in `src/employee/`, but it is disabled on the public site. The Login button is hidden, `/employee` returns visitors to the home page, and the old demo passwords are removed.

Do not turn it back on until a real backend is connected. The previous local demo stored employee records, time entries, and GPS in the browser.

## Adding project photos

Jayce can add photos without a code change at the unlisted page `/office/photos`, after Supabase is configured. See **[LAUNCH.md](./LAUNCH.md)**.

Developers can still drop images into `public/projects/` and register them in `src/data/projects.ts`. The build writes compressed thumbnails to `public/projects/thumbs/`.

## Contact (as shown on site)

- Office: 979-353-1292
- Email: sales@txropersconstruction.com
- Address: 3016 Newsom Rd, Bellville, TX 77418
- Hours: Monday–Friday, 8:00 a.m.–5:00 p.m.

## Deploy on Render

This is a static Vite site. On [Render](https://dashboard.render.com):

1. **New → Static Site** (not a Web Service)
2. Connect **`jayce-app/ACAC`**
3. Use these exact fields:

   | Field | Value |
   |---|---|
   | Branch | `cursor/tx-ropers-website-9034` |
   | Build Command | `npm ci && npm run build` |
   | Publish Directory | `dist` |
   | NODE_VERSION (env) | `22` |

   Do not put the build command in Publish Directory. Do not use branch `main` (that is the ACAC site).

4. Add a rewrite: source `/*` → destination `/index.html`, action **Rewrite**

See **[LAUNCH.md](./LAUNCH.md)** for the quote form, photo storage, Render rewrite, and domain DNS steps.

## Brand assets

Put your real logo at **`public/logo.jpg`**. Header and footer use that file only.

- `public/logo.jpg` — official logo
- `public/hero.jpg` — home hero photo

# Launch checklist — TX Ropers Construction

This file is for Jayce. Code changes are in the pull request. These steps are the ones that still have to be done by hand. Do not merge until you are ready.

The live preview is still `https://tx-ropers-construction.onrender.com/`. The public domain should become `https://www.txropersconstruction.com`.

## Already true today

- DNS for `txropersconstruction.com` is on Google Cloud DNS (`ns-cloud-e*.googledomains.com`).
- The website currently points at Squarespace:
  - apex `A` records: Squarespace IPs
  - `www` `CNAME`: `ext-sq.squarespace.com`
- Google email is already set up. **Leave these records alone:**
  - `MX` → `aspmx.l.google.com` and the `alt*.aspmx.l.google.com` hosts
  - `TXT` SPF: `v=spf1 include:_spf.google.com ~all`
  - `TXT` DKIM: `google._domainkey.txropersconstruction.com`
- No Supabase URL is configured on the live Render site. The employee console was a browser-only demo.

## 1. Render rewrite (needed even after this PR)

Direct loads of `/services`, `/projects`, and the other pages currently return **Not Found**. This repo already asks for a rewrite, but the live Static Site is not applying it.

In the Render Dashboard:

1. Open the **tx-ropers-construction** Static Site
2. Go to **Redirects/Rewrites**
3. Add a rule:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** Rewrite
4. Save

This PR also prerenders each public route to its own HTML file, so those pages can load even before the rewrite is saved. Keep the rewrite anyway so client-side refreshes stay reliable.

If this service was created from `render.yaml`, confirm the rewrite is actually listed on that Redirects/Rewrites page. Blueprint rules do not always appear on a site that was created by hand.

## 2. Quote form

The form posts to FormSubmit, which emails `sales@txropersconstruction.com`. No new account is required.

1. After the new site is live, submit the quote form once
2. Open the **sales@** inbox and click FormSubmit’s activation link
3. Submit the form again and confirm the message arrives

Until that activation click, the form will show an error and the office phone number. It will not show a fake success.

Spam protection on the form: a hidden field and a short delay check. FormSubmit also filters spam.

## 2b. Customer review form

Email customers this link:

`https://www.txropersconstruction.com/review`

The form uses the same FormSubmit delivery as the quote form, so the same one-time sales@ activation covers both. Answers go only to the office. Nothing is published automatically.

To add an approved review to the homepage later:

1. Open the review email and confirm the consent line says **YES**
2. Edit `src/data/reviews.ts` and add the customer name and approved quote to `items`
3. Commit and deploy

Leave `items` empty until you have a real approved review.

## 3. Hidden photo uploader

Jayce adds photos at:

`https://www.txropersconstruction.com/office/photos`

That URL is not linked in the public navigation. Visitors will not see it unless they are given the address.

Uploads need a free Supabase project. Do **not** reuse an ACAC project.

1. Create a free account at [https://supabase.com](https://supabase.com) if you do not already have one
2. New project, region closest to Texas
3. SQL Editor → paste `supabase/site-schema.sql` → Run
4. Authentication → Providers → Email: turn **off** public sign-ups
5. Authentication → Users → Add user for the office email and a password you choose
6. Project Settings → API: copy **Project URL** and **anon public** key (not the service role key)
7. Render → tx-ropers-construction → Environment:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
8. Redeploy so the static build can read those values

Until those two environment variables are set, the hidden page will say photo storage is not connected. Existing gallery photos still show.

## 4. Domain move (do this after the Render site looks right)

Do not change Google email records.

1. Render → tx-ropers-construction → Settings → Custom Domains
2. Add `www.txropersconstruction.com`
3. Add `txropersconstruction.com` if Render does not add the apex automatically
4. In Google Cloud DNS / Squarespace Domains DNS:
   - Change `www` from `CNAME ext-sq.squarespace.com` to `CNAME tx-ropers-construction.onrender.com`
   - Replace the apex Squarespace `A` records with one `A` record pointing to `216.24.57.1`
   - Leave every `MX` and Google `TXT` / DKIM record as it is
5. Back in Render, click **Verify**
6. Wait for HTTPS, then open `https://www.txropersconstruction.com/`

If Render shows a different apex IP or asks for an `ALIAS`/`ANAME`, use the values on the Custom Domains screen. Those values win over this note.

## 5. After DNS switches

- Confirm `/`, `/services`, `/projects`, `/about`, `/contact`, `/privacy` load on refresh
- Confirm the quote form delivers to sales@
- Confirm `/review` loads directly and delivers to sales@
- Confirm `/office/photos` is unlisted and requires sign-in
- Confirm the employee Login button is gone

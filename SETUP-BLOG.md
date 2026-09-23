# Setting up the blog & admin panel (Supabase)

This adds a password-protected admin panel at `/admin` where you write and
publish posts, and a public blog at `/blog`. It uses **Supabase** for both
the database (post content) and file storage (cover images) — one project
covers both, plus two secrets you set yourself.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Pick a name, a database password (save it, you'll need it below), and a
   region close to your users. Free tier is plenty for a personal blog.

## 2. Get your database connection string

1. In the project → **Project Settings → Database → Connection string**.
2. Select the **Transaction** pooler tab (port `6543`) — this is the one
   that works from Vercel's serverless functions. Copy it and fill in the
   password you set in step 1.
3. Set that as `DATABASE_URL`.

> Don't use the "Session" or "Direct connection" strings for the app itself —
> those aren't safe under serverless traffic. The Transaction pooler is.

The posts table is created automatically the first time the app talks to
the database — no manual migration step.

## 3. Get your API keys

1. **Project Settings → API**.
2. Copy the **Project URL** → set as `SUPABASE_URL`.
3. Copy the **service_role** secret key (not the `anon` public one) → set as
   `SUPABASE_SERVICE_ROLE_KEY`. This key bypasses row-level security, which
   is why it must only ever be used server-side (as this app does) and never
   exposed to the browser.

## 4. Create the image storage bucket

1. In the Supabase dashboard → **Storage** → **New bucket**.
2. Name it exactly `blog-images`.
3. Toggle **Public bucket** on, so cover images can be viewed by visitors
   without a signed URL. Create it.

## 5. Set your admin secrets

In Vercel → **Settings → Environment Variables**, add these for Production
(and Preview, if you use it):

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | The password you'll type in at `/admin/login`. Pick something strong — this is the only thing protecting your admin panel. |
| `ADMIN_SESSION_SECRET` | A long random string used to sign login sessions. Generate one locally with `openssl rand -hex 32`. |

Add `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from
steps 2–3 the same way.

For local development, copy `.env.example` to `.env.local` and fill in all
five values.

## 6. Deploy

Push your changes (or redeploy). Once live:

- Go to `https://toolbench.cc/admin/login` and sign in with your `ADMIN_PASSWORD`.
- Write a post, add a cover image, and click **Publish**.
- It appears at `https://toolbench.cc/blog/your-post-slug` and on `/blog`.

## Notes

- `/admin` pages are marked `noindex` so they won't show up in search results,
  but the URL itself isn't secret from anyone who guesses it — the password
  is what protects it. Don't reuse a password from elsewhere.
- Drafts are never shown on the public site or in the sitemap — only posts
  with status "published" are.
- Supabase's free tier pauses a project after a week of no database activity.
  Visiting the Supabase dashboard or your live site (which queries the DB)
  resets that clock; if it does pause, one click in the dashboard resumes it.
- If you ever want more than one editor with separate logins, the current
  single-password setup would need to be swapped for real user accounts —
  ask and I can build that out (Supabase Auth would be a natural fit).

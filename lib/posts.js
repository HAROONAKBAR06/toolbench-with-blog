import postgres from "postgres";
import { slugify } from "@/lib/slug";

let client = null;

function getSql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error(
        "DATABASE_URL is not set. Add your Supabase pooled connection string — see SETUP-BLOG.md."
      );
    }
    // prepare:false is required for Supabase's transaction-mode pooler (PgBouncer),
    // which doesn't support prepared statements.
    client = postgres(url, { prepare: false, ssl: "require" });
  }
  return client;
}

let schemaReady = null;

/** Creates the posts table on first use. Safe to call repeatedly — no-ops after the first run per server instance. */
function ensureSchema() {
  if (!schemaReady) {
    const sql = getSql();
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        cover_image_url TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        published_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `.catch((err) => {
      // Don't cache a failure (e.g. wrong DATABASE_URL), retry on the next request.
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

/** Ensures a slug is unique by appending -2, -3, ... if needed. Pass excludeId when editing an existing post. */
async function uniqueSlug(baseSlug, excludeId = null) {
  await ensureSchema();
  const sql = getSql();
  let candidate = baseSlug;
  let n = 2;
  // Loop is bounded by n; in practice this resolves in one or two tries.
  while (true) {
    const rows = excludeId
      ? await sql`SELECT id FROM posts WHERE slug = ${candidate} AND id != ${excludeId} LIMIT 1`
      : await sql`SELECT id FROM posts WHERE slug = ${candidate} LIMIT 1`;
    if (rows.length === 0) return candidate;
    candidate = `${baseSlug}-${n}`;
    n += 1;
  }
}

export async function getAllPosts({ status } = {}) {
  await ensureSchema();
  const sql = getSql();
  const rows = status
    ? await sql`SELECT * FROM posts WHERE status = ${status} ORDER BY COALESCE(published_at, created_at) DESC`
    : await sql`SELECT * FROM posts ORDER BY created_at DESC`;
  return rows;
}

export async function getPostBySlug(slug) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT * FROM posts WHERE slug = ${slug} LIMIT 1`;
  return rows[0] || null;
}

export async function getPostById(id) {
  await ensureSchema();
  const sql = getSql();
  const rows = await sql`SELECT * FROM posts WHERE id = ${id} LIMIT 1`;
  return rows[0] || null;
}

export async function createPost({ title, excerpt, content, coverImageUrl, status, slug }) {
  await ensureSchema();
  const sql = getSql();
  const base = slugify(slug || title);
  const finalSlug = await uniqueSlug(base);
  const publishedAt = status === "published" ? new Date().toISOString() : null;
  const rows = await sql`
    INSERT INTO posts (slug, title, excerpt, content, cover_image_url, status, published_at)
    VALUES (${finalSlug}, ${title}, ${excerpt || ""}, ${content || ""}, ${coverImageUrl || null}, ${status || "draft"}, ${publishedAt})
    RETURNING *;
  `;
  return rows[0];
}

export async function updatePost(id, { title, excerpt, content, coverImageUrl, status, slug }) {
  await ensureSchema();
  const sql = getSql();
  const existing = await getPostById(id);
  if (!existing) throw new Error("Post not found");

  let finalSlug = existing.slug;
  const desiredBase = slugify(slug || title);
  if (desiredBase !== existing.slug) {
    finalSlug = await uniqueSlug(desiredBase, id);
  }

  // Set published_at the first time a post moves to "published"; keep it stable after that,
  // even if the post is later unpublished and republished.
  let publishedAt = existing.published_at;
  if (status === "published" && !existing.published_at) {
    publishedAt = new Date().toISOString();
  }

  const rows = await sql`
    UPDATE posts SET
      slug = ${finalSlug},
      title = ${title},
      excerpt = ${excerpt || ""},
      content = ${content || ""},
      cover_image_url = ${coverImageUrl || null},
      status = ${status || "draft"},
      published_at = ${publishedAt},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *;
  `;
  return rows[0];
}

export async function deletePost(id) {
  await ensureSchema();
  const sql = getSql();
  await sql`DELETE FROM posts WHERE id = ${id};`;
}

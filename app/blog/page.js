import Link from "next/link";
import { getAllPosts } from "@/lib/posts";

export const revalidate = 60;

const URL = "https://www.toolbench.cc/blog";

export const metadata = {
  title: "Blog",
  description: "Notes on building ToolBench, web development, and the tools behind the tools.",
  alternates: { canonical: URL },
  openGraph: { title: "ToolBench Blog", url: URL },
};

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogIndexPage() {
    let posts = [];
  try {
    posts = await getAllPosts({ status: "published" });
  } catch (err) {
    // Log the real reason so it shows up in Vercel → Logs.
    console.error("[blog] Could not load posts:", err?.message || err);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">/</span>
            <span>Blog</span>
          </div>
          <div className="spec-tag">FIG. 08 — BLOG</div>
          <h1>Notes from the workbench</h1>
          <p>Writing on building ToolBench, web development, and the tools behind the tools.</p>
        </div>
      </section>

      <div className="ruler" role="presentation" />

      <section className="section">
        <div className="container">
          {posts.length === 0 ? (
            <p className="blog-empty">No posts published yet — check back soon.</p>
          ) : (
            <div className="blog-grid">
              {posts.map((post) => (
                <Link href={`/blog/${post.slug}`} key={post.id} className="blog-card">
                  <div className="blog-card-shot">
                    {post.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.cover_image_url} alt="" />
                    ) : (
                      <div className="blog-card-shot-empty" aria-hidden="true" />
                    )}
                  </div>
                  <div className="blog-card-body">
                    <div className="blog-card-date">{formatDate(post.published_at)}</div>
                    <h3>{post.title}</h3>
                    {post.excerpt && <p>{post.excerpt}</p>}
                    <span className="blog-card-read">Read the post →</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

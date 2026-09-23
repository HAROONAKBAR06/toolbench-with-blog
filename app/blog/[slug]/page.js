import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";
import { getPostBySlug } from "@/lib/posts";

export const revalidate = 60;

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export async function generateMetadata({ params }) {
  let post = null;
  try {
    post = await getPostBySlug(params.slug);
  } catch {
    return {};
  }
  if (!post || post.status !== "published") return {};

  const url = `https://www.toolbench.cc/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt || undefined,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.excerpt || undefined,
      url,
      type: "article",
      images: post.cover_image_url ? [{ url: post.cover_image_url }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }) {
  let post = null;
  try {
    post = await getPostBySlug(params.slug);
  } catch {
    notFound();
  }
  if (!post || post.status !== "published") notFound();

  const html = DOMPurify.sanitize(marked.parse(post.content || ""));

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span className="sep">/</span>
            <Link href="/blog">Blog</Link>
            <span className="sep">/</span>
            <span>{post.title}</span>
          </div>
          <div className="spec-tag">{formatDate(post.published_at)}</div>
          <h1>{post.title}</h1>
          {post.excerpt && <p>{post.excerpt}</p>}
        </div>
      </section>

      <div className="ruler" role="presentation" />

      <section className="section">
        <div className="container">
          <article className="blog-post">
            {post.cover_image_url && (
              <div className="blog-post-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.cover_image_url} alt="" />
              </div>
            )}
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          </article>

          <div className="blog-post-footer">
            <Link href="/blog" className="btn btn-outline">← Back to all posts</Link>
          </div>
        </div>
      </section>
    </>
  );
}

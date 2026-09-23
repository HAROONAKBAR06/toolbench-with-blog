import { ALL_TOOLS, SECTIONS } from "@/data/registry";
import { getAllPosts } from "@/lib/posts";

export default async function sitemap() {
  const base = "https://www.toolbench.cc";
  const staticEntries = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    ...Object.keys(SECTIONS).map((s) => ({
      url: `${base}/${s}`,
      changeFrequency: "weekly",
      priority: 0.8,
    })),
    { url: `${base}/guides`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${base}/terms-of-service`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/cookies-policy`, changeFrequency: "yearly", priority: 0.3 },
  ];
  const toolEntries = ALL_TOOLS.map((t) => ({
    url: `${base}/${t.section}/${t.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  let postEntries = [];
  try {
    const posts = await getAllPosts({ status: "published" });
    postEntries = posts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
      lastModified: p.updated_at,
    }));
  } catch {
    // DB not configured yet at build time — sitemap still works without blog posts.
  }

  return [...staticEntries, ...toolEntries, ...postEntries];
}
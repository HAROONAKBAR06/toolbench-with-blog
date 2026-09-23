import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminAuthed } from "@/lib/auth";
import { getAllPosts } from "@/lib/posts";
import AdminTopBar from "@/components/admin/AdminTopBar";
import PostsTable from "@/components/admin/PostsTable";

export const dynamic = "force-dynamic";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminDashboardPage() {
  if (!isAdminAuthed()) redirect("/admin/login");

  const posts = await getAllPosts();
  const published = posts.filter((p) => p.status === "published").length;
  const drafts = posts.filter((p) => p.status === "draft").length;

  return (
    <>
      <AdminTopBar active="dashboard" />
      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h1>Posts</h1>
            <p>{published} published · {drafts} draft{drafts === 1 ? "" : "s"}</p>
          </div>
          <Link href="/admin/posts/new" className="btn btn-primary">+ New Post</Link>
        </div>
        <PostsTable posts={posts} />
      </section>
    </>
  );
}

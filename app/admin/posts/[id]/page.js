import { redirect, notFound } from "next/navigation";
import { isAdminAuthed } from "@/lib/auth";
import { getPostById } from "@/lib/posts";
import AdminTopBar from "@/components/admin/AdminTopBar";
import PostEditor from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function EditPostPage({ params }) {
  if (!isAdminAuthed()) redirect("/admin/login");

  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();

  const post = await getPostById(id);
  if (!post) notFound();

  return (
    <>
      <AdminTopBar />
      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h1>Edit Post</h1>
            <p>toolbench.cc/blog/{post.slug}</p>
          </div>
        </div>
        <PostEditor mode="edit" initialPost={post} />
      </section>
    </>
  );
}

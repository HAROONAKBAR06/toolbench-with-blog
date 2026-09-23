import { redirect } from "next/navigation";
import { isAdminAuthed } from "@/lib/auth";
import AdminTopBar from "@/components/admin/AdminTopBar";
import PostEditor from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default function NewPostPage() {
  if (!isAdminAuthed()) redirect("/admin/login");

  return (
    <>
      <AdminTopBar active="new" />
      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h1>New Post</h1>
            <p>Write in Markdown. Save as a draft, or publish right away.</p>
          </div>
        </div>
        <PostEditor mode="create" />
      </section>
    </>
  );
}

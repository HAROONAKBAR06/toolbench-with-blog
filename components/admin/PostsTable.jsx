"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function PostsTable({ posts }) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState(null);
  const [err, setErr] = useState("");

  async function handleDelete(post) {
    if (!confirm(`Delete "${post.title}"? This can't be undone.`)) return;
    setErr("");
    setDeletingId(post.id);
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete.");
      }
      router.refresh();
    } catch (e) {
      setErr(e.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (posts.length === 0) {
    return (
      <div className="admin-empty">
        <p>No posts yet.</p>
        <Link href="/admin/posts/new" className="btn btn-primary">Write your first post</Link>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      {err && <div className="admin-error">{err}</div>}
      <table className="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Status</th>
            <th>Updated</th>
            <th>Published</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>
                <div className="admin-post-title">{post.title}</div>
                <div className="admin-post-slug">/blog/{post.slug}</div>
              </td>
              <td>
                <span className={`admin-badge ${post.status === "published" ? "is-published" : "is-draft"}`}>
                  {post.status}
                </span>
              </td>
              <td>{formatDate(post.updated_at)}</td>
              <td>{formatDate(post.published_at)}</td>
              <td className="admin-row-actions">
                {post.status === "published" && (
                  <Link href={`/blog/${post.slug}`} target="_blank">View</Link>
                )}
                <Link href={`/admin/posts/${post.id}`}>Edit</Link>
                <button
                  type="button"
                  className="admin-delete-link"
                  onClick={() => handleDelete(post)}
                  disabled={deletingId === post.id}
                >
                  {deletingId === post.id ? "Deleting…" : "Delete"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

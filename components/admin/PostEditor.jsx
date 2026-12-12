"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { marked } from "marked";
import { slugify } from "@/lib/slug";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel rejects bodies over ~4.5 MB

/** Parses a fetch response as JSON; if the server sent HTML/plain text (e.g. a 413 from Vercel), gives a readable error. */
async function readJson(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    if (res.status === 413) return { error: "File is too large for the server (4 MB max)." };
    return { error: `Server error (${res.status}). ${text.slice(0, 120)}` };
  }
}

/** Downscales big photos in the browser so they fit under the upload limit. GIFs are sent as-is. */
async function prepareImage(file) {
  if (file.type === "image/gif" || file.size <= 1.5 * 1024 * 1024) {
    if (file.size > MAX_UPLOAD_BYTES) throw new Error("GIF is too large (4 MB max).");
    return file;
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.85, 0.7, 0.55]) {
    const blob = await new Promise((r) => canvas.toBlob(r, "image/webp", quality));
    if (blob && blob.size <= MAX_UPLOAD_BYTES) {
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
    }
  }
  throw new Error("Image is still too large after compressing. Try a smaller image.");
}

export default function PostEditor({ mode, initialPost }) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [content, setContent] = useState(initialPost?.content || "");
  const [coverImageUrl, setCoverImageUrl] = useState(initialPost?.cover_image_url || "");
  const [status, setStatus] = useState(initialPost?.status || "draft");
  const [showPreview, setShowPreview] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  function handleTitleChange(value) {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const ready = await prepareImage(file);
      const formData = new FormData();
      formData.append("file", ready);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setCoverImageUrl(data.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(nextStatus) {
    setError("");
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      excerpt: excerpt.trim(),
      content,
      coverImageUrl: coverImageUrl || null,
      status: nextStatus,
    };
    try {
      const url = mode === "edit" ? `/api/admin/posts/${initialPost.id}` : "/api/admin/posts";
      const method = mode === "edit" ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await readJson(res);
      if (!res.ok) throw new Error(data.error || "Failed to save.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!initialPost) return;
    if (!confirm(`Delete "${initialPost.title}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/posts/${initialPost.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to delete.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div className="post-editor">
      {error && <div className="admin-error">{error}</div>}

      <div className="editor-field">
        <label htmlFor="pe-title">Title</label>
        <input
          id="pe-title"
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="How I built ToolBench's PDF merger"
        />
      </div>

      <div className="editor-field">
        <label htmlFor="pe-slug">URL slug</label>
        <div className="editor-slug-row">
          <span>toolbench.cc/blog/</span>
          <input
            id="pe-slug"
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(slugify(e.target.value));
            }}
            placeholder="how-i-built-toolbenchs-pdf-merger"
          />
        </div>
      </div>

      <div className="editor-field">
        <label htmlFor="pe-excerpt">Excerpt</label>
        <textarea
          id="pe-excerpt"
          rows={2}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="One or two sentences shown on the blog list and in search results."
        />
      </div>

      <div className="editor-field">
        <label>Cover image</label>
        {coverImageUrl ? (
          <div className="editor-cover-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverImageUrl} alt="" />
            <button type="button" onClick={() => setCoverImageUrl("")}>Remove</button>
          </div>
        ) : (
          <div className="editor-cover-empty">No cover image set.</div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleCoverUpload}
          disabled={uploading}
        />
        {uploading && <span className="editor-uploading">Uploading…</span>}
      </div>

      <div className="editor-field">
        <div className="editor-content-head">
          <label htmlFor="pe-content">Content (Markdown)</label>
          <button type="button" className="editor-preview-toggle" onClick={() => setShowPreview((s) => !s)}>
            {showPreview ? "Edit" : "Preview"}
          </button>
        </div>
        {showPreview ? (
          <div
            className="prose editor-preview"
            dangerouslySetInnerHTML={{ __html: marked.parse(content || "*Nothing to preview yet.*") }}
          />
        ) : (
          <textarea
            id="pe-content"
            rows={20}
            className="editor-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={"## Heading\n\nWrite your post in Markdown. **Bold**, _italic_, [links](https://example.com), `code`, lists, and images all work."}
          />
        )}
      </div>

      <div className="editor-actions">
        <button type="button" className="btn btn-outline" onClick={() => handleSave("draft")} disabled={saving}>
          {saving ? "Saving…" : "Save Draft"}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => handleSave("published")} disabled={saving}>
          {saving ? "Saving…" : status === "published" && mode === "edit" ? "Update & Publish" : "Publish"}
        </button>
        {mode === "edit" && (
          <button type="button" className="editor-delete-btn" onClick={handleDelete} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete Post"}
          </button>
        )}
      </div>
    </div>
  );
}

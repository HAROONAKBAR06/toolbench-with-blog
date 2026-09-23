import { NextResponse } from "next/server";
import { isAdminAuthed } from "@/lib/auth";
import { updatePost, deletePost, getPostById } from "@/lib/posts";

export async function PUT(req, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid post id." }, { status: 400 });
  }

  const existing = await getPostById(id);
  if (!existing) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { title, excerpt, content, coverImageUrl, status, slug } = body || {};
  if (!title || !String(title).trim()) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }
  if (status && !["draft", "published"].includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  try {
    const post = await updatePost(id, { title, excerpt, content, coverImageUrl, status, slug });
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to update post." }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const id = Number(params.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Invalid post id." }, { status: 400 });
  }

  try {
    await deletePost(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to delete post." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { isAdminAuthed } from "@/lib/auth";
import { createPost } from "@/lib/posts";

export async function POST(req) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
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
    const post = await createPost({ title, excerpt, content, coverImageUrl, status, slug });
    return NextResponse.json({ post });
  } catch (err) {
    return NextResponse.json({ error: err.message || "Failed to create post." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { isAdminAuthed } from "@/lib/auth";
import { getSupabaseAdmin, BLOG_IMAGES_BUCKET } from "@/lib/supabaseAdmin";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export async function POST(req) {
  if (!isAdminAuthed()) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Unsupported file type. Use PNG, JPG, WEBP or GIF." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File is too large (8 MB max)." }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(BLOG_IMAGES_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(BLOG_IMAGES_BUCKET).getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err.message ||
          `Upload failed. Does the "${BLOG_IMAGES_BUCKET}" bucket exist and is it public? See SETUP-BLOG.md.`,
      },
      { status: 500 }
    );
  }
}

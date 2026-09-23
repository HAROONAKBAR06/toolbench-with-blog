import { createClient } from "@supabase/supabase-js";

export const BLOG_IMAGES_BUCKET = "blog-images";

let client = null;

export function getSupabaseAdmin() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error(
        "SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set — see SETUP-BLOG.md."
      );
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

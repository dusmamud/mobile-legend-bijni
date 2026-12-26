import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { SUPABASE_STORAGE_BUCKET } from "@/lib/supabase/env";
import { requireAdmin } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
  ["image/avif", "avif"],
]);

const MAX_BYTES = 5 * 1024 * 1024; // 5 MiB

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return NextResponse.json(
        {
          error:
            "Unsupported image format. Please upload JPEG, PNG, WebP, GIF, or AVIF.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const path = `products/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    const { error: uploadError } = await auth.supabase.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(path, buffer, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload failed:", uploadError);
      return NextResponse.json(
        { error: uploadError.message || "Unable to upload image to storage." },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = auth.supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(path);

    return NextResponse.json({ url: publicUrl, path }, { status: 201 });
  } catch (err) {
    console.error("POST /api/upload failed:", err);
    return NextResponse.json(
      { error: "Unable to process image upload." },
      { status: 500 }
    );
  }
}

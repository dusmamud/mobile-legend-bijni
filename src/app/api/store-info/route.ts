import { NextRequest, NextResponse } from "next/server";
import { getStoreInfo, updateStoreInfo } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { updateStoreInfoSchema } from "@/lib/validation";

export async function GET() {
  try {
    const storeInfo = await getStoreInfo();
    return NextResponse.json({ storeInfo });
  } catch (err) {
    console.error("GET /api/store-info failed:", err);
    return NextResponse.json(
      { error: "Unable to load store settings" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = updateStoreInfoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const storeInfo = await updateStoreInfo(auth.supabase, parsed.data);
    return NextResponse.json({ storeInfo });
  } catch (err) {
    console.error("PATCH /api/store-info failed:", err);
    return NextResponse.json(
      { error: "Unable to update store settings" },
      { status: 500 }
    );
  }
}

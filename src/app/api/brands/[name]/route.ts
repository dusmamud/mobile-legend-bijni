import { NextRequest, NextResponse } from "next/server";
import { deleteBrand } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ name: string }> };

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { name } = await context.params;
    const decoded = decodeURIComponent(name);
    const deleted = await deleteBrand(auth.supabase, decoded);
    if (!deleted) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/brands/[name] failed:", err);
    return NextResponse.json(
      { error: "Unable to delete brand" },
      { status: 500 }
    );
  }
}

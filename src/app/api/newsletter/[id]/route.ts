import { NextRequest, NextResponse } from "next/server";
import { deleteNewsletterSubscriber } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const deleted = await deleteNewsletterSubscriber(auth.supabase, id);
    if (!deleted) {
      return NextResponse.json({ error: "Subscriber not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/newsletter/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to remove subscriber" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { deleteReview, updateReview } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { updateReviewSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const review = await updateReview(auth.supabase, id, parsed.data);
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    return NextResponse.json({ review });
  } catch (err) {
    console.error("PATCH /api/reviews/[id] failed:", err);
    return NextResponse.json({ error: "Unable to update review" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const deleted = await deleteReview(auth.supabase, id);
    if (!deleted) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/reviews/[id] failed:", err);
    return NextResponse.json({ error: "Unable to delete review" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { deleteSpotlightSlide, updateSpotlightSlide } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { updateSpotlightSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateSpotlightSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const slide = await updateSpotlightSlide(auth.supabase, id, parsed.data);
    if (!slide) {
      return NextResponse.json({ error: "Slide not found" }, { status: 404 });
    }
    return NextResponse.json({ slide });
  } catch (err) {
    console.error("PATCH /api/spotlight/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to update spotlight slide" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const deleted = await deleteSpotlightSlide(auth.supabase, id);
    if (!deleted) {
      return NextResponse.json({ error: "Slide not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/spotlight/[id] failed:", err);
    return NextResponse.json(
      { error: "Unable to delete spotlight slide" },
      { status: 500 }
    );
  }
}

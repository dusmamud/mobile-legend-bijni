import { NextRequest, NextResponse } from "next/server";
import { createReview, getAllReviews, getPublishedReviews } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createReviewSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "true";

  if (includeAll) {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    try {
      const reviews = await getAllReviews(auth.supabase);
      return NextResponse.json({ reviews });
    } catch (err) {
      console.error("GET /api/reviews?all=true failed:", err);
      return NextResponse.json({ error: "Unable to load reviews" }, { status: 500 });
    }
  }

  try {
    const reviews = await getPublishedReviews();
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews failed:", err);
    return NextResponse.json({ error: "Unable to load reviews" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const review = await createReview(auth.supabase, parsed.data);
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews failed:", err);
    return NextResponse.json({ error: "Unable to create review" }, { status: 500 });
  }
}

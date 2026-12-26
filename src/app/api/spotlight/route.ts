import { NextRequest, NextResponse } from "next/server";
import {
  createSpotlightSlide,
  getActiveSpotlightSlides,
  getAllSpotlightSlides,
} from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createSpotlightSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const includeAll = req.nextUrl.searchParams.get("all") === "true";

  if (includeAll) {
    const auth = await requireAdmin();
    if (auth.errorResponse) return auth.errorResponse;
    try {
      const slides = await getAllSpotlightSlides(auth.supabase);
      return NextResponse.json({ slides });
    } catch (err) {
      console.error("GET /api/spotlight?all=true failed:", err);
      return NextResponse.json(
        { error: "Unable to load spotlight slides" },
        { status: 500 }
      );
    }
  }

  try {
    const slides = await getActiveSpotlightSlides();
    return NextResponse.json({ slides });
  } catch (err) {
    console.error("GET /api/spotlight failed:", err);
    return NextResponse.json(
      { error: "Unable to load spotlight slides" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = createSpotlightSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const slide = await createSpotlightSlide(auth.supabase, parsed.data);
    return NextResponse.json({ slide }, { status: 201 });
  } catch (err) {
    console.error("POST /api/spotlight failed:", err);
    return NextResponse.json(
      { error: "Unable to create spotlight slide" },
      { status: 500 }
    );
  }
}

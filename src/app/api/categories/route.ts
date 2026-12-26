import { NextRequest, NextResponse } from "next/server";
import {
  createCategory,
  getBrands,
  getCategoriesWithCounts,
  getStoreInfo,
} from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createCategorySchema } from "@/lib/validation";

export async function GET() {
  try {
    const [categories, brands, storeInfo] = await Promise.all([
      getCategoriesWithCounts(),
      getBrands(),
      getStoreInfo(),
    ]);
    return NextResponse.json({ categories, brands, storeInfo });
  } catch (err) {
    console.error("GET /api/categories failed:", err);
    return NextResponse.json(
      { error: "Unable to load catalog metadata" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const category = await createCategory(auth.supabase, parsed.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("POST /api/categories failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error && err.message.includes("duplicate key")
            ? "A category with this slug already exists."
            : "Unable to create category",
      },
      { status: 500 }
    );
  }
}

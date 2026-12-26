import { NextRequest, NextResponse } from "next/server";
import { createBrand, getBrands } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createBrandSchema } from "@/lib/validation";

export async function GET() {
  try {
    const brands = await getBrands();
    return NextResponse.json({ brands });
  } catch (err) {
    console.error("GET /api/brands failed:", err);
    return NextResponse.json({ error: "Unable to load brands" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = createBrandSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid brand name." },
        { status: 400 }
      );
    }

    const brand = await createBrand(auth.supabase, parsed.data.name);
    return NextResponse.json({ brand }, { status: 201 });
  } catch (err) {
    console.error("POST /api/brands failed:", err);
    return NextResponse.json({ error: "Unable to add brand" }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { createProduct, getProducts } from "@/lib/db";
import { requireAdmin } from "@/lib/supabase/server";
import { createProductSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const products = await getProducts({
      category: sp.get("category") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      q: sp.get("q") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      featured: sp.get("featured") === "true",
    });
    return NextResponse.json({ products, count: products.length });
  } catch (err) {
    console.error("GET /api/products failed:", err);
    return NextResponse.json(
      { error: "Unable to load products" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const product = await createProduct(auth.supabase, {
      name: d.name,
      brand: d.brand,
      categoryId: d.categoryId,
      price: d.price,
      mrp: Math.max(d.mrp, d.price),
      stock: d.stock,
      featured: d.featured ?? false,
      badge: d.badge || undefined,
      shortDescription: d.shortDescription,
      description: d.description,
      image: d.image,
      gallery: d.gallery,
      variants: d.variants ?? [],
      specs: d.specs ?? [],
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products failed:", err);
    return NextResponse.json(
      { error: "Unable to create product" },
      { status: 500 }
    );
  }
}

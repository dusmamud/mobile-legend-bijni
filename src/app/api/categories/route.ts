import { NextResponse } from "next/server";
import { getBrands, getCategoriesWithCounts, getStoreInfo } from "@/lib/db";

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

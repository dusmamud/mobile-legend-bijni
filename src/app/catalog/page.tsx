import type { Metadata } from "next";
import { Suspense } from "react";
import { getBrands, getCategoriesWithCounts, getProducts } from "@/lib/db";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata: Metadata = {
  title: "Catalog",
  description:
    "Browse the latest smartphones, audio, wearables, laptops, and accessories at Mobile Legends Bijni.",
};

interface CatalogPageProps {
  searchParams: Promise<{
    category?: string;
    brand?: string;
    sort?: string;
    q?: string;
  }>;
}

async function CatalogContent({ searchParams }: CatalogPageProps) {
  const sp = await searchParams;
  const [products, categories, brands] = await Promise.all([
    getProducts({
      category: sp.category,
      brand: sp.brand,
      sort: sp.sort,
      q: sp.q,
    }),
    getCategoriesWithCounts(),
    getBrands(),
  ]);

  return (
    <CatalogBrowser
      initialProducts={products}
      categories={categories}
      brands={brands}
    />
  );
}

export default function CatalogPage({ searchParams }: CatalogPageProps) {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "80px 24px", textAlign: "center", color: "var(--zinc-500)" }}>
          Loading catalog…
        </div>
      }
    >
      <CatalogContent searchParams={searchParams} />
    </Suspense>
  );
}

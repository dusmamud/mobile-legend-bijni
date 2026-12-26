import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getCategoriesWithCounts,
  getProductByIdOrSlug,
  getStoreInfo,
} from "@/lib/db";
import { ProductDetailClient } from "@/components/ProductDetailClient";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductByIdOrSlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  return {
    title: product.name,
    description: product.shortDescription,
  };
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, categories, storeInfo] = await Promise.all([
    getProductByIdOrSlug(slug),
    getCategoriesWithCounts(),
    getStoreInfo(),
  ]);

  if (!product) {
    notFound();
  }

  const category = categories.find((c) => c.id === product.categoryId);

  return (
    <ProductDetailClient
      product={product}
      categoryName={category?.name ?? "Catalog"}
      categorySlug={category?.slug ?? "smartphones"}
      storeInfo={storeInfo}
    />
  );
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100vh",
            background: "#f3f4f6",
            padding: "80px 24px",
            textAlign: "center",
            color: "var(--zinc-500)",
          }}
        >
          Loading product details…
        </div>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}

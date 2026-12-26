import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategoriesWithCounts, getInquiries, getProducts } from "@/lib/db";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Store Manager",
  description: "Manage Mobile Legends Bijni inventory and customer inquiries.",
};

async function AdminContent() {
  const [products, categories, inquiries] = await Promise.all([
    getProducts({ sort: "newest" }),
    getCategoriesWithCounts(),
    getInquiries(),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      categories={categories}
      initialInquiries={inquiries}
    />
  );
}

export default function AdminPage() {
  return (
    <div style={{ background: "#ffffff", minHeight: "100vh" }}>
      <section className="cat-hero">
        <div className="container-1400">
          <h1>
            Store Manager<span className="dot">.</span>
          </h1>
          <p className="cat-hero-sub">
            Add, edit, or delete products and manage customer inquiries.
          </p>
        </div>
      </section>

      <Suspense
        fallback={
          <div style={{ padding: "80px 24px", textAlign: "center", color: "var(--zinc-500)" }}>
            Loading store manager…
          </div>
        }
      >
        <AdminContent />
      </Suspense>
    </div>
  );
}

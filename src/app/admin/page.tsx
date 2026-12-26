import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategoriesWithCounts, getInquiries, getProducts } from "@/lib/db";
import { getAdminSession } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Store Manager",
  description: "Manage Mobile Legends Bijni inventory and customer inquiries.",
};

async function AdminContent() {
  const { supabase, user, isAdmin } = await getAdminSession();

  if (!user || !isAdmin) {
    return (
      <AdminDashboard
        initialProducts={[]}
        categories={[]}
        initialInquiries={[]}
        authState={{
          isAuthenticated: Boolean(user),
          isAdmin: false,
          userId: user?.id ?? null,
          userEmail: user?.email ?? null,
        }}
      />
    );
  }

  const [products, categories, inquiries] = await Promise.all([
    getProducts({ sort: "newest" }),
    getCategoriesWithCounts(),
    getInquiries(supabase),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      categories={categories}
      initialInquiries={inquiries}
      authState={{
        isAuthenticated: true,
        isAdmin: true,
        userId: user.id,
        userEmail: user.email ?? null,
      }}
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

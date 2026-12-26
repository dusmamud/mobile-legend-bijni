import type { Metadata } from "next";
import { Suspense } from "react";
import {
  getAllReviews,
  getAllSpotlightSlides,
  getBrands,
  getCategoriesWithCounts,
  getInquiries,
  getNewsletterSubscribers,
  getProducts,
  getStoreInfo,
} from "@/lib/db";
import { getAdminSession } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Store Manager",
  description:
    "Manage Mobile Legends Bijni inventory, inquiries, categories, homepage content, newsletter, and store settings.",
};

async function AdminContent() {
  const { supabase, user, isAdmin } = await getAdminSession();

  if (!user || !isAdmin) {
    return (
      <AdminDashboard
        initialProducts={[]}
        initialCategories={[]}
        initialBrands={[]}
        initialInquiries={[]}
        initialSubscribers={[]}
        initialReviews={[]}
        initialSlides={[]}
        initialStoreInfo={{
          name: "Mobile Legends Bijni",
          tagline: "",
          address: "",
          city: "",
          state: "",
          pincode: "",
          phone: "",
          whatsapp: "",
          email: "",
          hoursWeekday: "",
          hoursSunday: "",
          isMockData: false,
        }}
        authState={{
          isAuthenticated: Boolean(user),
          isAdmin: false,
          userId: user?.id ?? null,
          userEmail: user?.email ?? null,
        }}
      />
    );
  }

  const [
    products,
    categories,
    brands,
    inquiries,
    storeInfo,
    subscribers,
    reviews,
    slides,
  ] = await Promise.all([
    getProducts({ sort: "newest" }),
    getCategoriesWithCounts(),
    getBrands(),
    getInquiries(supabase),
    getStoreInfo(),
    getNewsletterSubscribers(supabase),
    getAllReviews(supabase),
    getAllSpotlightSlides(supabase),
  ]);

  return (
    <AdminDashboard
      initialProducts={products}
      initialCategories={categories}
      initialBrands={brands}
      initialInquiries={inquiries}
      initialSubscribers={subscribers}
      initialReviews={reviews}
      initialSlides={slides}
      initialStoreInfo={storeInfo}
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
            Manage products, variants, categories, homepage banners, reviews,
            inquiries, newsletter subscribers, and store settings.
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

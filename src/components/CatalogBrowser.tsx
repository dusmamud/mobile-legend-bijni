"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface CatalogBrowserProps {
  initialProducts: Product[];
  categories: Array<Category & { count: number }>;
  brands: string[];
}

export function CatalogBrowser({
  initialProducts,
  categories,
}: CatalogBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialBrand = searchParams.get("brand") ?? "all";
  const initialCategory = searchParams.get("category") ?? "all";
  const initialSort = searchParams.get("sort") ?? "featured";
  const initialQ = searchParams.get("q") ?? (initialBrand !== "all" ? initialBrand : "");

  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [sort, setSort] = useState(initialSort);
  const [q, setQ] = useState(initialQ);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  // Sync state when navigating via top navbar or footer links
  useEffect(() => {
    const urlCat = searchParams.get("category") ?? "all";
    const urlBrand = searchParams.get("brand") ?? "all";
    const urlSort = searchParams.get("sort") ?? "featured";
    const urlQ = searchParams.get("q") ?? (urlBrand !== "all" ? urlBrand : "");
    setCategory(urlCat);
    setBrand(urlBrand);
    setSort(urlSort);
    setQ(urlQ);
  }, [searchParams]);

  const fetchProducts = useCallback(
    async (params: { category: string; brand: string; sort: string; q: string }) => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (params.category !== "all") sp.set("category", params.category);
        if (params.brand !== "all") sp.set("brand", params.brand);
        if (params.sort && params.sort !== "featured") sp.set("sort", params.sort);
        // Avoid duplicating brand query when search box simply mirrors ?brand=
        const effectiveQ =
          params.brand !== "all" &&
          params.q.trim().toLowerCase() === params.brand.toLowerCase()
            ? ""
            : params.q.trim();
        if (effectiveQ) sp.set("q", effectiveQ);
        const res = await fetch(`/api/products?${sp.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { products: Product[] };
        setProducts(data.products);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const syncUrl = useCallback(
    (next: { category: string; brand: string; sort: string; q: string }) => {
      const sp = new URLSearchParams();
      if (next.category !== "all") sp.set("category", next.category);
      if (next.brand !== "all") sp.set("brand", next.brand);
      if (next.sort !== "featured") sp.set("sort", next.sort);
      const effectiveQ =
        next.brand !== "all" &&
        next.q.trim().toLowerCase() === next.brand.toLowerCase()
          ? ""
          : next.q.trim();
      if (effectiveQ) sp.set("q", effectiveQ);
      const qs = sp.toString();
      router.replace(qs ? `/catalog?${qs}` : "/catalog", { scroll: false });
    },
    [router]
  );

  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    const t = setTimeout(() => {
      fetchProducts({ category, brand, sort, q });
    }, 150);
    return () => clearTimeout(t);
  }, [category, brand, sort, q, fetchProducts]);

  const titleWord = useMemo(() => {
    if (brand !== "all") return brand;
    if (category !== "all") {
      const found = categories.find(
        (c) =>
          c.slug.toLowerCase() === category.toLowerCase() ||
          c.id.toLowerCase() === category.toLowerCase()
      );
      return found ? found.name : "Catalog";
    }
    return "Explore All";
  }, [brand, category, categories]);

  const applyFilter = (
    patch: Partial<{ category: string; brand: string; sort: string; q: string }>
  ) => {
    const next = {
      category: patch.category ?? category,
      brand: patch.brand ?? brand,
      sort: patch.sort ?? sort,
      q: patch.q ?? q,
    };
    setCategory(next.category);
    setBrand(next.brand);
    setSort(next.sort);
    setQ(next.q);
    syncUrl(next);
  };

  const handleSearchChange = (value: string) => {
    // Editing the search box overrides any locked ?brand= param naturally
    if (brand !== "all" && value.trim().toLowerCase() !== brand.toLowerCase()) {
      setBrand("all");
    }
    setQ(value);
    syncUrl({
      category,
      brand:
        brand !== "all" && value.trim().toLowerCase() !== brand.toLowerCase()
          ? "all"
          : brand,
      sort,
      q: value,
    });
  };

  return (
    <div className="cat-page">
      <section className="cat-hero">
        <div className="container-1400">
          <header className="cat-hero-head">
            <div>
              <h1>
                {titleWord}
                <span className="dot">.</span>
              </h1>
              <p className="cat-hero-sub">
                Experience the next generation of mobile technology.
              </p>
            </div>

            <div className="sort-pill-wrap">
              <span>Sort By</span>
              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => applyFilter({ sort: e.target.value })}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </header>

          <div className="cat-search-wrap">
            <Search size={20} aria-hidden="true" />
            <label htmlFor="catalog-search" className="sr-only">
              Search for models, brands, or features
            </label>
            <input
              id="catalog-search"
              type="text"
              value={q}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search models or brands..."
            />
          </div>
        </div>
      </section>

      <nav className="cat-pill-nav no-scrollbar" aria-label="Category filter">
        <div className="cat-pill-row">
          <button
            type="button"
            className={`cat-pill ${category === "all" ? "is-active" : ""}`}
            onClick={() => applyFilter({ category: "all" })}
          >
            All Products
          </button>
          {categories.map((c) => {
            const active =
              category.toLowerCase() === c.slug.toLowerCase() ||
              category.toLowerCase() === c.id.toLowerCase();
            return (
              <button
                key={c.id}
                type="button"
                className={`cat-pill ${active ? "is-active" : ""}`}
                onClick={() => applyFilter({ category: c.slug })}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </nav>

      <section className="cat-grid-section" aria-busy={loading}>
        <div className="container-1400">
          {products.length === 0 ? (
            <div className="empty-state">
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                No matching products found
              </h3>
              <p style={{ color: "var(--zinc-500)" }}>
                Try clearing your search or choosing another category.
              </p>
              <button
                type="button"
                className="btn btn-black"
                onClick={() =>
                  applyFilter({ category: "all", brand: "all", sort: "featured", q: "" })
                }
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="cat-product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

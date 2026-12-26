import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicSupabaseClient } from "./supabase/public";
import type {
  Category,
  Inquiry,
  InquiryStatus,
  Product,
  ProductSpec,
  ProductVariant,
  StoreInfo,
} from "./types";
import { slugify } from "./validation";

export interface ProductQuery {
  category?: string;
  brand?: string;
  q?: string;
  sort?: string;
  featured?: boolean;
}

interface StoreInfoRow {
  name: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours_weekday: string;
  hours_sunday: string;
  is_mock_data: boolean;
}

interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  sort_order: number;
}

interface ProductRow {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category_id: string;
  price: number | string;
  mrp: number | string;
  stock: number;
  featured: boolean;
  badge: string | null;
  short_description: string;
  description: string;
  image: string;
  gallery: string[] | null;
  variants: ProductVariant[] | null;
  specs: ProductSpec[] | null;
  created_at: string;
}

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  product_id: string | null;
  product_name: string | null;
  variant_label: string | null;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

function mapStoreInfo(row: StoreInfoRow): StoreInfo {
  return {
    name: row.name,
    tagline: row.tagline,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    hoursWeekday: row.hours_weekday,
    hoursSunday: row.hours_sunday,
    isMockData: row.is_mock_data,
  };
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    categoryId: row.category_id,
    price: Number(row.price),
    mrp: Number(row.mrp),
    stock: row.stock,
    featured: row.featured,
    badge: row.badge ?? undefined,
    shortDescription: row.short_description,
    description: row.description,
    image: row.image,
    gallery: Array.isArray(row.gallery) && row.gallery.length > 0 ? row.gallery : undefined,
    variants: Array.isArray(row.variants) ? row.variants : [],
    specs: Array.isArray(row.specs) ? row.specs : [],
    createdAt: row.created_at,
  };
}

function mapInquiry(row: InquiryRow): Inquiry {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email ?? undefined,
    productId: row.product_id ?? undefined,
    productName: row.product_name ?? undefined,
    variantLabel: row.variant_label ?? undefined,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

function sanitizeSearchTerm(raw: string): string {
  // Strip PostgREST filter syntax characters before passing to .or(...)
  return raw.replace(/[,()%*\\]/g, " ").trim();
}

export async function getStoreInfo(): Promise<StoreInfo> {
  const supabase = createPublicSupabaseClient();
  const { data, error } = await supabase
    .from("store_info")
    .select(
      "name, tagline, address, city, state, pincode, phone, whatsapp, email, hours_weekday, hours_sunday, is_mock_data"
    )
    .eq("id", 1)
    .single();

  if (error || !data) {
    throw new Error(`Failed to load store info: ${error?.message ?? "not found"}`);
  }

  return mapStoreInfo(data as StoreInfoRow);
}

export async function getCategoriesWithCounts(): Promise<
  Array<Category & { count: number }>
> {
  const supabase = createPublicSupabaseClient();
  const [{ data: cats, error: catErr }, { data: prodCats, error: prodErr }] =
    await Promise.all([
      supabase
        .from("categories")
        .select("id, slug, name, description, image, sort_order")
        .order("sort_order", { ascending: true }),
      supabase.from("products").select("category_id"),
    ]);

  if (catErr) {
    throw new Error(`Failed to load categories: ${catErr.message}`);
  }
  if (prodErr) {
    throw new Error(`Failed to count category products: ${prodErr.message}`);
  }

  const counts = new Map<string, number>();
  for (const row of (prodCats ?? []) as Array<{ category_id: string }>) {
    counts.set(row.category_id, (counts.get(row.category_id) ?? 0) + 1);
  }

  return ((cats ?? []) as CategoryRow[]).map((cat) => ({
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description,
    image: cat.image,
    count: counts.get(cat.id) ?? 0,
  }));
}

export async function getBrands(): Promise<string[]> {
  const supabase = createPublicSupabaseClient();
  const [{ data: brandRows, error: bErr }, { data: prodBrands, error: pErr }] =
    await Promise.all([
      supabase.from("brands").select("name").order("name", { ascending: true }),
      supabase.from("products").select("brand"),
    ]);

  if (bErr) {
    throw new Error(`Failed to load brands: ${bErr.message}`);
  }
  if (pErr) {
    throw new Error(`Failed to load product brands: ${pErr.message}`);
  }

  const dynamicBrands = new Set<string>();
  for (const row of (brandRows ?? []) as Array<{ name: string }>) {
    dynamicBrands.add(row.name);
  }
  for (const row of (prodBrands ?? []) as Array<{ brand: string }>) {
    dynamicBrands.add(row.brand);
  }

  return Array.from(dynamicBrands);
}

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const supabase = createPublicSupabaseClient();

  let targetCategoryId: string | undefined;
  if (query.category && query.category !== "all") {
    const catParam = query.category.toLowerCase();
    const { data: catRows, error: catErr } = await supabase
      .from("categories")
      .select("id, slug");
    if (catErr) {
      throw new Error(`Failed to resolve category: ${catErr.message}`);
    }
    const matched = ((catRows ?? []) as Array<{ id: string; slug: string }>).find(
      (c) => c.id.toLowerCase() === catParam || c.slug.toLowerCase() === catParam
    );
    targetCategoryId = matched ? matched.id : query.category;
  }

  let builder = supabase
    .from("products")
    .select(
      "id, slug, name, brand, category_id, price, mrp, stock, featured, badge, short_description, description, image, gallery, variants, specs, created_at"
    );

  if (query.featured) {
    builder = builder.eq("featured", true);
  }
  if (targetCategoryId) {
    builder = builder.eq("category_id", targetCategoryId);
  }
  if (query.brand && query.brand !== "all") {
    builder = builder.ilike("brand", query.brand.trim());
  }
  if (query.q && query.q.trim().length > 0) {
    const clean = sanitizeSearchTerm(query.q);
    if (clean.length > 0) {
      const pattern = `%${clean}%`;
      builder = builder.or(
        `name.ilike.${pattern},brand.ilike.${pattern},short_description.ilike.${pattern},description.ilike.${pattern}`
      );
    }
  }

  switch (query.sort) {
    case "price-asc":
      builder = builder.order("price", { ascending: true });
      break;
    case "price-desc":
      builder = builder.order("price", { ascending: false });
      break;
    case "newest":
      builder = builder.order("created_at", { ascending: false });
      break;
    default:
      builder = builder
        .order("featured", { ascending: false })
        .order("created_at", { ascending: false });
      break;
  }

  const { data, error } = await builder;
  if (error) {
    throw new Error(`Failed to load products: ${error.message}`);
  }

  return ((data ?? []) as ProductRow[]).map(mapProduct);
}

export async function getProductByIdOrSlug(
  idOrSlug: string
): Promise<Product | null> {
  const supabase = createPublicSupabaseClient();
  const { data: byId, error: idErr } = await supabase
    .from("products")
    .select(
      "id, slug, name, brand, category_id, price, mrp, stock, featured, badge, short_description, description, image, gallery, variants, specs, created_at"
    )
    .eq("id", idOrSlug)
    .maybeSingle();

  if (idErr) {
    throw new Error(`Failed to load product: ${idErr.message}`);
  }
  if (byId) return mapProduct(byId as ProductRow);

  const { data: bySlug, error: slugErr } = await supabase
    .from("products")
    .select(
      "id, slug, name, brand, category_id, price, mrp, stock, featured, badge, short_description, description, image, gallery, variants, specs, created_at"
    )
    .eq("slug", idOrSlug)
    .maybeSingle();

  if (slugErr) {
    throw new Error(`Failed to load product by slug: ${slugErr.message}`);
  }

  return bySlug ? mapProduct(bySlug as ProductRow) : null;
}

export async function createProduct(
  supabase: SupabaseClient,
  input: Omit<Product, "id" | "slug" | "createdAt">
): Promise<Product> {
  const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
  const baseSlug = slugify(input.name) || id;

  const { data: existingSlug } = await supabase
    .from("products")
    .select("id")
    .eq("slug", baseSlug)
    .maybeSingle();

  const slug = existingSlug ? `${baseSlug}-${id.slice(-4)}` : baseSlug;
  const variants: ProductVariant[] =
    input.variants && input.variants.length > 0
      ? input.variants
      : [
          {
            label: "Standard Edition",
            color: "Standard",
            colorHex: "#26282C",
            price: input.price,
            mrp: input.mrp,
            stock: input.stock,
            image: input.image,
          },
        ];

  const { data, error } = await supabase
    .from("products")
    .insert({
      id,
      slug,
      name: input.name,
      brand: input.brand,
      category_id: input.categoryId,
      price: input.price,
      mrp: input.mrp,
      stock: input.stock,
      featured: input.featured,
      badge: input.badge ?? null,
      short_description: input.shortDescription,
      description: input.description,
      image: input.image,
      gallery: input.gallery ?? [],
      variants,
      specs: input.specs ?? [],
    })
    .select(
      "id, slug, name, brand, category_id, price, mrp, stock, featured, badge, short_description, description, image, gallery, variants, specs, created_at"
    )
    .single();

  if (error || !data) {
    throw new Error(`Failed to create product: ${error?.message ?? "unknown error"}`);
  }

  // Keep brands catalog in sync (ignore conflict if brand already exists)
  await supabase
    .from("brands")
    .upsert({ name: input.brand }, { onConflict: "name", ignoreDuplicates: true });

  return mapProduct(data as ProductRow);
}

export async function updateProduct(
  supabase: SupabaseClient,
  idOrSlug: string,
  patch: Partial<Omit<Product, "id" | "createdAt">>
): Promise<Product | null> {
  const existing = await getProductByIdOrSlug(idOrSlug);
  if (!existing) return null;

  const updatePayload: Record<string, unknown> = {};
  if (patch.name !== undefined) updatePayload.name = patch.name;
  if (patch.slug !== undefined) updatePayload.slug = patch.slug;
  if (patch.brand !== undefined) updatePayload.brand = patch.brand;
  if (patch.categoryId !== undefined) updatePayload.category_id = patch.categoryId;
  if (patch.price !== undefined) updatePayload.price = patch.price;
  if (patch.mrp !== undefined) updatePayload.mrp = patch.mrp;
  if (patch.stock !== undefined) updatePayload.stock = patch.stock;
  if (patch.featured !== undefined) updatePayload.featured = patch.featured;
  if (patch.badge !== undefined) updatePayload.badge = patch.badge || null;
  if (patch.shortDescription !== undefined)
    updatePayload.short_description = patch.shortDescription;
  if (patch.description !== undefined) updatePayload.description = patch.description;
  if (patch.image !== undefined) updatePayload.image = patch.image;
  if (patch.gallery !== undefined) updatePayload.gallery = patch.gallery;
  if (patch.variants !== undefined) updatePayload.variants = patch.variants;
  if (patch.specs !== undefined) updatePayload.specs = patch.specs;

  const { data, error } = await supabase
    .from("products")
    .update(updatePayload)
    .eq("id", existing.id)
    .select(
      "id, slug, name, brand, category_id, price, mrp, stock, featured, badge, short_description, description, image, gallery, variants, specs, created_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update product: ${error.message}`);
  }
  if (!data) return null;

  if (patch.brand) {
    await supabase
      .from("brands")
      .upsert({ name: patch.brand }, { onConflict: "name", ignoreDuplicates: true });
  }

  return mapProduct(data as ProductRow);
}

export async function deleteProduct(
  supabase: SupabaseClient,
  idOrSlug: string
): Promise<boolean> {
  const existing = await getProductByIdOrSlug(idOrSlug);
  if (!existing) return false;

  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", existing.id)
    .select("id");

  if (error) {
    throw new Error(`Failed to delete product: ${error.message}`);
  }

  return Array.isArray(data) && data.length > 0;
}

export async function getInquiries(supabase: SupabaseClient): Promise<Inquiry[]> {
  const { data, error } = await supabase
    .from("inquiries")
    .select(
      "id, name, phone, email, product_id, product_name, variant_label, message, status, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load inquiries: ${error.message}`);
  }

  return ((data ?? []) as InquiryRow[]).map(mapInquiry);
}

export async function createInquiry(
  input: Omit<Inquiry, "id" | "status" | "createdAt">
): Promise<Inquiry> {
  const supabase = createPublicSupabaseClient();
  const id = `inq-${crypto.randomUUID().slice(0, 8)}`;
  const createdAt = new Date().toISOString();

  // Do not call .select() here because anon has INSERT-only RLS on inquiries.
  const { error } = await supabase.from("inquiries").insert({
    id,
    name: input.name,
    phone: input.phone,
    email: input.email ?? null,
    product_id: input.productId ?? null,
    product_name: input.productName ?? null,
    variant_label: input.variantLabel ?? null,
    message: input.message,
    status: "new",
    created_at: createdAt,
  });

  if (error) {
    throw new Error(`Failed to submit inquiry: ${error.message}`);
  }

  return {
    ...input,
    id,
    status: "new",
    createdAt,
  };
}

export async function updateInquiryStatus(
  supabase: SupabaseClient,
  id: string,
  status: InquiryStatus
): Promise<Inquiry | null> {
  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select(
      "id, name, phone, email, product_id, product_name, variant_label, message, status, created_at"
    )
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update inquiry: ${error.message}`);
  }

  return data ? mapInquiry(data as InquiryRow) : null;
}

export async function deleteInquiry(
  supabase: SupabaseClient,
  id: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("inquiries")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    throw new Error(`Failed to delete inquiry: ${error.message}`);
  }

  return Array.isArray(data) && data.length > 0;
}

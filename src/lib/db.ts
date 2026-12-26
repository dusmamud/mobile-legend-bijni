import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { SEED_DATABASE } from "./seed";
import type {
  Category,
  Inquiry,
  InquiryStatus,
  Product,
  StoreDatabase,
  StoreInfo,
} from "./types";
import { slugify } from "./validation";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDb(): Promise<StoreDatabase> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(raw) as StoreDatabase;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(SEED_DATABASE, null, 2), "utf-8");
    return structuredClone(SEED_DATABASE);
  }
}

async function saveDb(db: StoreDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf-8");
  await fs.rename(tmpFile, DB_FILE);
}

function withWriteLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => undefined);
  return next;
}

export interface ProductQuery {
  category?: string;
  brand?: string;
  q?: string;
  sort?: string;
  featured?: boolean;
}

export async function getStoreInfo(): Promise<StoreInfo> {
  const db = await ensureDb();
  return db.storeInfo;
}

export async function getCategoriesWithCounts(): Promise<
  Array<Category & { count: number }>
> {
  const db = await ensureDb();
  return db.categories.map((cat) => ({
    ...cat,
    count: db.products.filter((p) => p.categoryId === cat.id).length,
  }));
}

export async function getBrands(): Promise<string[]> {
  const db = await ensureDb();
  const dynamicBrands = new Set(db.brands);
  for (const product of db.products) {
    dynamicBrands.add(product.brand);
  }
  return Array.from(dynamicBrands);
}

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const db = await ensureDb();
  let list = [...db.products];

  if (query.featured) {
    list = list.filter((p) => p.featured);
  }

  if (query.category && query.category !== "all") {
    const catParam = query.category.toLowerCase();
    const matchedCat = db.categories.find(
      (c) => c.id.toLowerCase() === catParam || c.slug.toLowerCase() === catParam
    );
    const targetId = matchedCat ? matchedCat.id : query.category;
    list = list.filter((p) => p.categoryId === targetId);
  }

  if (query.brand && query.brand !== "all") {
    const brandLower = query.brand.toLowerCase();
    list = list.filter((p) => p.brand.toLowerCase() === brandLower);
  }

  if (query.q && query.q.trim().length > 0) {
    const term = query.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  switch (query.sort) {
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    default:
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }

  return list;
}

export async function getProductByIdOrSlug(
  idOrSlug: string
): Promise<Product | null> {
  const db = await ensureDb();
  return (
    db.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null
  );
}

export async function createProduct(
  input: Omit<Product, "id" | "slug" | "createdAt">
): Promise<Product> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const baseSlug = slugify(input.name) || id;
    const slugExists = db.products.some((p) => p.slug === baseSlug);
    const slug = slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug;

    const product: Product = {
      ...input,
      id,
      slug,
      variants:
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
            ],
      specs: input.specs ?? [],
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(product);
    if (!db.brands.some((b) => b.toLowerCase() === product.brand.toLowerCase())) {
      db.brands.push(product.brand);
    }
    await saveDb(db);
    return product;
  });
}

export async function updateProduct(
  id: string,
  patch: Partial<Omit<Product, "id" | "createdAt">>
): Promise<Product | null> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const idx = db.products.findIndex((p) => p.id === id || p.slug === id);
    if (idx === -1) return null;

    const updated: Product = {
      ...db.products[idx],
      ...patch,
      id: db.products[idx].id,
      createdAt: db.products[idx].createdAt,
    };
    db.products[idx] = updated;
    await saveDb(db);
    return updated;
  });
}

export async function deleteProduct(id: string): Promise<boolean> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const next = db.products.filter((p) => p.id !== id && p.slug !== id);
    if (next.length === db.products.length) return false;
    db.products = next;
    await saveDb(db);
    return true;
  });
}

export async function getInquiries(): Promise<Inquiry[]> {
  const db = await ensureDb();
  return [...db.inquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiry(
  input: Omit<Inquiry, "id" | "status" | "createdAt">
): Promise<Inquiry> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const inquiry: Inquiry = {
      ...input,
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    await saveDb(db);
    return inquiry;
  });
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<Inquiry | null> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const item = db.inquiries.find((i) => i.id === id);
    if (!item) return null;
    item.status = status;
    await saveDb(db);
    return item;
  });
}

export async function deleteInquiry(id: string): Promise<boolean> {
  return withWriteLock(async () => {
    const db = await ensureDb();
    const next = db.inquiries.filter((i) => i.id !== id);
    if (next.length === db.inquiries.length) return false;
    db.inquiries = next;
    await saveDb(db);
    return true;
  });
}

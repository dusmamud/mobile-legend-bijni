import { z } from "zod";

export const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Image must be a relative path or an http(s) URL"
  );

export const safeHrefSchema = z
  .string()
  .trim()
  .min(1)
  .max(300)
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Link must start with /, https://, or http://"
  );

export const productVariantSchema = z.object({
  label: z.string().trim().min(1).max(80),
  storage: z.string().trim().max(40).optional(),
  color: z.string().trim().min(1).max(40),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a valid hex color"),
  price: z.number().finite().positive().max(1000000),
  mrp: z.number().finite().positive().max(1000000),
  stock: z.number().int().min(0).max(10000),
  image: safeImageUrlSchema.optional(),
});

export const productSpecSchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(160),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(50),
  categoryId: z.string().trim().min(1).max(80),
  price: z.number().finite().positive().max(1000000),
  mrp: z.number().finite().positive().max(1000000),
  stock: z.number().int().min(0).max(10000),
  featured: z.boolean().optional().default(false),
  badge: z.string().trim().max(32).optional(),
  shortDescription: z.string().trim().min(4).max(200),
  description: z.string().trim().min(8).max(2000),
  image: safeImageUrlSchema,
  gallery: z.array(safeImageUrlSchema).max(12).optional(),
  variants: z.array(productVariantSchema).optional(),
  specs: z.array(productSpecSchema).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const createInquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{8,18}$/, "Please enter a valid phone number"),
  email: z.string().trim().email("Please enter a valid email").optional().or(z.literal("")),
  productId: z.string().trim().max(80).optional(),
  productName: z.string().trim().max(140).optional(),
  variantLabel: z.string().trim().max(80).optional(),
  message: z.string().trim().min(4, "Please add a short message").max(1000),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(["new", "contacted", "closed"]),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().min(4).max(200),
  image: safeImageUrlSchema,
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createBrandSchema = z.object({
  name: z.string().trim().min(1).max(50),
});

export const updateStoreInfoSchema = z.object({
  name: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(140),
  address: z.string().trim().min(4).max(240),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{4,10}$/, "Enter a valid pincode"),
  phone: z.string().trim().min(8).max(30),
  whatsapp: z.string().trim().regex(/^\d{8,15}$/, "WhatsApp digits only (e.g. 919876543210)"),
  email: z.string().trim().email("Enter a valid email").max(254),
  hoursWeekday: z.string().trim().min(4).max(120),
  hoursSunday: z.string().trim().min(2).max(120),
  isMockData: z.boolean(),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email").max(254),
});

export const createReviewSchema = z.object({
  authorName: z.string().trim().min(2).max(80),
  role: z.string().trim().min(1).max(60).optional().default("Verified Buyer"),
  quote: z.string().trim().min(8).max(500),
  rating: z.number().int().min(1).max(5).optional().default(5),
  displayDate: z.string().trim().min(1).max(40).optional().default("Recent"),
  published: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export const updateReviewSchema = createReviewSchema.partial();

export const createSpotlightSchema = z.object({
  title: z.string().trim().min(2).max(80),
  subtitle: z.string().trim().min(2).max(120),
  image: safeImageUrlSchema,
  alt: z.string().trim().min(2).max(160),
  learnHref: safeHrefSchema,
  buyHref: safeHrefSchema,
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
  active: z.boolean().optional().default(true),
});

export const updateSpotlightSchema = createSpotlightSchema.partial();

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

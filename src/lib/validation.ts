import { z } from "zod";

const safeImageUrlSchema = z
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

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

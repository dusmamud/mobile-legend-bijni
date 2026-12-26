export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
}

export interface ProductVariant {
  label: string;
  storage?: string;
  color: string;
  colorHex: string;
  price: number;
  mrp: number;
  stock: number;
  image?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  mrp: number;
  stock: number;
  featured: boolean;
  badge?: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery?: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  createdAt: string;
}

export type InquiryStatus = "new" | "contacted" | "closed";

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  productId?: string;
  productName?: string;
  variantLabel?: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface StoreInfo {
  name: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  hoursWeekday: string;
  hoursSunday: string;
  isMockData: boolean;
}

export interface StoreDatabase {
  categories: Category[];
  brands: string[];
  products: Product[];
  inquiries: Inquiry[];
  storeInfo: StoreInfo;
}

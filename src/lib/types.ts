export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  sortOrder?: number;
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

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface Review {
  id: string;
  authorName: string;
  role: string;
  quote: string;
  rating: number;
  displayDate: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface SpotlightSlide {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  learnHref: string;
  buyHref: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
}

export interface StoreDatabase {
  categories: Category[];
  brands: string[];
  products: Product[];
  inquiries: Inquiry[];
  storeInfo: StoreInfo;
}

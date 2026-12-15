export type Category =
  | "Red Wine"
  | "White Wine"
  | "Rosé Wine"
  | "Sparkling Wine"
  | "Champagne"
  | "Non-Alcoholic Wine"
  | "Other";

export type PurchaseType = "bottle" | "carton";

export interface ProductImage {
  url: string;
  publicId: string;
}

export interface Product {
  _id: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  bottleSize: string;
  bottlePrice: number;
  cartonPrice: number;
  bottlesPerCarton: number;
  stock: number;
  alcoholPercentage: number;
  country: string;
  images: ProductImage[];
  featured: boolean;
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  product: Product;
  purchaseType: PurchaseType;
  quantity: number;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  outOfStock: number;
  featuredProducts: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ProductsResponse {
  success: boolean;
  products: Product[];
  pagination: Pagination;
}

export interface ProductResponse {
  success: boolean;
  product: Product;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  admin: Admin;
}

export const CATEGORIES = [
  "Red Wine",
  "White Wine",
  "Rosé Wine",
  "Sparkling Wine",
  "Champagne",
  "Non-Alcoholic Wine",
  "Sweet Wine",
  "Fortified Wine",
  "Cognac",
  "Brandy",
  "Whisky",
  "Vodka",
  "Gin",
  "Rum",
  "Tequila",
  "Liqueur",
  "Beer",
  "Cider",
  "Bitters",
  "Cream Liqueur",
  "Non-Alcoholic Drinks",
  "Energy Drinks",
  "Other"
] as const;
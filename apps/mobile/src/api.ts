// Talks to the same BidBazaar web backend as the website.
export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface Product {
  id: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  deliveryDays: number;
  region: string | null;
  sellerName: string;
  sellerRating: number;
  categoryName: string | null;
}

export interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  city: string | null;
  budget: number | null;
  currency: string;
  status: string;
  categoryName: string | null;
  bidCount: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: string;
  icon: string | null;
}

async function getJSON<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

export const api = {
  products: (q?: string, cat?: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (cat) p.set("cat", cat);
    const s = p.toString();
    return getJSON<Product[]>(`/api/products${s ? `?${s}` : ""}`);
  },
  services: (cat?: string) =>
    getJSON<ServiceRequest[]>(`/api/services${cat ? `?cat=${cat}` : ""}`),
  categories: (type: "PRODUCT" | "SERVICE") =>
    getJSON<Category[]>(`/api/categories?type=${type}`),
};

import type { Product } from "../types/Product";

const API_URL =
  import.meta.env.VITE_API_URL ??
  "http://localhost:3000";

export type ProductAvailability = {
  productId: string;
  legacyId?: number;
  available: boolean;
  unavailableSizeIds?: string[];
  reason?:
    | "stock"
    | "configuration";
};

export async function getProductAvailability():
  Promise<ProductAvailability[]> {
  const response =
    await fetch(
      `${API_URL}/api/inventory/availability`,
    );

  if (!response.ok) {
    return [];
  }

  const data =
    (await response.json()) as {
      data: ProductAvailability[];
    };

  return data.data;
}

export function applyProductAvailability(product: Product, availability: ProductAvailability[]): Product {
  const item = availability.find(entry => entry.legacyId === product.id);
  return item ? { ...product, available: item.available, unavailableSizeIds: item.unavailableSizeIds ?? [] } : product;
}

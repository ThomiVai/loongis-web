import { getAdminToken } from "../utils/adminSession";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
export type SalesStock = {
  doubleBurgers: number;
  friesCommon: number;
  friesCheddar: number;
  friesLuck: number;
};
export type SalesStockSettings = SalesStock & { revision: number };

async function request(method: "GET" | "PATCH", body?: SalesStock & { revision: number | null }) {
  const token = getAdminToken();
  if (!token) throw new Error("Iniciá sesión para administrar los cupos.");
  const response = await fetch(API_URL + "/api/store/sales-stock", {
    method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json() as { success: boolean; data: SalesStockSettings | null; message?: string };
  if (!response.ok || !result.success) throw new Error(result.message ?? "No se pudo actualizar el cupo.");
  return result.data;
}
export const getSalesStock = () => request("GET");
export const saveSalesStock = (stock: SalesStock & { revision: number | null }) => request("PATCH", stock);

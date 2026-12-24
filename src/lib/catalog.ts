// Katalog versi lokal (tanpa backend). Perubahan admin disimpan di localStorage.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS, type Product } from "./products";

export interface Override {
  price: number | null;
  stock: number | null;
}

export interface ShippingOption {
  key: string;
  label: string;
  description: string;
  price: number;
}

interface CatalogState {
  overrides: Record<string, Override>;
  customProducts: Product[];
  shipping: ShippingOption[];
  load: () => void;
  setOverride: (id: string, value: Override) => void;
  addProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  setShipping: (rows: ShippingOption[]) => void;
}

export const useCatalog = create<CatalogState>()(
  persist(
    (set) => ({
      overrides: {},
      customProducts: [],
      // Tarif contoh, silakan sesuaikan
      shipping: [
        { key: "instan", label: "Instan", description: "Sampai 1-2 jam", price: 15000 },
        { key: "sameday", label: "Same Day", description: "Sampai hari ini", price: 10000 },
        { key: "reguler", label: "Reguler", description: "Sampai besok", price: 5000 },
      ],
      load: () => {},
      setOverride: (id, value) => set((s) => ({ overrides: { ...s.overrides, [id]: value } })),
      addProduct: (product) => set((s) => ({ customProducts: [product, ...s.customProducts] })),
      removeProduct: (id) =>
        set((s) => ({
          customProducts: s.customProducts.filter((p) => p.id !== id),
        })),
      setShipping: (shipping) => set({ shipping }),
    }),
    { name: "pasar-segar-catalog" },
  ),
);

export const applyOverride = (p: Product, overrides: Record<string, Override>): Product => ({
  ...p,
  price: overrides[p.id]?.price ?? p.price,
  stock: overrides[p.id]?.stock ?? p.stock,
});

export function useProducts() {
  const overrides = useCatalog((s) => s.overrides);
  const customProducts = useCatalog((s) => s.customProducts);
  return [...customProducts, ...PRODUCTS].map((p) => applyOverride(p, overrides));
}

export function useProductBySlug(slug: string) {
  return useProducts().find((p) => p.slug === slug);
}

export function useShippingMap(): Record<string, ShippingOption> {
  const shipping = useCatalog((s) => s.shipping);
  return Object.fromEntries(shipping.map((o) => [o.key, o]));
}

export function CatalogSync() {
  return null;
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { PRODUCTS, type Product } from "./products";
import { applyOverride, useCatalog } from "./catalog";

export interface CartItem {
  productId: string;
  qty: number;
}

export interface DeliveryCoordinates {
  lat: number;
  lng: number;
}

interface State {
  items: CartItem[];
  checkoutItems: CartItem[] | null;
  buyNow: boolean;
  wishlist: string[];
  deliveryAddress: string;
  deliveryLandmark: string;
  deliveryCoordinates: DeliveryCoordinates | null;
  shippingMethod: string;
  paymentMethod: "cod" | "transfer" | "qris" | "ewallet";
  lastOrderId?: string;
  lastOrderUserId?: string;
  lastOrderTotal?: number;
  lastOrderItems?: CartItem[];
  add: (id: string, qty?: number) => void;
  selectForCheckout: (id: string, qty?: number) => void;
  checkoutCart: (ids?: string[]) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  toggleWish: (id: string) => void;
  setShipping: (m: string) => void;
  setPayment: (m: State["paymentMethod"]) => void;
  setLastOrder: (id: string, total: number, items: CartItem[], userId?: string) => void;
  setDeliveryAddress: (address: string) => void;
  setDeliveryLandmark: (landmark: string) => void;
  setDeliveryCoordinates: (coordinates: DeliveryCoordinates | null) => void;
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      items: [],
      checkoutItems: null,
      buyNow: false,
      wishlist: [],
      deliveryAddress: "Jl. Melati No.15, Depok, Jawa Barat",
      deliveryLandmark: "",
      deliveryCoordinates: null,
      shippingMethod: "instan",
      paymentMethod: "qris",
      add: (id, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.productId === id);
          if (existing) {
            return { items: s.items.map((i) => i.productId === id ? { ...i, qty: i.qty + qty } : i) };
          }
          return { items: [...s.items, { productId: id, qty }] };
        }),
      selectForCheckout: (id, qty = 1) => set({ checkoutItems: [{ productId: id, qty }], buyNow: true }),
      checkoutCart: (ids) => set((s) => ({ checkoutItems: ids ? s.items.filter((i) => ids.includes(i.productId)) : null, buyNow: false })),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.productId !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items: qty <= 0
            ? s.items.filter((i) => i.productId !== id)
            : s.items.map((i) => i.productId === id ? { ...i, qty } : i),
        })),
      // setelah bayar: hapus hanya barang yang dibeli; "beli langsung" tidak menyentuh keranjang
      clear: () => set((s) => ({
        items: s.buyNow ? s.items : s.checkoutItems ? s.items.filter((i) => !s.checkoutItems!.some((c) => c.productId === i.productId)) : [],
        checkoutItems: null,
        buyNow: false,
      })),
      toggleWish: (id) =>
        set((s) => ({
          wishlist: s.wishlist.includes(id)
            ? s.wishlist.filter((w) => w !== id)
            : [...s.wishlist, id],
        })),
      setShipping: (m) => set({ shippingMethod: m }),
      setPayment: (m) => set({ paymentMethod: m }),
      setLastOrder: (id, total, items, userId) => set({ lastOrderUserId: userId, lastOrderId: id, lastOrderTotal: total, lastOrderItems: items }),
      setDeliveryAddress: (deliveryAddress) => set({ deliveryAddress }),
      setDeliveryLandmark: (deliveryLandmark) => set({ deliveryLandmark }),
      setDeliveryCoordinates: (deliveryCoordinates) => set({ deliveryCoordinates }),
    }),
    { name: "pasar-segar-store" },
  ),
);

export const useCartDetails = (useCheckoutSelection = true) => {
  const cartItems = useStore((s) => s.items);
  const checkoutItems = useStore((s) => s.checkoutItems);
  const items = useCheckoutSelection ? (checkoutItems ?? cartItems) : cartItems;
  const overrides = useCatalog((s) => s.overrides);
  const customProducts = useCatalog((s) => s.customProducts);
  const allProducts = [...customProducts, ...PRODUCTS];
  const detailed = items
    .map((i) => {
      const base = allProducts.find((pp) => pp.id === i.productId);
      if (!base) return null;
      const product = applyOverride(base, overrides);
      return { ...i, product: product as Product, lineTotal: product.price * i.qty };
    })
    .filter((x): x is { productId: string; qty: number; product: Product; lineTotal: number } => x !== null);
  const subtotal = detailed.reduce((s, i) => s + i.lineTotal, 0);
  const count = detailed.reduce((s, i) => s + i.qty, 0);
  return { items: detailed, subtotal, count };
};
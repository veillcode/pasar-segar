// Ulasan & testimoni, disimpan di localStorage (hanya di perangkat ini).
import { create } from "zustand";
import { persist } from "zustand/middleware";

/** targetId = id produk, atau STORE_TARGET untuk testimoni toko */
export const STORE_TARGET = "toko";

export interface Review {
  targetId: string;
  userId: string;
  name: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface ReviewState {
  reviews: Review[];
  save: (review: Review) => void;
  remove: (targetId: string, userId: string) => void;
}

const other = (targetId: string, userId: string) => (r: Review) => r.targetId !== targetId || r.userId !== userId;

export const useReviews = create<ReviewState>()(
  persist(
    (set) => ({
      reviews: [],
      // Satu ulasan per akun per produk: kirim lagi = ubah
      save: (review) => set((s) => ({ reviews: [review, ...s.reviews.filter(other(review.targetId, review.userId))] })),
      remove: (targetId, userId) => set((s) => ({ reviews: s.reviews.filter(other(targetId, userId)) })),
    }),
    { name: "pasar-segar-reviews" },
  ),
);
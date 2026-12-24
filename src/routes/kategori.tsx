import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Search } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { ProductCard } from "@/components/ProductCard";
import { type Category } from "@/lib/products";
import { useProducts } from "@/lib/catalog";
import { z } from "zod";
import { motion } from "framer-motion";

const searchSchema = z.object({
  cat: z.enum(["cabai", "sayuran", "bawang", "rempah", "bumbu", "buah", "paket"]).optional(),
  sort: z.enum(["harga", "terlaris", "terbaru", "promo"]).optional(),
});

export const Route = createFileRoute("/kategori")({
  validateSearch: searchSchema,
  head: () => ({ meta: [{ title: "Kategori — Pasar Segar" }] }),
  component: KategoriPage,
});

const TABS: { id: Category; label: string }[] = [
  { id: "cabai", label: "Cabai" },
  { id: "sayuran", label: "Sayuran" },
  { id: "bawang", label: "Bawang" },
  { id: "rempah", label: "Rempah" },
  { id: "bumbu", label: "Bumbu" },
];

const SORTS = [
  { id: "harga", label: "Harga" },
  { id: "terlaris", label: "Terlaris" },
  { id: "terbaru", label: "Terbaru" },
  { id: "promo", label: "Promo" },
] as const;

function KategoriPage() {
  const { cat = "cabai", sort } = Route.useSearch();
  const navigate = useNavigate();
  const products = useProducts();
  const filtered = products.filter((p) => p.category === cat);
  const sorted = [...filtered].sort((a, b) => {
    if (sort === "harga") return a.price - b.price;
    if (sort === "terlaris") return b.reviews - a.reviews;
    if (sort === "promo") return (b.oldPrice ? 1 : 0) - (a.oldPrice ? 1 : 0);
    return 0;
  });

  return (
    <MobileShell>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="flex-1 text-center font-semibold text-base">Kategori</h1>
          <button className="p-1.5 -mr-1.5"><Search className="h-5 w-5" /></button>
        </div>
        <motion.div layoutScroll className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
          {TABS.map((t) => {
            const active = t.id === cat;
            return (
              <button
                key={t.id}
                onClick={() => navigate({ to: "/kategori", search: { cat: t.id, sort } })}
                className={`relative shrink-0 px-4 py-1.5 rounded-full border text-sm font-semibold whitespace-nowrap transition-colors ${active ? "border-transparent text-primary-foreground" : "bg-white border-white text-foreground"}`}
              >
                {active && (
                  <motion.span
                    layoutId="kategori-pill"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.3 }}
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </motion.div>
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar border-t border-border pt-2.5">
          {SORTS.map((s) => {
            const active = sort === s.id;
            return (
              <button
                key={s.id}
                onClick={() => navigate({ to: "/kategori", search: { cat, sort: active ? undefined : s.id } })}
                className={`relative px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${active ? "text-primary border-primary" : "bg-muted text-muted-foreground border-white"}`}
              >
                {active && (
                  <motion.span
                    layoutId="sort-pill"
                    className="absolute inset-0 rounded-full bg-primary-soft"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{s.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div key={`${cat}-${sort}`} className="rise px-4 py-4 grid grid-cols-2 gap-3">
        {sorted.length === 0 && (
          <p className="col-span-2 text-center text-sm text-muted-foreground py-12">Belum ada produk di kategori ini.</p>
        )}
        {sorted.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </MobileShell>
  );
}
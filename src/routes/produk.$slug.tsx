import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Heart, Star, Minus, Plus, Shield } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { ProductCard } from "@/components/ProductCard";
import { findProduct, PRODUCTS } from "@/lib/products";
import { useProductBySlug, useProducts } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useRef, useState, type PointerEvent } from "react";
import { goBack } from "@/lib/shared-transition";

export const Route = createFileRoute("/produk/$slug")({
  head: ({ params }) => {
    const p = findProduct(params.slug);
    return { meta: [{ title: `${p?.name ?? "Produk"} — Pasar Segar` }, { name: "description", content: p?.description ?? "" }] };
  },
  component: ProdukDetail,
});

function ProdukDetail() {
  const { slug } = Route.useParams();
  const product = useProductBySlug(slug);
  const allProducts = useProducts();
  const [qty, setQty] = useState(1);
  const add = useStore((s) => s.add);
  const wish = useStore((s) => s.wishlist);
  const toggleWish = useStore((s) => s.toggleWish);
  const navigate = useNavigate();
  const photoRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; startScroll: number } | null>(null);

  // Tarik panel (pegangan / judul) ke atas-bawah, lalu menempel ke posisi terdekat
  const onDragStart = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { startY: e.clientY, startScroll: window.scrollY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current) window.scrollTo(0, drag.current.startScroll + drag.current.startY - e.clientY);
  };
  const onDragEnd = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const moved = drag.current.startY - e.clientY;
    const full = (photoRef.current?.offsetHeight ?? 0) - 72; // posisi panel saat naik penuh
    const from = drag.current.startScroll;
    drag.current = null;
    if (from > full + 4) return; // sudah membaca isi di bawah, jangan ditarik balik
    const up = Math.abs(moved) < 5 ? from < full / 2 : Math.abs(moved) > 40 ? moved > 0 : from > full / 2;
    window.scrollTo({ top: up ? full : 0, behavior: "smooth" });
  };

  if (!product) {
    return (
      <MobileShell>
        <div className="p-8 text-center">Produk tidak ditemukan. <Link className="text-primary" to="/">Kembali</Link></div>
      </MobileShell>
    );
  }

  const isWish = wish.includes(product.id);
  const related = allProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div key={product.id} className="phone-shell !overflow-clip">
      {/* Tombol mengambang di atas foto */}
      <div className="rise sticky top-0 z-20 h-0" style={{ animationDelay: "350ms" }}>
        <div className="flex justify-between p-4">
          <button aria-label="Kembali" onClick={() => { window.scrollTo(0, 0); goBack(product.slug); }} className="h-10 w-10 rounded-full bg-white/95 shadow flex items-center justify-center">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button aria-label="Wishlist" onClick={() => toggleWish(product.id)} className="h-10 w-10 rounded-full bg-white/95 shadow flex items-center justify-center">
            <Heart className={`h-5 w-5 ${isWish ? "fill-secondary text-secondary" : ""}`} />
          </button>
        </div>
      </div>

      {/* Bungkus foto + judul: titik awal/akhir animasi */}
      <div data-hero={product.slug}>
      <div ref={photoRef} className="sticky top-0 z-0 bg-white aspect-square">
        <img className="w-full h-full object-cover" src={product.image} alt={product.name} />
      </div>

      <div className="relative z-10 -mt-6 min-h-dvh rounded-t-3xl bg-background shadow-[0_-4px_16px_rgba(0,0,0,0.08)]">
      <div
        className="cursor-grab active:cursor-grabbing touch-none select-none px-4 pt-2"
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={() => (drag.current = null)}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 data-shared="title" className="text-2xl font-extrabold w-fit">{product.name}</h2>
            <p className="rise text-xs text-muted-foreground" style={{ animationDelay: "400ms" }}>{product.weight} · Stok {product.stock}</p>
          </div>
          <div className="rise flex items-center gap-1 text-sm font-semibold" style={{ animationDelay: "400ms" }}>
            <Star className="h-4 w-4 fill-accent text-accent" /> {product.rating}
            <span className="text-xs text-muted-foreground font-normal">({product.reviews})</span>
          </div>
        </div>
        <div className="rise mt-2 flex items-baseline gap-2" style={{ animationDelay: "500ms" }}>
          <span className="text-2xl font-extrabold text-primary">{rupiah(product.price)}</span>
          {product.oldPrice && <span className="text-sm text-muted-foreground line-through">{rupiah(product.oldPrice)}</span>}
        </div>
      </div>

      <div className="rise px-4 mt-4" style={{ animationDelay: "600ms" }}>
        <h3 className="font-semibold text-sm mb-1.5">Deskripsi</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
      </div>

      <div className="rise px-4 mt-4" style={{ animationDelay: "700ms" }}>
        <div className="bg-primary-soft rounded-xl p-3 flex items-center gap-2 text-sm">
          <Shield className="h-4 w-4 text-primary" />
          <span className="text-foreground">Dijamin segar — uang kembali jika tidak sesuai.</span>
        </div>
      </div>

      <div className="rise mt-6 px-4" style={{ animationDelay: "800ms" }}>
        <h3 className="font-semibold text-base mb-3">Sering Dibeli Bersama</h3>
        <div className="grid grid-cols-2 gap-3">
          {related.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      <div className="h-28" />
      </div>
      </div>

      <div className="slide-up fixed bottom-0 left-0 right-0 z-30">
        <div className="phone-shell !min-h-0 !mt-0 !mb-0 !shadow-none !border-0">
          <div className="bg-white border-t border-border p-3 flex items-center gap-2">
            <div className="inline-flex items-center border border-border rounded-xl">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-2.5 py-2.5"><Minus className="h-4 w-4" /></button>
              <span className="px-2.5 text-sm font-bold">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="px-2.5 py-2.5 text-primary"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={() => { add(product.id, qty); navigate({ to: "/keranjang" }); }}
              className="flex-1 border border-primary text-primary font-semibold py-3 rounded-xl text-sm"
            >
              + Keranjang
            </button>
            <button
              onClick={() => { add(product.id, qty); navigate({ to: "/checkout" }); }}
              className="flex-1 bg-primary text-primary-foreground font-semibold py-3 rounded-xl text-sm"
            >
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
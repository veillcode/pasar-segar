import { useState } from "react";
import { KonfirmasiKeranjang } from "@/components/KonfirmasiKeranjang";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import { sharedStyle, startShared } from "@/lib/shared-transition";

export function ProductCard({ product, variant = "grid" }: { product: Product; variant?: "grid" | "row" }) {
  const [tanya, setTanya] = useState(false);
  const konfirmasi = tanya && <KonfirmasiKeranjang product={product} onClose={() => setTanya(false)} />;
  const selectForCheckout = useStore((s) => s.selectForCheckout);
  const navigate = useNavigate();

  if (variant === "row") {
    return (
      <>
      {konfirmasi}
      <Link
        to="/produk/$slug"
        params={{ slug: product.slug }}
      data-card={product.slug}
      onClick={(e) => startShared(product.slug, e.currentTarget)}
        className="flex gap-3 bg-white rounded-2xl p-3 border border-border shadow-[var(--shadow-soft)] transition-transform duration-150 ease-out active:scale-[0.98]"
      >
        <img data-shared="image" style={sharedStyle(product.slug, "image")} src={product.image} alt={product.name} className="w-24 h-24 rounded-xl object-cover bg-muted shrink-0" loading="lazy" />
        <div className="flex-1 min-w-0 flex flex-col">
          <h3 data-shared="title" style={sharedStyle(product.slug, "title")} className="font-semibold text-[15px] text-foreground line-clamp-1">{product.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{product.weight}</p>
          <p className="font-bold text-foreground mt-1">{rupiah(product.price)}<span className="text-xs font-normal text-muted-foreground">/{product.weight.split(" ")[1]}</span></p>
          <div className="flex items-center justify-between mt-auto pt-1">
            <span />
            <button
              onClick={(e) => { e.preventDefault(); setTanya(true); }}
              className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-transform duration-150 ease-out active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" /> Keranjang
            </button>
          </div>
        </div>
      </Link>
      </>
    );
  }

  return (
    <>
    {konfirmasi}
    <Link
      to="/produk/$slug"
      params={{ slug: product.slug }}
      data-card={product.slug}
      onClick={(e) => startShared(product.slug, e.currentTarget)}
      className="bg-white rounded-2xl overflow-hidden border border-white shadow-[var(--shadow-soft)] flex flex-col transition-transform duration-150 ease-out active:scale-[0.98]"
    >
      <div className="aspect-square bg-muted">
        <img data-shared="image" style={sharedStyle(product.slug, "image")} src={product.image} alt={product.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-2.5 flex-1 flex flex-col">
        <h3 data-shared="title" style={sharedStyle(product.slug, "title")} className="font-semibold text-sm text-foreground line-clamp-1">{product.name}</h3>
        <p className="text-[11px] text-muted-foreground">{product.weight}</p>
        <p className="font-bold text-foreground mt-1 text-[15px]">{rupiah(product.price)}<span className="text-[11px] font-normal text-muted-foreground">/{product.weight.split(" ")[1]}</span></p>
        <div className="mt-2 flex gap-1.5">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); selectForCheckout(product.id); navigate({ to: "/checkout" }); }}
            className="h-8 flex-1 bg-primary text-primary-foreground text-xs font-semibold rounded-sm flex items-center justify-center transition-transform duration-150 ease-out active:scale-95"
          >
            Beli
          </button>
          <button
            aria-label={`Tambah ${product.name} ke keranjang`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setTanya(true); }}
            className="h-8 w-8 shrink-0 bg-primary text-primary-foreground rounded-sm flex items-center justify-center transition-transform duration-150 ease-out active:scale-95"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </Link>
    </>
  );
}
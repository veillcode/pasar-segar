import { Link, useNavigate } from "@tanstack/react-router";
import { Star, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { useStore } from "@/lib/store";
import { sharedStyle, startShared } from "@/lib/shared-transition";

export function ProductCard({ product, variant = "grid" }: { product: Product; variant?: "grid" | "row" }) {
  const add = useStore((s) => s.add);
  const selectForCheckout = useStore((s) => s.selectForCheckout);
  const navigate = useNavigate();

  if (variant === "row") {
    return (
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
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3 w-3 fill-accent text-accent" />
              {product.rating} <span>({product.reviews >= 1000 ? `${(product.reviews/1000).toFixed(1)}k` : product.reviews})</span>
            </span>
            <button
              onClick={(e) => { e.preventDefault(); add(product.id); }}
              className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 transition-transform duration-150 ease-out active:scale-95"
            >
              <Plus className="h-3.5 w-3.5" /> Keranjang
            </button>
          </div>
        </div>
      </Link>
    );
  }

  return (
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
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground mt-0.5">
          <Star className="h-3 w-3 fill-accent text-accent" />
          {product.rating} ({product.reviews >= 1000 ? `${(product.reviews/1000).toFixed(1)}k` : product.reviews})
        </div>
        <div className="mt-2 flex gap-1.5">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); selectForCheckout(product.id); navigate({ to: "/checkout" }); }}
            className="h-8 flex-1 bg-primary text-primary-foreground text-xs font-semibold rounded-sm flex items-center justify-center transition-transform duration-150 ease-out active:scale-95"
          >
            Beli
          </button>
          <button
            aria-label={`Tambah ${product.name} ke keranjang`}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); add(product.id); }}
            className="h-8 w-8 shrink-0 bg-primary text-primary-foreground rounded-sm flex items-center justify-center transition-transform duration-150 ease-out active:scale-95"
          >
            <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </Link>
  );
}
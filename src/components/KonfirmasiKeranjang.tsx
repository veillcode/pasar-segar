import { useState } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/products";
import { rupiah } from "@/lib/format";
import { useStore } from "@/lib/store";

export function KonfirmasiKeranjang({ product, awal = 1, onClose }: { product: Product; awal?: number; onClose: () => void }) {
  const add = useStore((s) => s.add);
  const [qty, setQty] = useState(awal);
  const tambah = () => {
    add(product.id, qty);
    toast.success(`${qty} × ${product.name} masuk keranjang`);
    onClose();
  };
  const bulat = "grid h-9 w-9 place-items-center rounded-full border border-border disabled:opacity-30 active:scale-90";

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Konfirmasi keranjang" onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-t-3xl bg-white p-5 pb-6 animate-in slide-in-from-bottom duration-300">
        <p className="mb-3 font-bold">Tambah ke keranjang?</p>
        <div className="flex items-center gap-3">
          <img src={product.image} alt="" className="h-20 w-20 rounded-2xl bg-muted object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{product.name}</p>
            <p className="text-xs text-muted-foreground">{product.weight}</p>
            <p className="mt-1 font-bold text-primary">{rupiah(product.price)}</p>
          </div>
        </div>
        <div className="my-4 flex items-center justify-between">
          <span className="text-sm font-semibold">Jumlah</span>
          <div className="flex items-center gap-4">
            <button type="button" aria-label="Kurangi" disabled={qty <= 1} onClick={() => setQty(qty - 1)} className={bulat}><Minus className="h-4 w-4" /></button>
            <span className="w-6 text-center font-bold">{qty}</span>
            <button type="button" aria-label="Tambah" onClick={() => setQty(qty + 1)} className={bulat}><Plus className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-border py-3 font-semibold">Batal</button>
          <button type="button" onClick={tambah} className="rounded-xl bg-primary py-3 font-bold text-primary-foreground active:scale-[.98]">Tambah · {rupiah(product.price * qty)}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

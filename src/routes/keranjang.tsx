import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { useCartDetails, useStore } from "@/lib/store";
import { useShippingMap } from "@/lib/catalog";
import { rupiah } from "@/lib/format";

export const Route = createFileRoute("/keranjang")({
  head: () => ({ meta: [{ title: "Keranjang — Pasar Segar" }] }),
  component: KeranjangPage,
});

function KeranjangPage() {
  const { items } = useCartDetails(false);
  // yang disimpan yang TIDAK diceklis, jadi barang baru otomatis terceklis
  const [lepas, setLepas] = useState<string[]>([]);
  const dipilih = items.filter((i) => !lepas.includes(i.productId));
  const subtotal = dipilih.reduce((a, i) => a + i.lineTotal, 0);
  const count = dipilih.reduce((a, i) => a + i.qty, 0);
  const semua = items.length > 0 && dipilih.length === items.length;
  const setQty = useStore((s) => s.setQty);
  const remove = useStore((s) => s.remove);
  const checkoutCart = useStore((s) => s.checkoutCart);
  const shipping = useStore((s) => s.shippingMethod);
  const shippingMap = useShippingMap();
  const ongkir = dipilih.length ? shippingMap[shipping]?.price ?? 0 : 0;
  const total = subtotal + ongkir;

  return (
    <MobileShell>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="flex-1 text-center font-semibold text-base">Keranjang</h1>
          <button className="text-primary text-sm font-semibold">Edit</button>
        </div>
      </header>

      {items.length === 0 ? (
        <div className="rise flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div className="text-6xl mb-3">🛒</div>
          <h2 className="font-bold text-lg">Keranjang masih kosong</h2>
          <p className="text-sm text-muted-foreground mt-1">Yuk mulai belanja sayur segar hari ini!</p>
          <Link to="/" className="mt-5 bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-xl transition-transform active:scale-95">Mulai Belanja</Link>
        </div>
      ) : (
        <>
          <div className="px-4 pt-3">
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="h-4 w-4 accent-primary" checked={semua} onChange={() => setLepas(semua ? items.map((i) => i.productId) : [])} />
              Pilih semua ({dipilih.length}/{items.length})
            </label>
            <div className="space-y-2.5">
              <AnimatePresence initial={false}>
              {items.map((i) => (
                <motion.div
                  key={i.productId}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="bg-white rounded-2xl border border-border p-3 flex gap-3"
                >
                  <input type="checkbox" aria-label={`Pilih ${i.product.name}`} className="h-4 w-4 shrink-0 self-center accent-primary"
                    checked={!lepas.includes(i.productId)}
                    onChange={() => setLepas((l) => l.includes(i.productId) ? l.filter((x) => x !== i.productId) : [...l, i.productId])} />
                  <img src={i.product.image} alt={i.product.name} className="w-16 h-16 rounded-xl object-cover bg-muted" loading="lazy" />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm line-clamp-1">{i.product.name}</h3>
                        <p className="text-xs text-muted-foreground">{i.product.weight}</p>
                        <p className="font-bold text-sm mt-1">{rupiah(i.product.price)}</p>
                      </div>
                      <button onClick={() => remove(i.productId)} className="text-secondary p-1 h-fit transition-transform active:scale-90">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex justify-end mt-1">
                      <div className="inline-flex items-center border border-border rounded-lg">
                        <button onClick={() => setQty(i.productId, i.qty - 1)} className="px-2 py-1 active:scale-90 transition-transform"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="px-3 text-sm font-semibold">{i.qty}</span>
                        <button onClick={() => setQty(i.productId, i.qty + 1)} className="px-2 py-1 text-primary active:scale-90 transition-transform"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="px-4 pt-4">
            <div className="bg-white rounded-2xl border border-border p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{rupiah(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Ongkir</span><span>{rupiah(ongkir)}</span></div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-base"><span>Total</span><span className="text-primary">{rupiah(total)}</span></div>
            </div>
          </div>

          <div className="sticky bottom-0 bg-background pt-3 px-4 pb-3 mt-auto">
            <Link to="/checkout" disabled={!dipilih.length} onClick={() => checkoutCart(dipilih.map((i) => i.productId))} className="aria-disabled:pointer-events-none aria-disabled:opacity-40 block w-full bg-primary text-primary-foreground text-center font-semibold py-3.5 rounded-xl">
              Checkout ({count})
            </Link>
          </div>
        </>
      )}
    </MobileShell>
  );
}
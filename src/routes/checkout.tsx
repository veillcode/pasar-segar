import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, MapPin, Check, Shield, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MapPicker } from "@/components/MapPicker";
import { MobileShell } from "@/components/MobileShell";
import { DemoToggle, PaymentSheet, type DemoOutcome, type PayPhase } from "@/components/PaymentSheet";
import { useCartDetails, useStore } from "@/lib/store";
import { useShippingMap } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Pasar Segar" }] }),
  component: CheckoutPage,
});

const PAYMENTS = [
  { id: "cod", label: "COD (Bayar di Tempat)", icon: "💵" },
  { id: "transfer", label: "Transfer Bank", icon: "🏦" },
  { id: "qris", label: "QRIS", icon: "📱" },
  { id: "ewallet", label: "E-Wallet", icon: "💳" },
] as const;

function Step({ n, label, active, done }: { n: number; label: string; active?: boolean; done?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${done ? "bg-primary text-white" : active ? "bg-primary text-white" : "bg-muted text-muted-foreground border border-border"}`}>
        {done ? <Check className="h-3.5 w-3.5" /> : n}
      </div>
      <span className={`text-[10px] font-medium ${active || done ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}

function CheckoutPage() {
  const cart = useCartDetails();
  // isi pesanan dibekukan saat bayar, supaya tampilan tidak kosong setelah keranjang dihapus
  const [frozen, setFrozen] = useState<(typeof cart & { ongkir: number }) | null>(null);
  const { items, subtotal, count } = frozen ?? cart;
  const shipping = useStore((s) => s.shippingMethod);
  const setShipping = useStore((s) => s.setShipping);
  const payment = useStore((s) => s.paymentMethod);
  const setPayment = useStore((s) => s.setPayment);
  const setLastOrder = useStore((s) => s.setLastOrder);
  const clear = useStore((s) => s.clear);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [phase, setPhase] = useState<PayPhase | null>(null);
  const [paid, setPaid] = useState(false);
  const [outcome, setOutcome] = useState<DemoOutcome>("success");
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  const shippingMap = useShippingMap();

  // data penerima disimpan per akun supaya tidak perlu diketik ulang
  const [penerima, setPenerima] = useState<{ nama: string; hp: string; alamat: string; patokan?: string; titik?: { lat: number; lng: number } }>({ nama: "", hp: "", alamat: "" });
  const kunciPenerima = `penerima:${user?.id ?? "tamu"}`;
  useEffect(() => {
    try {
      const simpan = JSON.parse(localStorage.getItem(kunciPenerima) ?? "null");
      if (simpan) setPenerima(simpan);
    } catch { /* abaikan */ }
  }, [kunciPenerima]);
  const ubahPenerima = (patch: Partial<typeof penerima>) => {
    setPenerima((lama) => {
      const baru = { ...lama, ...patch };
      try { localStorage.setItem(kunciPenerima, JSON.stringify(baru)); } catch { /* abaikan */ }
      return baru;
    });
  };

  const ongkir = frozen?.ongkir ?? shippingMap[shipping]?.price ?? 0;
  const total = subtotal + ongkir;

  const handleBayar = async () => {
    if (!user) {
      toast.info("Silakan masuk untuk melanjutkan pesanan");
      navigate({ to: "/auth" });
      return;
    }
    if (busy.current || paid) return;
    if (!penerima.nama.trim() || !penerima.alamat.trim() || !/^\+?\d{9,15}$/.test(penerima.hp.replace(/[\s-]/g, ""))) {
      toast.error("Lengkapi nama, nomor HP, dan alamat dulu");
      return;
    }
    busy.current = true;
    setFrozen({ ...(frozen ?? cart), ongkir });
    // QRIS: langsung ke halaman scan, proses pembayaran dilakukan di sana
    const qris = payment !== "cod"; // semua non-COD punya halaman bayar sendiri
    if (!qris) setPhase("loading");
    try {
      if (!qris) {
        await new Promise((r) => setTimeout(r, 2000)); // simulasi proses
        if (!alive.current) return; // halaman sudah ditinggalkan: batal
        if (outcome === "failed") {
          setPhase("failed");
          return;
        }
      }
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          subtotal,
          shipping_fee: ongkir,
          total,
          shipping_method: shipping,
          payment_method: payment,
          status: "pending",
          recipient_name: penerima.nama.trim(),
          recipient_phone: penerima.hp.trim(),
          address: penerima.alamat.trim(),
          email: user.email,
          landmark: penerima.patokan?.trim() ?? "",
          location: penerima.titik ?? null,
        })
        .select("id, order_no")
        .single();
      if (error || !order) throw error ?? new Error("Gagal membuat pesanan");

      const lineItems = items.map((i) => ({
        order_id: order.id,
        product_id: i.product.id,
        product_slug: i.product.slug,
        product_name: i.product.name,
        product_weight: i.product.weight,
        price: i.product.price,
        qty: i.qty,
        line_total: i.lineTotal,
      }));
      const { error: itemErr } = await supabase.from("order_items").insert(lineItems);
      if (itemErr) throw itemErr;

      const snap = items.map((i) => ({ productId: i.productId, qty: i.qty }));
      setLastOrder(order.order_no, total, snap, user.id);

      // QRIS punya halaman bayar sendiri: status tetap pending sampai dikonfirmasi di sana
      if (qris) {
        navigate({ to: "/pembayaran/qris", replace: true });
        return;
      }

      await supabase.from("orders").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", order.id);
      clear();
      setPaid(true);
      setPhase("success");
    } catch (e) {
      console.error(e);
      setPhase("failed");
    } finally {
      busy.current = false;
    }
  };

  const closeSheet = () => {
    setPhase(null);
    if (!paid) setFrozen(null);
  };

  if (items.length === 0) {
    return (
      <MobileShell hideNav>
        <div className="p-8 text-center">Keranjang kosong. <Link className="text-primary" to="/">Belanja</Link></div>
      </MobileShell>
    );
  }

  return (
    <MobileShell hideNav>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/keranjang" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="flex-1 text-center font-semibold text-base">Checkout</h1>
          <div className="w-7" />
        </div>
        <div className="flex items-center px-4 pb-4">
          <Step n={1} label="Alamat" done />
          <div className="flex-1 h-px bg-primary mx-1 mb-4" />
          <Step n={2} label="Pengiriman" done />
          <div className="flex-1 h-px bg-primary mx-1 mb-4" />
          <Step n={3} label="Pembayaran" active done={paid} />
          <div className={`flex-1 h-px mx-1 mb-4 ${paid ? "bg-primary" : "bg-border"}`} />
          <Step n={4} label="Konfirmasi" done={paid} />
        </div>
      </header>

      <div className="px-4 pt-4">
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="mb-2 text-sm font-semibold flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />Alamat Pengiriman</p>
          <div className="space-y-2">
            <input aria-label="Nama penerima" placeholder="Nama penerima" autoComplete="name" value={penerima.nama} onChange={(e) => ubahPenerima({ nama: e.target.value })} className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            <input aria-label="Nomor HP" placeholder="Nomor HP" type="tel" autoComplete="tel" value={penerima.hp} onChange={(e) => ubahPenerima({ hp: e.target.value })} className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            <textarea aria-label="Alamat lengkap" placeholder="Alamat lengkap (jalan, nomor, kecamatan, kota)" rows={3} autoComplete="street-address" value={penerima.alamat} onChange={(e) => ubahPenerima({ alamat: e.target.value })} className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            <input aria-label="Patokan" placeholder="Patokan (mis. pagar hijau, sebelah masjid)" value={penerima.patokan ?? ""} onChange={(e) => ubahPenerima({ patokan: e.target.value })} className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary" />
            <MapPicker value={penerima.titik} onChange={(titik) => ubahPenerima({ titik })} />
          </div>
        </div>
      </div>

      <div className="px-4 pt-3">
        <div className="bg-white rounded-2xl border border-border p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold">Ringkasan Pesanan</p>
            <Link to="/keranjang" className="text-xs font-semibold text-primary">Ubah</Link>
          </div>
          <div className="space-y-3">
            {items.map((i) => (
              <div key={i.productId} className="flex items-center gap-3">
                <img src={i.product.image} alt={i.product.name} className="w-12 h-12 rounded-lg object-cover bg-muted" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold line-clamp-1">{i.product.name}</p>
                  <p className="text-xs text-muted-foreground">{i.qty} × {i.product.weight}</p>
                </div>
                <span className="text-sm font-semibold">{rupiah(i.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-4 pt-3">
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-sm font-semibold mb-2">Metode Pengiriman</p>
          <div className="space-y-2">
            {Object.keys(shippingMap).map((k) => {
              const s = shippingMap[k];
              const active = shipping === k;
              return (
                <button key={k} onClick={() => setShipping(k)} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 active:scale-[0.98] ${active ? "border-primary bg-primary-soft" : "border-border"}`}>
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${active ? "border-primary" : "border-border"}`}>
                    {active && <span className="w-2 h-2 rounded-full bg-primary" />}
                  </span>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold">{s.label}</p>
                    <p className="text-xs text-muted-foreground">{s.description}</p>
                  </div>
                  <span className="text-sm font-bold">{rupiah(s.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 pt-3">
        <div className="bg-white rounded-2xl border border-border p-4">
          <p className="text-sm font-semibold mb-2">Pilih Metode Pembayaran</p>
          <div className="space-y-2">
            {PAYMENTS.map((p) => {
              const active = payment === p.id;
              return (
                <button key={p.id} onClick={() => setPayment(p.id)} className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 active:scale-[0.98] ${active ? "border-primary bg-primary-soft" : "border-border"}`}>
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${active ? "border-primary" : "border-border"}`}>
                    {active && <Check className="h-3 w-3 text-primary" />}
                  </span>
                  <span className="text-lg">{p.icon}</span>
                  <span className="flex-1 text-left text-sm font-medium">{p.label}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-4 pt-3">
        <div className="bg-white rounded-2xl border border-border p-4 space-y-1.5 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal ({count} Produk)</span><span>{rupiah(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Ongkos Kirim</span><span>{rupiah(ongkir)}</span></div>
          <div className="border-t border-border pt-2 flex justify-between font-bold text-base"><span>Total Pembayaran</span><span className="text-primary">{rupiah(total)}</span></div>
        </div>
        <div className="bg-primary-soft rounded-xl p-3 mt-3 flex items-start gap-2">
          <Shield className="h-4 w-4 text-primary mt-0.5" />
          <div>
            <p className="text-xs font-semibold">Transaksi aman & terenkripsi</p>
            <p className="text-[11px] text-muted-foreground">Data Anda dijamin aman dengan enkripsi end-to-end.</p>
          </div>
        </div>
      </div>

      <div className="h-28" />
      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="phone-shell !min-h-0 !mt-0 !mb-0 !shadow-none !border-0">
          <div className="bg-white border-t border-border p-3">
            <button disabled={phase !== null || paid} onClick={handleBayar} className="w-full bg-primary text-primary-foreground font-bold py-3.5 rounded-xl flex items-center justify-between px-5 disabled:opacity-60">
              <span className="text-left leading-tight">
                <span className="block text-[15px]">{paid ? "Sudah Dibayar" : "Bayar Sekarang"}</span>
                <span className="block text-xs font-normal opacity-90">Total: {rupiah(total)}</span>
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {phase && (
        <PaymentSheet
          phase={phase}
          total={total}
          onClose={closeSheet}
          onRetry={handleBayar}
          onViewOrder={() => navigate({ to: "/detail-pesanan", replace: true })}
        />
      )}
      {import.meta.env.DEV && <DemoToggle value={outcome} onChange={setOutcome} />}
    </MobileShell>
  );
}
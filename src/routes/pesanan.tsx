import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bike, Check, ChevronDown, Home, MessageCircle, Package, Phone, ReceiptText } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { PesananScene } from "@/components/PesananScene";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { PRODUCTS } from "@/lib/products";

export const Route = createFileRoute("/pesanan")({ component: PesananPage });

const TEKS = [
  ["Pesanan diterima", "Kami cek stok sayurnya dulu."],
  ["Lagi dikemas", "Sayur segarmu masuk ke dalam box."],
  ["Dalam perjalanan", "Pak Budi menuju rumahmu."],
  ["Sudah sampai!", "Pak Budi di depan pintu."],
  ["Selamat memasak!", "Pesanan selesai. Makasih sudah belanja!"],
];
const STEPS = [["Diterima", ReceiptText], ["Dikemas", Package], ["Diantar", Bike], ["Sampai", Home]] as const;
const LAMA = [4000, 8000, 10000]; // simulasi, ms

function PesananPage() {
  const { user, loading } = useAuth();
  // hanya tampilkan pesanan milik akun yang sedang login
  const orderId = useStore((s) => (user && s.lastOrderUserId === user.id ? s.lastOrderId : undefined));
  const items = useStore((s) => s.lastOrderItems) ?? [];
  const [step, setStep] = useState(0);
  const [info, setInfo] = useState("");
  const aktif = !!orderId;
  const [buka, setBuka] = useState(false);
  const total = useStore((s) => s.lastOrderTotal ?? 0);
  const produk = items.flatMap((i) => {
    const p = PRODUCTS.find((x) => x.id === i.productId);
    return p ? [{ ...p, qty: i.qty }] : [];
  });
  const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
  const selesaiKey = `pesanan-selesai:${orderId}`;

  useEffect(() => {
    try { if (orderId && localStorage.getItem(selesaiKey)) setStep(4); } catch { /* abaikan */ }
  }, [orderId, selesaiKey]);
  useEffect(() => {
    if (!aktif || step >= 3) return;
    const t = setTimeout(() => setStep(step + 1), LAMA[step]);
    return () => clearTimeout(t);
  }, [aktif, step]);
  useEffect(() => {
    if (!info) return;
    const t = setTimeout(() => setInfo(""), 2500);
    return () => clearTimeout(t);
  }, [info]);

  // notifikasi sampai, hilang sendiri
  useEffect(() => { if (step === 3) setInfo("Pesananmu sudah sampai! Pak Budi di depan pintu."); }, [step]);

  const terima = () => {
    setStep(4);
    try { if (orderId) localStorage.setItem(selesaiKey, "1"); } catch { /* abaikan */ }
  };

  return (
    <MobileShell>
      <header className="flex items-center px-4 py-3">
        <Link to="/" aria-label="Kembali" className="-ml-1.5 p-1.5"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="flex-1 text-center font-bold">Pesanan kamu</h1>
        <div className="w-7" />
      </header>
      {!aktif ? (
        <div className="space-y-4 px-4 pb-24 text-center">
          <PesananScene step={0} />
          <p className="font-bold">{loading ? "Memuat..." : user ? "Belum ada pesanan" : "Masuk dulu untuk lihat pesanan"}</p>
          {!loading && <Link to={user ? "/" : "/auth"} className="block rounded-2xl bg-primary py-4 font-bold text-primary-foreground">{user ? "Mulai belanja" : "Masuk / Daftar"}</Link>}
        </div>
      ) : (
        <div className="space-y-4 px-4 pb-24">
          <PesananScene step={step} />
          <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
            <h2 className="text-2xl font-extrabold tracking-tight">{TEKS[step][0]}</h2>
            <p className="text-sm text-muted-foreground">{TEKS[step][1]}</p>
          </motion.div>
          <ol className="relative grid grid-cols-4">
            <div className="absolute left-[12.5%] right-[12.5%] top-4 h-1 rounded-full bg-border">
              <motion.div className="h-full rounded-full bg-primary" animate={{ width: `${(Math.min(step, 3) / 3) * 100}%` }} transition={{ duration: 0.8 }} />
            </div>
            {STEPS.map(([label, Icon], i) => (
              <li key={label} className="relative flex flex-col items-center gap-1 text-[11px] font-semibold">
                <span className={`grid h-9 w-9 place-items-center rounded-full border-2 transition-colors duration-500 ${i <= step ? "border-primary bg-primary text-primary-foreground" : "border-border bg-white text-muted-foreground"} ${i === step ? "ring-4 ring-primary/20" : ""}`}>
                  {i < step ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </span>
                {label}
              </li>
            ))}
          </ol>
          <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <button type="button" aria-expanded={buka} onClick={() => setBuka(!buka)} className="flex w-full items-center gap-3 p-3 text-left active:bg-muted/50">
              {produk[0] && <img src={produk[0].image} alt="" className="h-12 w-12 rounded-xl object-cover" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{produk[0]?.name ?? "Pesananmu"}{produk.length > 1 && ` +${produk.length - 1} lainnya`}</span>
                <span className="block text-xs text-muted-foreground">Lihat detail · {produk.reduce((a, p) => a + p.qty, 0)} barang</span>
              </span>
              <span className="text-sm font-bold text-primary">{rp(total)}</span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${buka ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {buka && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <ul className="space-y-3 border-t border-border p-3">
                    {produk.map((p) => (
                      <li key={p.id} className="flex items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-14 w-14 rounded-xl object-cover" />
                        <div className="flex-1"><p className="text-sm font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.qty} × {rp(p.price)} ({p.weight})</p></div>
                        <p className="text-sm font-bold">{rp(p.price * p.qty)}</p>
                      </li>
                    ))}
                    <li className="border-t border-dashed border-border pt-2 text-xs text-muted-foreground">No. pesanan: {orderId}</li>
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {step < 4 && (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-soft font-bold text-primary">PB</span>
            <div className="flex-1"><p className="font-bold">Pak Budi</p><p className="text-xs text-muted-foreground">Kurir Pasar Segar</p></div>
            {([["Chat", MessageCircle], ["Telepon", Phone]] as const).map(([n, Icon]) => (
              <button key={n} type="button" aria-label={n} onClick={() => setInfo(`${n} belum tersedia di demo`)} className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary active:scale-90"><Icon className="h-4 w-4" /></button>
            ))}
          </div>
          )}
          <motion.button type="button" onClick={terima} disabled={step !== 3} whileTap={{ scale: 0.96 }}
            animate={step === 3 ? { scale: [1, 1.03, 1] } : { scale: 1 }} transition={step === 3 ? { repeat: Infinity, duration: 1.6 } : undefined}
            className={`flex h-14 w-full items-center justify-center gap-2 rounded-2xl text-base font-bold transition-colors duration-500 ${step === 4 ? "bg-primary-soft text-primary" : "bg-primary text-primary-foreground disabled:opacity-35"} ${step === 3 ? "shadow-[0_10px_22px_-8px_rgba(35,131,79,.7)]" : ""}`}>
            {step === 4 && <span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3.5 w-3.5" /></span>}
            Pesanan diterima
          </motion.button>
          {step === 4 && <Link to="/" className="block text-center text-sm font-bold text-primary">Belanja lagi</Link>}
        </div>
      )}
      <AnimatePresence>
        {info && (
          <motion.div key={info} role="status" initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -80, opacity: 0 }}
            className="fixed left-1/2 top-3 z-50 w-[min(360px,92%)] rounded-2xl bg-neutral-900 p-3 text-sm text-white shadow-xl" style={{ x: "-50%" }}>
            <p className="font-bold">{info}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </MobileShell>
  );
}
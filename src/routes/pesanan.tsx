import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bike, Check, Home, MessageCircle, Package, Phone, ReceiptText } from "lucide-react";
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
          <div className="space-y-1 rounded-2xl border border-border bg-white p-4 text-sm shadow-sm">
            <p className="font-bold">{orderId}</p>
            {items.map((i) => <p key={i.productId} className="text-muted-foreground">{i.qty} × {PRODUCTS.find((p) => p.id === i.productId)?.name ?? "Produk"}</p>)}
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
          {step >= 3 && (
            <motion.button type="button" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onClick={terima} disabled={step === 4}
              className={`w-full rounded-2xl py-4 font-bold ${step === 4 ? "bg-primary-soft text-primary" : "bg-primary text-primary-foreground shadow-lg active:scale-[.98]"}`}>
              {step === 4 ? "✓ Pesanan diterima" : "Pesanan diterima"}
            </motion.button>
          )}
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
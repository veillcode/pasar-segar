import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bike, Check, ChevronDown, Home, MessageCircle, Package, Phone, ReceiptText } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { PesananScene } from "@/components/PesananScene";
import { supabase } from "@/integrations/supabase/client";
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
// status dihitung dari umur pesanan (menit). Kecilkan angkanya kalau mau tes cepat.
const MULAI_KEMAS = 1, MULAI_ANTAR = 60, SAMPAI = 120;
const STATUS = ["Diterima", "Dikemas", "Diantar", "Sampai", "Selesai"];
const PENJELASAN = [
  "baru masuk, stok sedang dicek.",
  `sedang dikemas, menunggu kurir berangkat.`,
  "sudah diantar, kurir dalam perjalanan.",
  "sudah sampai. Tekan \"Pesanan diterima\".",
  "sudah kamu terima.",
];
const kunciSelesai = (no: string) => `pesanan-selesai:${no}`;
const sudahDiterima = (no: string) => { try { return !!localStorage.getItem(kunciSelesai(no)); } catch { return false; } };
const jam = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
const statusPesanan = (o: any, now: number) => {
  if (sudahDiterima(o.order_no)) return 4;
  if (o.tahap != null) return o.tahap as number; // diatur admin
  const menit = (now - new Date(o.created_at).getTime()) / 60000;
  return menit >= SAMPAI ? 3 : menit >= MULAI_ANTAR ? 2 : menit >= MULAI_KEMAS ? 1 : 0;
};
const namaPesanan = (o: any) => `${o.items[0]?.product_name ?? "Pesananmu"}${o.items.length > 1 ? ` +${o.items.length - 1} lainnya` : ""}`;
const gambar = (slug?: string) => PRODUCTS.find((p) => p.slug === slug)?.image;

function PesananPage() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState<any[] | null>(null);
  const [pilih, setPilih] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [info, setInfo] = useState("");
  const [buka, setBuka] = useState(false);
  const [yakin, setYakin] = useState(""); // id pesanan yang menunggu konfirmasi batal

  // semua pesanan lunas milik akun yang sedang login, terbaru di atas
  useEffect(() => {
    if (loading) return;
    if (!user) { setOrders([]); return; }
    let batal = false;
    (async () => {
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).eq("status", "paid").order("created_at", { ascending: false });
      const lengkap = await Promise.all((data ?? []).map(async (o: any) => {
        const { data: items } = await supabase.from("order_items").select("*").eq("order_id", o.id);
        return { ...o, items: items ?? [] };
      }));
      if (!batal) setOrders(lengkap);
    })();
    return () => { batal = true; };
  }, [user, loading]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // pesanan tetap tampil sampai "Pesanan diterima" ditekan (4 = selesai)
  const berjalan = orders?.filter((o) => statusPesanan(o, now) < 4) ?? [];
  const order = berjalan.find((o) => o.order_no === pilih) ?? berjalan[0];
  const aktif = !!order;
  const orderId: string = order?.order_no ?? "";
  const step = order ? statusPesanan(order, now) : 0;
  const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
  useEffect(() => {
    if (!info) return;
    const t = setTimeout(() => setInfo(""), 2500);
    return () => clearTimeout(t);
  }, [info]);

  // notifikasi sampai, hilang sendiri
  useEffect(() => { if (step === 3) setInfo("Pesananmu sudah sampai! Pak Budi di depan pintu."); }, [step, orderId]);

  const terima = (no: string) => {
    try { localStorage.setItem(kunciSelesai(no), "1"); } catch { /* abaikan */ }
    setNow(Date.now());
  };

  // bisa dibatalkan 60 detik sejak dibayar, selama belum diproses admin
  const sisaBatal = (o: any) => (o.tahap ?? 0) > 0 ? 0 : Math.max(0, Math.ceil((new Date(o.paid_at ?? o.created_at).getTime() + 60000 - now) / 1000));

  const batalkan = async (id: string) => {
    // baca ulang: admin mungkin baru saja memproses
    const { data } = await supabase.from("orders").select("*").eq("id", id).single();
    if (!data || sisaBatal(data) <= 0) { setInfo("Pesanan sudah tidak bisa dibatalkan"); return; }
    const { error } = await supabase.from("orders").update({ status: "cancelled" }).eq("id", id);
    if (error) { setInfo("Gagal membatalkan, coba lagi"); return; }
    setOrders((l) => l?.filter((o) => o.id !== id) ?? null);
    setYakin("");
    setInfo("Pesanan dibatalkan");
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
          <p className="font-bold">{loading || !orders ? "Memuat..." : user ? "Tidak ada pesanan berjalan" : "Masuk dulu untuk lihat pesanan"}</p>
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
          {berjalan.map((o) => {
            const s = statusPesanan(o, now);
            const dipilih = o.order_no === orderId;
            const terbuka = dipilih && buka;
            return (
              <div key={o.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${dipilih && berjalan.length > 1 ? "border-primary" : "border-border"}`}>
                <button type="button" aria-expanded={terbuka} onClick={() => { setPilih(o.order_no); setBuka(dipilih ? !buka : true); }} className="flex w-full items-center gap-3 p-3 text-left active:bg-muted/50">
                  {o.items[0] && <img src={gambar(o.items[0].product_slug)} alt="" className="h-12 w-12 rounded-xl object-cover" />}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{namaPesanan(o)}</span>
                    <span className="block text-xs text-muted-foreground">Lihat detail · {o.items.reduce((a: number, p: any) => a + p.qty, 0)} barang · total termasuk ongkir</span>
                    <span className="mt-1 block text-xs text-muted-foreground"><b className="text-primary">{STATUS[s]}</b> · Dipesan jam {jam(o.created_at)}, {PENJELASAN[s]}</span>
                  </span>
                  <span className="text-sm font-bold text-primary">{rp(Number(o.total))}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${terbuka ? "rotate-180" : ""}`} />
                </button>
                {sisaBatal(o) > 0 && (
                  <div className="flex items-center gap-2 border-t border-border p-3">
                    {yakin === o.id ? (
                      <>
                        <span className="flex-1 text-xs font-semibold">Batalkan? ({sisaBatal(o)} dtk)</span>
                        <button type="button" onClick={() => setYakin("")} className="rounded-lg border border-border px-3 py-2 text-xs font-semibold">Tidak</button>
                        <button type="button" onClick={() => batalkan(o.id)} className="rounded-lg bg-secondary px-3 py-2 text-xs font-bold text-white">Ya, batalkan</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setYakin(o.id)} className="w-full rounded-lg border border-secondary py-2 text-xs font-bold text-secondary">Batalkan pesanan ({sisaBatal(o)} dtk)</button>
                    )}
                  </div>
                )}
                <AnimatePresence initial={false}>
                  {terbuka && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <ul className="space-y-3 border-t border-border p-3">
                        {o.items.map((p: any) => (
                          <li key={p.id} className="flex items-center gap-3">
                            <img src={gambar(p.product_slug)} alt={p.product_name} className="h-14 w-14 rounded-xl object-cover" />
                            <div className="flex-1"><p className="text-sm font-semibold">{p.product_name}</p><p className="text-xs text-muted-foreground">{p.qty} × {rp(Number(p.price))} ({p.product_weight})</p></div>
                            <p className="text-sm font-bold">{rp(Number(p.line_total))}</p>
                          </li>
                        ))}
                        {o.proof_photo && <li><img src={o.proof_photo} alt="Bukti pengiriman" className="max-h-48 w-full rounded-xl object-cover" /></li>}
                        <li className="border-t border-dashed border-border pt-2 text-xs text-muted-foreground">No. pesanan: {o.order_no}</li>
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          {step < 4 && (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary-soft font-bold text-primary">PB</span>
            <div className="flex-1"><p className="font-bold">Pak Budi</p><p className="text-xs text-muted-foreground">Kurir Pasar Segar</p></div>
            {([["Chat", MessageCircle], ["Telepon", Phone]] as const).map(([n, Icon]) => (
              <button key={n} type="button" aria-label={n} onClick={() => setInfo(`${n} belum tersedia di demo`)} className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-primary active:scale-90"><Icon className="h-4 w-4" /></button>
            ))}
          </div>
          )}
          {step === 4 && <Link to="/" className="block text-center text-sm font-bold text-primary">Belanja lagi</Link>}
          <motion.button type="button" onClick={() => terima(orderId)} disabled={step !== 3} whileTap={{ scale: 0.96 }}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-primary text-base font-bold text-primary-foreground disabled:opacity-35">
            Pesanan diterima
          </motion.button>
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
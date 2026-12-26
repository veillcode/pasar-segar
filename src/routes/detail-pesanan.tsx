import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, CheckCircle2, ChevronRight, Clock, Copy, MapPin, MessageCircle, Star, Truck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { MobileShell } from "@/components/MobileShell";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { PRODUCTS } from "@/lib/products";
import { rupiah, formatDateTimeWIB } from "@/lib/format";

export const Route = createFileRoute("/detail-pesanan")({
  head: () => ({ meta: [{ title: "Detail Pesanan — Pasar Segar" }] }),
  component: DetailPage,
});

const Kartu = ({ judul, children }: { judul?: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-border bg-white p-4 text-sm">
    {judul && <h2 className="mb-3 font-semibold">{judul}</h2>}
    {children}
  </section>
);
const Baris = ({ k, v }: { k: string; v: ReactNode }) => (
  <div className="flex justify-between gap-3 py-1"><span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v}</span></div>
);

function DetailPage() {
  const { user, loading } = useAuth();
  const orderNo = useStore((s) => (user && s.lastOrderUserId === user.id ? s.lastOrderId : undefined));
  const add = useStore((s) => s.add);
  const navigate = useNavigate();
  const [data, setData] = useState<{ order: any; items: any[] } | null>(null);
  const [pesan, setPesan] = useState("Memuat...");

  useEffect(() => {
    if (loading) return;
    if (!orderNo) { setPesan(user ? "Belum ada pesanan." : "Masuk dulu untuk lihat detail pesanan."); return; }
    (async () => {
      const { data: order } = await supabase.from("orders").select("*").eq("order_no", orderNo).maybeSingle();
      if (!order) { setPesan("Detail pesanan gagal dimuat."); return; }
      const { data: items } = await supabase.from("order_items").select("*").eq("order_id", order.id);
      setData({ order, items: items ?? [] });
    })();
  }, [loading, user, orderNo]);

  const o = data?.order;
  const items = data?.items ?? [];
  const cod = o?.payment_method === "cod";
  const lunas = o?.status === "paid" && !cod;
  const subtotal = items.reduce((a, i) => a + Number(i.line_total), 0);
  const Ikon = lunas || cod ? CheckCircle2 : Clock;

  const salin = () => navigator.clipboard.writeText(o.order_no).then(() => toast.success("Nomor pesanan disalin"), () => toast.error("Gagal menyalin"));
  const beliLagi = () => {
    items.forEach((i) => {
      const p = PRODUCTS.find((x) => x.slug === i.product_slug);
      if (p) add(p.id, i.qty);
    });
    navigate({ to: "/keranjang" });
  };

  return (
    <MobileShell hideNav>
      <header className="sticky top-0 z-20 flex items-center border-b border-border bg-background/95 px-4 py-3">
        <button type="button" onClick={() => navigate({ to: "/", replace: true })} aria-label="Kembali" className="-ml-1.5 p-1.5"><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="flex-1 text-center font-semibold">Detail Pesanan</h1>
        <div className="w-7" />
      </header>

      {!o ? (
        <p className="px-4 py-20 text-center text-sm text-muted-foreground">{pesan}</p>
      ) : (
        <div className="space-y-3 px-4 py-4 pb-24">
          <div className="flex items-center gap-3 rounded-2xl bg-primary p-4 text-primary-foreground">
            <Ikon className="h-9 w-9 shrink-0" />
            <div>
              <p className="font-bold">{cod ? (o.cash_received ? "Sudah dibayar (COD)" : "Bayar di tempat") : lunas ? "Pembayaran berhasil" : "Menunggu pembayaran"}</p>
              <p className="text-xs opacity-80">{formatDateTimeWIB(new Date(o.created_at))}</p>
            </div>
          </div>

          <Link to="/pesanan" className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 text-sm font-semibold active:bg-muted/50">
            <Truck className="h-5 w-5 text-primary" /><span className="flex-1">Lacak pesanan</span><ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>

          <Kartu judul="Alamat pengiriman">
            <div className="flex gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              <div><p className="font-semibold">{o.recipient_name} · {o.recipient_phone}</p><p className="text-muted-foreground">{o.address}</p></div>
            </div>
          </Kartu>

          <Kartu judul={`Produk (${items.length})`}>
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3">
                  <img src={PRODUCTS.find((p) => p.slug === i.product_slug)?.image} alt="" className="h-14 w-14 rounded-xl bg-muted object-cover" />
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{i.product_name}</p><p className="text-xs text-muted-foreground">{i.qty} × {rupiah(Number(i.price))} ({i.product_weight})</p></div>
                  <p className="font-semibold">{rupiah(Number(i.line_total))}</p>
                </li>
              ))}
            </ul>
          </Kartu>

          <Kartu judul="Rincian pembayaran">
            <Baris k="Metode" v={<span className="inline-flex items-center gap-1 uppercase"><Wallet className="h-4 w-4 text-primary" />{o.payment_method}</span>} />
            <Baris k="Subtotal produk" v={rupiah(subtotal)} />
            <Baris k="Ongkir & biaya lain" v={rupiah(Number(o.total) - subtotal)} />
            <div className="mt-2 flex justify-between border-t border-dashed border-border pt-3 text-base font-bold"><span>Total</span><span className="text-primary">{rupiah(Number(o.total))}</span></div>
          </Kartu>

          <Kartu>
            <div className="flex items-center justify-between gap-2">
              <div><p className="text-xs text-muted-foreground">No. pesanan</p><p className="font-semibold">{o.order_no}</p></div>
              <button type="button" onClick={salin} className="flex items-center gap-1 rounded-lg bg-primary-soft px-3 py-2 text-xs font-bold text-primary"><Copy className="h-3.5 w-3.5" />Salin</button>
            </div>
          </Kartu>

          <div className="grid grid-cols-2 gap-2">
            <Link to="/ulasan" className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-sm font-semibold"><Star className="h-4 w-4 text-primary" />Nilai toko</Link>
            <button type="button" onClick={() => toast("Bantuan belum tersedia")} className="flex items-center justify-center gap-2 rounded-xl border border-border bg-white py-3 text-sm font-semibold"><MessageCircle className="h-4 w-4 text-primary" />Bantuan</button>
          </div>
          <button type="button" onClick={beliLagi} disabled={!items.length} className="w-full rounded-xl bg-primary py-3.5 font-bold text-primary-foreground disabled:opacity-40">Beli lagi</button>
        </div>
      )}
    </MobileShell>
  );
}
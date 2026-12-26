// Isi satu pesanan: barang, jumlah, harga saat dibeli, dan ongkir.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/format";

interface Item { id: string; product_name: string; product_weight: string; price: number; qty: number; line_total: number }

export function RincianPesanan({ orderId, ongkir, total }: { orderId: string; ongkir: number; total: number }) {
  const [items, setItems] = useState<Item[] | null>(null);
  useEffect(() => {
    supabase.from("order_items").select("*").eq("order_id", orderId)
      .then(({ data }) => setItems(data ?? []));
  }, [orderId]);

  if (!items) return <p className="text-xs text-muted-foreground">Memuat...</p>;
  return (
    <div className="space-y-2 text-xs">
      {!items.length && <p className="text-muted-foreground">Rincian barang tidak tersedia.</p>}
      {items.map((i) => (
        <div key={i.id} className="flex justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold">{i.product_name}</p>
            <p className="text-muted-foreground">{i.qty} × {rupiah(i.price)} ({i.product_weight})</p>
          </div>
          <span className="shrink-0 font-semibold">{rupiah(i.line_total)}</span>
        </div>
      ))}
      <div className="flex justify-between border-t border-border pt-2 text-muted-foreground"><span>Ongkos kirim</span><span>{rupiah(ongkir)}</span></div>
      <div className="flex justify-between font-bold"><span>Total</span><span>{rupiah(total)}</span></div>
    </div>
  );
}

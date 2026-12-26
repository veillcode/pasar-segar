import { useState, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { MapPicker } from "@/components/MapPicker";
import { supabase } from "@/integrations/supabase/client";

type Alamat = { nama: string; hp: string; alamat: string; patokan?: string; titik?: { lat: number; lng: number } };
const input = "w-full rounded-2xl border border-transparent bg-muted/60 px-4 py-3 text-sm outline-none focus:border-primary focus:bg-white";
const tombol = "w-full rounded-full bg-primary py-3 active:scale-95 transition-transform text-sm font-bold text-primary-foreground";

function Kartu({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5 rounded-3xl bg-white p-4 shadow-[0_8px_24px_-16px_rgba(35,131,79,.55)]">
      <h2 className="text-lg font-extrabold tracking-tight">{judul}</h2>
      {children}
    </section>
  );
}

export function Pengaturan({ userId, nama, onNama, onKeluar }: { userId: string; nama: string; onNama: (n: string) => void; onKeluar: () => void }) {
  const [namaBaru, setNamaBaru] = useState(nama);
  const kunci = `penerima:${userId}`; // dipakai juga oleh halaman checkout
  const [a, setA] = useState<Alamat>(() => {
    const kosong = { nama: "", hp: "", alamat: "" };
    try { return JSON.parse(localStorage.getItem(kunci) ?? "null") ?? kosong; } catch { return kosong; }
  });
  const ubah = (patch: Partial<Alamat>) => setA((lama) => ({ ...lama, ...patch }));

  const simpanNama = async () => {
    const full_name = namaBaru.trim();
    if (!full_name) return toast.error("Nama tidak boleh kosong");
    const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    const { error } = data
      ? await supabase.from("profiles").update({ full_name }).eq("id", userId)
      : await supabase.from("profiles").insert({ id: userId, full_name });
    if (error) return toast.error(error.message);
    onNama(full_name);
    toast.success("Nama tersimpan");
  };

  const simpanAlamat = () => {
    if (!a.nama.trim() || !a.alamat.trim() || !/^\+?\d{9,15}$/.test(a.hp.replace(/[\s-]/g, ""))) {
      return toast.error("Lengkapi nama, nomor HP, dan alamat dulu");
    }
    try { localStorage.setItem(kunci, JSON.stringify(a)); } catch { return toast.error("Alamat gagal disimpan"); }
    toast.success("Alamat tersimpan");
  };

  return (
    <div className="space-y-4 px-4 py-4">
      <Kartu judul="Edit profil">
        <input aria-label="Nama" placeholder="Nama" value={namaBaru} onChange={(e) => setNamaBaru(e.target.value)} className={input} />
        <button type="button" onClick={simpanNama} className={tombol}>Simpan nama</button>
      </Kartu>
      <Kartu judul="Alamat saya">
        <input aria-label="Nama penerima" placeholder="Nama penerima" value={a.nama} onChange={(e) => ubah({ nama: e.target.value })} className={input} />
        <input aria-label="Nomor HP" placeholder="Nomor HP" type="tel" value={a.hp} onChange={(e) => ubah({ hp: e.target.value })} className={input} />
        <textarea aria-label="Alamat lengkap" placeholder="Alamat lengkap" rows={3} value={a.alamat} onChange={(e) => ubah({ alamat: e.target.value })} className={input} />
        <input aria-label="Patokan" placeholder="Patokan" value={a.patokan ?? ""} onChange={(e) => ubah({ patokan: e.target.value })} className={input} />
        <MapPicker value={a.titik} onChange={(titik) => ubah({ titik })} />
        <button type="button" onClick={simpanAlamat} className={tombol}>Simpan alamat</button>
      </Kartu>
      <button type="button" onClick={onKeluar} className="flex w-full items-center justify-center gap-2 rounded-full bg-secondary/10 py-3 text-sm font-bold text-secondary">
        <LogOut className="h-4 w-4" />Keluar
      </button>
    </div>
  );
}
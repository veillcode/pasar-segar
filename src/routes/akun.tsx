import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, User, Receipt, Heart, LogOut, Loader2, Package, Shield, Star, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Pengaturan } from "@/components/Pengaturan";
import { MobileShell } from "@/components/MobileShell";
import { useAuth, signOut } from "@/lib/auth";
import { useIsAdmin } from "@/lib/admin";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import { rupiah, formatDateTimeWIB } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/akun")({
  head: () => ({ meta: [{ title: "Akun — Pasar Segar" }] }),
  component: AkunPage,
});

interface OrderRow {
  id: string;
  order_no: string;
  total: number;
  status: string;
  created_at: string;
  payment_method?: string;
  cash_received?: boolean;
}

function AkunPage() {
  const { user, loading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const wishCount = useStore((s) => s.wishlist.length);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  const [claiming, setClaiming] = useState(false);
  const navigate = useNavigate();
  const [atur, setAtur] = useState(false);
  const [semua, setSemua] = useState(false);
  const keluar = async () => { await signOut(); setAtur(false); toast.success("Berhasil logout"); navigate({ to: "/" }); };

  const handleClaimAdmin = async () => {
    setClaiming(true);
    const { data, error } = await supabase.rpc("claim_first_admin");
    setClaiming(false);
    if (error) { toast.error(error.message); return; }
    if (data === true) { toast.success("Selamat! Kamu sekarang admin"); window.location.reload(); }
    else toast.info("Admin sudah ada. Hubungi admin untuk akses.");
  };

  useEffect(() => {
    if (!user) return;
    supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50)
      .then(({ data }) => setOrders(data ?? []));
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle()
      .then(({ data }) => setProfile(data));
  }, [user]);

  if (loading) {
    return <MobileShell><div className="flex justify-center pt-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div></MobileShell>;
  }

  if (!user) {
    return (
      <MobileShell>
        <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
          <div className="flex items-center gap-2 px-4 py-3">
            <Link to="/" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
            <h1 className="flex-1 text-center font-semibold text-base">Akun</h1>
            <div className="w-7" />
          </div>
        </header>
        <div className="px-4 pt-10 text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary-soft flex items-center justify-center text-primary"><User className="h-10 w-10" /></div>
          <h2 className="mt-4 font-bold text-lg">Belum masuk</h2>
          <p className="text-sm text-muted-foreground mt-1">Masuk untuk melihat pesanan dan profil Anda.</p>
          <Link to="/auth" className="inline-block mt-5 bg-primary text-primary-foreground font-bold px-8 py-3 rounded-xl">Masuk / Daftar</Link>
          <Link to="/ulasan" className="block mt-4 text-sm font-semibold text-primary">Lihat Rating & Testimoni</Link>
        </div>
      </MobileShell>
    );
  }

  const initials = (profile?.full_name ?? user.email ?? "U").slice(0, 2).toUpperCase();
  const STATUS_LABEL: Record<string, string> = {
    pending: "Menunggu Pembayaran", paid: "Lunas", packing: "Diproses",
    delivering: "Dikirim", completed: "Selesai", cancelled: "Dibatalkan",
  };

  const STATUS_STYLE: Record<string, string> = {
    pending: "bg-accent/15 text-foreground",
    paid: "bg-primary-soft text-primary",
    packing: "bg-primary-soft text-primary",
    delivering: "bg-primary-soft text-primary",
    completed: "bg-primary-soft text-primary",
    cancelled: "bg-secondary/10 text-secondary",
  };

  if (atur) {
    return (
      <MobileShell>
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-border/60 bg-background/95 px-4 py-3 backdrop-blur">
          <button type="button" aria-label="Kembali" onClick={() => setAtur(false)} className="-ml-1.5 p-1.5"><ArrowLeft className="h-5 w-5" /></button>
          <h1 className="flex-1 text-center text-base font-semibold">Pengaturan</h1>
          <div className="w-7" />
        </header>
        <Pengaturan userId={user.id} nama={profile?.full_name ?? ""} onNama={(full_name) => setProfile({ full_name })} onKeluar={keluar} />
        <div className="h-20" />
      </MobileShell>
    );
  }

  const tampil = semua ? orders : orders.slice(0, 3);
  const pintasan = [
    { label: "Favorit", icon: Heart, warna: "bg-secondary/10 text-secondary", to: "/wishlist" as const, angka: wishCount },
    { label: "Ulasan", icon: Star, warna: "bg-accent/20 text-foreground", to: "/ulasan" as const, angka: 0 },
    ...(isAdmin ? [{ label: "Admin", icon: Shield, warna: "bg-primary-soft text-primary", to: "/admin" as const, angka: 0 }] : []),
  ];
  const kotak = "relative flex flex-1 flex-col items-center gap-1.5 rounded-2xl py-3 text-xs font-semibold transition-transform active:scale-95";
  const bulat = "grid h-11 w-11 place-items-center rounded-2xl";

  return (
    <MobileShell>
      {/* atap lapak pasar */}
      <header className="bg-primary px-5 pb-8 pt-5 text-primary-foreground">
        <div className="flex items-center gap-3">
          <div className="grid h-16 w-16 shrink-0 -rotate-3 place-items-center rounded-3xl bg-white text-xl font-extrabold text-primary">{initials}</div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-extrabold tracking-tight">{profile?.full_name ?? "Pengguna"}</h1>
            <p className="truncate text-xs opacity-80">{user.email}</p>
          </div>
          <button type="button" aria-label="Pengaturan" onClick={() => { setAtur(true); window.scrollTo(0, 0); }} className="grid h-10 w-10 place-items-center rounded-full bg-white/15 active:scale-90">
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </header>
      <div aria-hidden className="flex">
        {Array.from({ length: 10 }, (_, i) => <span key={i} className={`h-4 flex-1 rounded-b-full ${i % 2 ? "bg-accent" : "bg-primary"}`} />)}
      </div>

      <div className="space-y-5 px-4 pb-24 pt-4">
        <nav className="flex gap-2">
          {pintasan.map(({ label, icon: Icon, warna, to, angka }) => (
            <Link key={label} to={to} className={kotak}>
              <span className={`${bulat} ${warna}`}><Icon className="h-5 w-5" /></span>
              {label}{angka > 0 && ` (${angka})`}
            </Link>
          ))}
          {!isAdmin && (
            <button type="button" onClick={handleClaimAdmin} disabled={claiming} className={`${kotak} disabled:opacity-60`}>
              <span className={`${bulat} bg-primary-soft text-primary`}>{claiming ? <Loader2 className="h-5 w-5 animate-spin" /> : <Shield className="h-5 w-5" />}</span>
              Jadi admin
            </button>
          )}
        </nav>

        <section>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-lg font-extrabold tracking-tight">Pesanan saya</h2>
            {orders.length > 3 && (
              <button type="button" onClick={() => setSemua(!semua)} className="text-xs font-bold text-primary">{semua ? "Ringkas" : `Lihat semua (${orders.length})`}</button>
            )}
          </div>
          {!orders.length && (
            <Link to="/" className="block rounded-3xl bg-primary-soft p-6 text-center text-sm font-semibold text-primary">
              <Package className="mx-auto mb-2 h-7 w-7" />Belum ada pesanan. Mulai belanja
            </Link>
          )}
          <ul className="space-y-2">
            {tampil.map((o) => {
              const belum = o.status === "paid" && o.payment_method === "cod" && !o.cash_received;
              return (
                <li key={o.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-[0_6px_18px_-12px_rgba(35,131,79,.55)]">
                  <span className={`${bulat} shrink-0 ${belum ? "bg-accent/20" : "bg-primary-soft text-primary"}`}><Receipt className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-extrabold">{rupiah(o.total)}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{formatDateTimeWIB(new Date(o.created_at))}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{o.order_no}</p>
                  </div>
                  <span className={`max-w-[92px] shrink-0 rounded-full px-2.5 py-1 text-center text-[10px] font-bold ${belum ? "bg-accent/20 text-foreground" : STATUS_STYLE[o.status] ?? "bg-muted text-foreground"}`}>
                    {o.status === "paid" && o.payment_method === "cod" ? (belum ? "COD – belum dibayar" : "Lunas (COD)") : STATUS_LABEL[o.status] ?? o.status}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </MobileShell>
  );
}
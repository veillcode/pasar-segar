import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, User, Receipt, Heart, LogOut, Loader2, Package, Shield, Star, Settings, ChevronRight, Leaf } from "lucide-react";
import { useEffect, useState } from "react";
import { Pengaturan } from "@/components/Pengaturan";
import { MobileShell } from "@/components/MobileShell";
import { useAuth, signOut } from "@/lib/auth";
import { useIsAdmin } from "@/lib/admin";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import { rupiah, formatDateTimeWIB } from "@/lib/format";
import { toast } from "sonner";
import sayur from "@/assets/akun-sayur.webp";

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
    pending: "bg-amber-100 text-amber-800",
    paid: "bg-primary-soft text-primary",
    packing: "bg-primary-soft text-primary",
    delivering: "bg-primary-soft text-primary",
    completed: "bg-primary-soft text-primary",
    cancelled: "bg-red-100 text-red-700",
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
    { label: "Favorit", icon: Heart, warna: "bg-rose-100 text-rose-500", to: "/wishlist" as const, angka: wishCount },
    { label: "Ulasan", icon: Star, warna: "bg-amber-100 text-amber-600", to: "/ulasan" as const, angka: 0 },
    ...(isAdmin ? [{ label: "Admin", icon: Shield, warna: "bg-primary-soft text-primary", to: "/admin" as const, angka: 0 }] : []),
  ];
  const kotak = "flex min-w-0 flex-col items-center gap-2 text-sm font-medium transition-transform active:scale-95";
  const bulat = "relative grid h-16 w-16 place-items-center rounded-full";

  return (
    <MobileShell>
      <div className="relative isolate -mb-20 flex-1 bg-white pb-20">
        {/* latar header: lapisan gradasi yang memudar ke putih */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden">
          <div className="akun-latar absolute inset-0" />
          <img src={sayur} alt="" className="absolute -right-7 -top-3 w-[58%] max-w-[250px] opacity-90 [mask-image:radial-gradient(115%_115%_at_100%_0%,#000_35%,rgba(0,0,0,.55)_60%,transparent_86%)]" />
        </div>

        <header className="px-5 pb-10 pt-8">
          <div className="flex items-center gap-3">
            <div className="grid h-16 w-16 min-[380px]:h-[72px] min-[380px]:w-[72px] shrink-0 place-items-center rounded-full border-4 border-white bg-primary-soft text-2xl font-extrabold text-primary shadow-md">{initials}</div>
            <div className="min-w-0 flex-1 text-white [text-shadow:0_1px_6px_rgba(20,70,30,.55)]">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h1 className="max-w-full truncate text-xl font-bold tracking-tight">{profile?.full_name ?? "Pengguna"}</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-primary [text-shadow:none]">
                <Leaf className="h-3 w-3" />Pelanggan Setia
              </span>
              </div>
              <p className="truncate text-sm">{user.email}</p>
            </div>
            <button type="button" aria-label="Pengaturan" onClick={() => { setAtur(true); window.scrollTo(0, 0); }} className="grid h-11 w-11 shrink-0 self-start place-items-center rounded-full bg-black/25 text-white ring-1 ring-white/50 active:scale-90">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </header>

        <nav className="grid grid-cols-3 px-4">
          {pintasan.map(({ label, icon: Icon, warna, to, angka }) => (
            <Link key={label} to={to} className={kotak}>
              <span className={`${bulat} ${warna}`}>
                <Icon className="h-7 w-7" />
                {angka > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">{angka}</span>}
              </span>
              {label}
            </Link>
          ))}
          {!isAdmin && (
            <button type="button" onClick={handleClaimAdmin} disabled={claiming} className={`${kotak} disabled:opacity-60`}>
              <span className={`${bulat} bg-primary-soft text-primary`}>{claiming ? <Loader2 className="h-7 w-7 animate-spin" /> : <Shield className="h-7 w-7" />}</span>
              Jadi admin
            </button>
          )}
        </nav>

        <section className="px-4 pb-6 pt-9">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight">Pesanan saya</h2>
            {orders.length > 3 && (
              <button type="button" onClick={() => setSemua(!semua)} className="flex shrink-0 items-center gap-0.5 py-1 text-sm font-semibold text-primary">
                {semua ? "Ringkas" : `Lihat semua (${orders.length})`}
                <ChevronRight className={`h-4 w-4 ${semua ? "-rotate-90" : ""}`} />
              </button>
            )}
          </div>
          {!orders.length && (
            <Link to="/" className="block rounded-2xl bg-primary-soft p-6 text-center text-sm font-semibold text-primary">
              <Package className="mx-auto mb-2 h-7 w-7" />Belum ada pesanan. Mulai belanja
            </Link>
          )}
          <ul className="space-y-3">
            {tampil.map((o) => {
              const belum = o.status === "paid" && o.payment_method === "cod" && !o.cash_received;
              return (
                <li key={o.id} className="flex items-center gap-2.5 rounded-2xl border border-black/[.04] bg-white p-3 min-[380px]:gap-3 shadow-[0_4px_16px_-6px_rgba(20,40,20,.12)]">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary min-[380px]:h-12 min-[380px]:w-12"><Receipt className="h-6 w-6" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-bold leading-tight">{rupiah(o.total)}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{formatDateTimeWIB(new Date(o.created_at))}</p>
                    <p className="break-words text-[11px] text-muted-foreground">{o.order_no}</p>
                  </div>
                  <span className={`max-w-[96px] shrink-0 rounded-full px-2.5 py-1.5 text-center text-[11px] font-semibold leading-snug ${belum ? "bg-amber-100 text-amber-800" : STATUS_STYLE[o.status] ?? "bg-muted text-foreground"}`}>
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
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, User, Receipt, Heart, LogOut, ChevronRight, Loader2, Package, Shield, Star, Settings } from "lucide-react";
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
    supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10)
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

  return (
    <MobileShell>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border/60">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/" className="p-1.5 -ml-1.5 text-foreground/80 active:scale-95 transition-transform">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="flex-1 text-center font-semibold text-base">Akun</h1>
          <div className="w-7" />
        </div>
      </header>

      <div className="px-4 py-4 space-y-5">
        {/* Profil sederhana */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3.5">
          <div className="h-12 w-12 shrink-0 rounded-full bg-primary-soft text-primary flex items-center justify-center text-sm font-bold">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-foreground">
                {profile?.full_name ?? "Pengguna"}
              </p>
              {isAdmin && (
                <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-accent/20 text-foreground">
                  ADMIN
                </span>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        {/* Pesanan Saya */}
        <section>
          <div className="mb-2 flex items-center justify-between px-0.5">
            <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Receipt className="h-3.5 w-3.5 text-primary" />
              Pesanan Saya
            </p>
            <span className="text-xs text-muted-foreground">{orders.length} pesanan</span>
          </div>

          <div className="rounded-2xl border border-border bg-white overflow-hidden divide-y divide-border">
            {orders.length === 0 ? (
              <div className="px-4 py-7 text-center">
                <Package className="h-6 w-6 mx-auto text-muted-foreground/50 mb-1.5" />
                <p className="text-xs text-muted-foreground">Belum ada pesanan</p>
              </div>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-muted-foreground truncate">{o.order_no}</span>
                    <span className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-medium ${o.payment_method === "cod" && o.status === "paid" && !o.cash_received ? "bg-accent/15 text-foreground" : STATUS_STYLE[o.status] ?? "bg-muted text-foreground"}`}>
                      {o.status === "paid" && o.payment_method === "cod"
                        ? (o.cash_received ? "Lunas (COD)" : "COD – belum dibayar")
                        : STATUS_LABEL[o.status] ?? o.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">{formatDateTimeWIB(new Date(o.created_at))}</span>
                    <span className="text-sm font-semibold text-foreground">{rupiah(o.total)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Menu */}
        <div className="rounded-2xl border border-border bg-white overflow-hidden divide-y divide-border">
          <Link to="/wishlist" className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-muted/60">
            <Heart className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-sm text-foreground">Wishlist</span>
            {wishCount > 0 && (
              <span className="text-xs text-muted-foreground">{wishCount}</span>
            )}
            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
          </Link>

          <button type="button" onClick={() => { setAtur(true); window.scrollTo(0, 0); }} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-muted/60">
            <Settings className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-sm text-foreground">Pengaturan</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
          </button>

          <Link to="/ulasan" className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-muted/60">
            <Star className="h-4 w-4 text-muted-foreground" />
            <span className="flex-1 text-sm text-foreground">Rating & Testimoni</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
          </Link>

          {isAdmin ? (
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 transition-colors active:bg-muted/60">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-sm text-foreground">Admin Panel</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground/60" />
            </Link>
          ) : (
            <button
              onClick={handleClaimAdmin}
              disabled={claiming}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors active:bg-muted/60 disabled:opacity-60"
            >
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-sm text-foreground">Jadi Admin (jika belum ada)</span>
              {claiming ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground/60" />}
            </button>
          )}
        </div>

      </div>
    </MobileShell>
  );
}
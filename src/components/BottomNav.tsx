import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LayoutGrid, Package, User } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

const tabs = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/kategori", label: "Kategori", icon: LayoutGrid },
  { to: "/pesanan", label: "Pesanan", icon: Package},
  { to: "/akun", label: "Akun", icon: User },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const [orderCount, setOrderCount] = useState(0);

  // angka = pesanan lunas yang belum diterima (sama dengan isi halaman Pesanan)
  useEffect(() => {
    if (!user) { setOrderCount(0); return; }
    let batal = false;
    const hitung = async () => {
      const { data } = await supabase.from("orders").select("*").eq("user_id", user.id).eq("status", "paid");
      const n = (data ?? []).filter((o: any) => !localStorage.getItem(`pesanan-selesai:${o.order_no}`)).length;
      if (!batal) setOrderCount(n);
    };
    hitung();
    const t = setInterval(hitung, 2000);
    return () => { batal = true; clearInterval(t); };
  }, [user, pathname]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 mx-auto w-[calc(100%-16px)] max-w-[400px] border-t border-black/5 bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-4 w-full mx-auto">
        {tabs.map((t) => {
          const active = t.to === "/" ? pathname === "/" : pathname.startsWith(t.to);
          const Icon = t.icon;
          const showBadge = t.label === "Pesanan" && orderCount > 0;
          const badgeNum = orderCount;
          return (
            <li key={t.to}>
              <Link
                to={t.to}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors duration-200 active:scale-95 ${active ? "text-primary" : "text-muted-foreground"}`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
                  <AnimatePresence mode="wait">
                    {showBadge && (
                      <motion.span
                        key={badgeNum}
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.7, opacity: 0 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-secondary text-white text-[10px] font-bold flex items-center justify-center"
                      >
                        {badgeNum}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
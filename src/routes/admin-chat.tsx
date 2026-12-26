import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { MobileShell } from "@/components/MobileShell";
import { RuangChat } from "@/components/RuangChat";
import { useIsAdmin } from "@/lib/admin";
import { daftarObrolan, namaPelanggan, useVersiChat } from "@/lib/chat";

export const Route = createFileRoute("/admin-chat")({
  head: () => ({ meta: [{ title: "Chat Customer — Pasar Segar" }] }),
  component: AdminChatPage,
});

function AdminChatPage() {
  const { isAdmin, checking } = useIsAdmin();
  const [dipilih, setDipilih] = useState<string | null>(null);
  useVersiChat(); // daftar ikut berubah saat ada pesan baru

  if (checking) return <MobileShell hideNav><p className="p-8 text-center text-sm">Memuat...</p></MobileShell>;
  if (!isAdmin) return <Navigate to="/akun" />;

  const daftar = daftarObrolan();
  return (
    <MobileShell hideNav>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          {dipilih ? (
            <button type="button" aria-label="Kembali" onClick={() => setDipilih(null)} className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></button>
          ) : (
            <Link to="/admin" aria-label="Kembali" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          )}
          <h1 className="min-w-0 flex-1 truncate text-center font-semibold text-base">{dipilih ? namaPelanggan(dipilih) : "Chat customer"}</h1>
          <div className="w-7" />
        </div>
      </header>

      {dipilih ? (
        <RuangChat key={dipilih} userId={dipilih} saya="cs" catatan="Kamu membalas sebagai customer service." />
      ) : (
        <ul className="space-y-2 px-4 pt-4">
          {!daftar.length && <li className="py-8 text-center text-sm text-muted-foreground">Belum ada chat dari customer.</li>}
          {daftar.map((o) => (
            <li key={o.userId}>
              <button type="button" onClick={() => setDipilih(o.userId)} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-white p-3 text-left">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{namaPelanggan(o.userId)}</p>
                  <p className="truncate text-xs text-muted-foreground">{o.terakhir.dari === "cs" ? "Kamu: " : ""}{o.terakhir.teks}</p>
                </div>
                {o.terakhir.dari === "pelanggan" && <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-white">Belum dibalas</span>}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </MobileShell>
  );
}

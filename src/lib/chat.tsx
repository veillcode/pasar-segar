import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Headset } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { useAuth } from "@/lib/auth";
import { RuangChat } from "@/components/RuangChat";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [{ title: "Customer Service — Pasar Segar" }] }),
  component: ChatPage,
});


function ChatPage() {
  const { user, loading } = useAuth();
  if (loading) return <MobileShell hideNav><p className="p-8 text-center text-sm">Memuat...</p></MobileShell>;
  // key: riwayat chat tiap akun terpisah
  const id = user?.id ?? "tamu";
  return <Obrolan key={id} userId={id} />;
}

function Obrolan({ userId }: { userId: string }) {
  return (
    <MobileShell hideNav>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link to="/" aria-label="Kembali" className="p-1.5 -ml-1.5"><ArrowLeft className="h-5 w-5" /></Link>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-soft text-primary"><Headset className="h-5 w-5" /></span>
          <h1 className="font-semibold text-base">Customer Service</h1>
        </div>
      </header>

      <RuangChat userId={userId} saya="pelanggan" catatan="Mode demo: chat hanya tersambung di browser ini." />
    </MobileShell>
  );
}

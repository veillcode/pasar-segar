// Gelembung pesan + kotak ketik, dipakai halaman pelanggan dan admin.
import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useChat, type Pesan } from "@/lib/chat";

export function RuangChat({ userId, saya, catatan }: { userId: string; saya: Pesan["dari"]; catatan: string }) {
  const { pesan, kirim } = useChat(userId);
  const [teks, setTeks] = useState("");
  const bawah = useRef<HTMLDivElement>(null);
  useEffect(() => { bawah.current?.scrollIntoView({ block: "end" }); }, [pesan.length]);

  const submit = () => {
    if (!teks.trim()) return;
    kirim(saya, teks.trim());
    setTeks("");
  };

  return (
    <>
      <div className="flex-1 space-y-2 px-4 pt-4 pb-24">
        <p className="mx-auto max-w-[280px] rounded-xl bg-muted p-3 text-center text-xs text-muted-foreground">{catatan}</p>
        {pesan.map((p) => (
          <div key={p.id} className={`flex ${p.dari === saya ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${p.dari === saya ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border border-border bg-white"}`}>
              <p className="whitespace-pre-wrap break-words">{p.teks}</p>
              <p className="mt-0.5 text-right text-[10px] opacity-70">{new Date(p.waktu).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</p>
            </div>
          </div>
        ))}
        <div ref={bawah} className="scroll-mb-24" />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="phone-shell !min-h-0 !mt-0 !mb-0 !shadow-none !border-0">
          <div className="flex gap-2 border-t border-border bg-white p-3">
            <input
              aria-label="Tulis pesan"
              placeholder="Tulis pesan..."
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) submit(); }}
              className="min-w-0 flex-1 rounded-full border border-border px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <button type="button" aria-label="Kirim" onClick={submit} disabled={!teks.trim()} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50">
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// Gelembung pesan + kotak ketik, dipakai halaman pelanggan dan admin.
import { Paperclip, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Lampiran } from "@/components/Lampiran";
import { useChat, type Pesan } from "@/lib/chat";
import { BATAS_MB, simpanFile } from "@/lib/lampiran";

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

  const lampirkan = async (file?: File) => {
    if (!file) return;
    if (file.size > BATAS_MB * 1024 * 1024) return toast.error(`File terlalu besar. Maksimal ${BATAS_MB} MB.`);
    const id = `${Date.now()}-${Math.random()}`;
    try {
      await simpanFile(id, file);
    } catch {
      return toast.error("File gagal disimpan. Penyimpanan mungkin penuh.");
    }
    const label = file.type.startsWith("image/") ? "📷 Foto" : file.type.startsWith("video/") ? "🎥 Video" : `📎 ${file.name}`;
    kirim(saya, label, { id, nama: file.name, tipe: file.type });
  };

  return (
    <>
      <div className="flex-1 space-y-2 px-4 pt-4 pb-24">
        <p className="mx-auto max-w-[280px] rounded-xl bg-muted p-3 text-center text-xs text-muted-foreground">{catatan}</p>
        {pesan.map((p) => (
          <div key={p.id} className={`flex ${p.dari === saya ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${p.dari === saya ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border border-border bg-white"}`}>
              {p.file ? (
                <Lampiran {...p.file} />
              ) : (
                <p className="whitespace-pre-wrap break-words">{p.teks}</p>
              )}
              <p className="mt-0.5 text-right text-[10px] opacity-70">{new Date(p.waktu).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</p>
            </div>
          </div>
        ))}
        <div ref={bawah} className="scroll-mb-24" />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30">
        <div className="phone-shell !min-h-0 !mt-0 !mb-0 !shadow-none !border-0">
          <div className="flex gap-2 border-t border-border bg-white p-3">
            <label className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary-soft text-primary focus-within:outline-2">
              <Paperclip className="h-5 w-5" />
              <input type="file" aria-label="Kirim foto, video, atau file" className="sr-only"
                onChange={(e) => { lampirkan(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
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
import { FileText, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ambilFile } from "@/lib/lampiran";

export function Lampiran({ id, nama, tipe }: { id: string; nama: string; tipe: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [hilang, setHilang] = useState(false);
  const [besar, setBesar] = useState(false);
  useEffect(() => {
    let u = "";
    let batal = false;
    ambilFile(id)
      .then((f) => {
        if (batal) return;
        if (!f) return setHilang(true);
        u = URL.createObjectURL(f);
        setUrl(u);
      })
      .catch(() => setHilang(true));
    return () => { batal = true; if (u) URL.revokeObjectURL(u); };
  }, [id]);

  if (hilang) return <p className="italic">File tidak tersedia</p>;
  if (!url) return <p>Memuat...</p>;
  if (tipe.startsWith("image/")) {
    return (
      <>
        <button type="button" aria-label={`Buka foto ${nama}`} onClick={() => setBesar(true)} className="block">
          <img src={url} alt={nama} className="max-h-60 rounded-lg" />
        </button>
        {besar && createPortal(
          <div role="dialog" aria-modal="true" aria-label={nama} onClick={() => setBesar(false)} onKeyDown={(e) => { if (e.key === "Escape") setBesar(false); }} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4">
            <img src={url} alt={nama} className="max-h-full max-w-full object-contain" />
            <button type="button" autoFocus aria-label="Tutup" className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white"><X className="h-6 w-6" /></button>
          </div>,
          document.body,
        )}
      </>
    );
  }
  if (tipe.startsWith("video/")) return <video src={url} controls playsInline className="max-h-60 w-full rounded-lg" />;
  // file lain hanya bisa diunduh, tidak dibuka di dalam aplikasi
  return (
    <a href={url} download={nama} className="flex items-center gap-2 underline">
      <FileText className="h-5 w-5 shrink-0" />
      <span className="break-all">{nama}</span>
    </a>
  );
}
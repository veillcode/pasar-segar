import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { ambilFile } from "@/lib/lampiran";

export function Lampiran({ id, nama, tipe }: { id: string; nama: string; tipe: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [hilang, setHilang] = useState(false);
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
  if (tipe.startsWith("image/")) return <img src={url} alt={nama} className="max-h-60 rounded-lg" />;
  if (tipe.startsWith("video/")) return <video src={url} controls playsInline className="max-h-60 w-full rounded-lg" />;
  // file lain hanya bisa diunduh, tidak dibuka di dalam aplikasi
  return (
    <a href={url} download={nama} className="flex items-center gap-2 underline">
      <FileText className="h-5 w-5 shrink-0" />
      <span className="break-all">{nama}</span>
    </a>
  );
}
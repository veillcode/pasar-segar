// Foto profil: ketuk untuk ganti. Disimpan di browser ini saja (backend masih mode lokal).
import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";

const SIZE = 256;

// potong tengah jadi persegi dan kecilkan, supaya muat di localStorage
async function kecilkan(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // PNG transparan tidak jadi hitam
    ctx.fillRect(0, 0, SIZE, SIZE);
    const s = Math.min(img.naturalWidth, img.naturalHeight);
    ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, SIZE, SIZE);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function FotoProfil({ userId, initials }: { userId: string; initials: string }) {
  const kunci = `foto:${userId}`;
  const [foto, setFoto] = useState<string | null>(null);
  useEffect(() => {
    try { setFoto(localStorage.getItem(kunci)); } catch { setFoto(null); }
  }, [kunci]);

  const pilih = async (file?: File) => {
    if (!file) return;
    try {
      const data = await kecilkan(file);
      localStorage.setItem(kunci, data);
      setFoto(data);
      toast.success("Foto profil diganti");
    } catch {
      toast.error("Foto tidak bisa dipakai. Coba gambar JPG atau PNG.");
    }
  };

  return (
    <label className="relative shrink-0 cursor-pointer rounded-full focus-within:outline-2 focus-within:outline-white">
      <span className="grid h-16 w-16 min-[380px]:h-[72px] min-[380px]:w-[72px] place-items-center overflow-hidden rounded-full border-4 border-white bg-primary-soft text-2xl font-extrabold text-primary shadow-md">
        {foto ? <img src={foto} alt="" className="h-full w-full object-cover" /> : initials}
      </span>
      <span className="absolute -bottom-0.5 -right-0.5 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-primary text-white">
        <Camera className="h-3.5 w-3.5" />
      </span>
      <input
        type="file"
        accept="image/*"
        aria-label="Ganti foto profil"
        className="sr-only"
        onChange={(e) => { pilih(e.target.files?.[0]); e.target.value = ""; }}
      />
    </label>
  );
}

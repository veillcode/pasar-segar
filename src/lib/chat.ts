// Penyimpanan chat. Sementara di localStorage; ganti isi file ini saat backend sudah ada.
import { useEffect, useState } from "react";

export interface Pesan { id: string; dari: "pelanggan" | "cs"; teks: string; waktu: string; file?: { id: string; nama: string; tipe: string } }

const AWALAN = "chat:";

function baca(userId: string): Pesan[] {
  try { return JSON.parse(localStorage.getItem(AWALAN + userId) ?? "[]"); } catch { return []; }
}

export function daftarObrolan() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(AWALAN))
    .map((k) => k.slice(AWALAN.length))
    .map((userId) => ({ userId, terakhir: baca(userId).at(-1)! }))
    .filter((o) => o.terakhir)
    .sort((a, b) => b.terakhir.waktu.localeCompare(a.terakhir.waktu));
}

// id akun mode lokal berbentuk "local-email"
export const namaPelanggan = (userId: string) => (userId === "tamu" ? "Tamu" : userId.replace(/^local-/, ""));

/** muat ulang saat tab lain mengirim pesan */
export function useVersiChat() {
  const [versi, setVersi] = useState(0);
  useEffect(() => {
    const ubah = () => setVersi((v) => v + 1);
    window.addEventListener("storage", ubah);
    return () => window.removeEventListener("storage", ubah);
  }, []);
  return [versi, () => setVersi((v) => v + 1)] as const;
}

export function useChat(userId: string) {
  const [, segarkan] = useVersiChat();
  const pesan = baca(userId);
  const kirim = (dari: Pesan["dari"], teks: string, file?: Pesan["file"]) => {
    const baru = [...baca(userId), { id: `${Date.now()}-${Math.random()}`, dari, teks, file, waktu: new Date().toISOString() }];
    try { localStorage.setItem(AWALAN + userId, JSON.stringify(baru)); } catch { /* penyimpanan penuh */ }
    segarkan();
  };
  return { pesan, kirim };
}
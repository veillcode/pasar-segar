import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { MobileShell } from "@/components/MobileShell";
import { EmojiRating, moodBackground } from "@/components/BeriPenilaian";
import { Reviews } from "@/components/Reviews";
import { STORE_TARGET, useReviews } from "@/lib/reviews";

export const Route = createFileRoute("/ulasan")({
  head: () => ({ meta: [{ title: "Rating & Testimoni — Pasar Segar" }] }),
  component: UlasanPage,
});

function UlasanPage() {
  const [selected, setSelected] = useState(0);
  const all = useReviews((s) => s.reviews);
  const list = all.filter((r) => r.targetId === STORE_TARGET);
  const average = list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0;

  return (
    <MobileShell>
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2 px-4 py-3">
          <Link to="/akun" className="p-1.5 -ml-1.5" aria-label="Kembali"><ArrowLeft className="h-5 w-5" /></Link>
          <h1 className="flex-1 text-center font-semibold text-base">Rating Toko</h1>
          <div className="w-7" />
        </div>
      </header>

      <div className="px-4 py-4 space-y-4">
        <div className="rounded-2xl p-5 text-center" style={moodBackground(selected || Math.round(average))}>
          <EmojiRating rating={selected || Math.round(average)} />
          <div className="flex items-center justify-center gap-2 text-3xl font-extrabold">
            <Star className="h-7 w-7 fill-accent text-accent" />
            {list.length ? average.toFixed(1) : "-"}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {list.length ? `dari ${list.length} ulasan` : "Belum ada rating"}
          </p>
        </div>
        <Reviews targetId={STORE_TARGET} onRatingChange={setSelected} title="Testimoni Pelanggan" emptyText="Belum ada testimoni. Ceritakan pengalaman belanjamu!" />
      </div>
    </MobileShell>
  );
}

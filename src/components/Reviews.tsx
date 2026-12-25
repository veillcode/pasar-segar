import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useReviews, type Review } from "@/lib/reviews";

function Stars({ value, onChange }: { value: number; onChange?: (n: number) => void }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => {
        const icon = <Star className={`${onChange ? "h-7 w-7" : "h-3.5 w-3.5"} ${n <= value ? "fill-accent text-accent" : "text-border"}`} />;
        return onChange ? (
          <button key={n} type="button" aria-label={`${n} bintang`} aria-pressed={n === value} onClick={() => onChange(n)} className="p-1">
            {icon}
          </button>
        ) : (
          <span key={n}>{icon}</span>
        );
      })}
    </div>
  );
}

function ReviewForm({ targetId, userId, defaultName, mine, onDone, onRatingChange }: {
  targetId: string;
  userId: string;
  defaultName: string;
  mine?: Review;
  onDone: () => void;
  onRatingChange?: (n: number) => void;
}) {
  const save = useReviews((s) => s.save);
  const [rating, setRating] = useState(mine?.rating ?? 0);
  const [name, setName] = useState(mine?.name ?? defaultName);
  const [text, setText] = useState(mine?.text ?? "");
  // lapor pilihan bintang ke luar (untuk maskot); kembali 0 saat form ditutup
  useEffect(() => {
    onRatingChange?.(rating);
    return () => onRatingChange?.(0);
  }, [rating, onRatingChange]);
  const valid = rating > 0 && name.trim() && text.trim();

  return (
    <form
      className="bg-white rounded-2xl border border-border p-4 space-y-2.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        save({ targetId, userId, rating, name: name.trim(), text: text.trim(), createdAt: new Date().toISOString() });
        onDone();
      }}
    >
      <Stars value={rating} onChange={setRating} />
      <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Nama kamu" aria-label="Nama" className="w-full rounded-xl border border-border px-3 py-2 text-base outline-none focus:border-primary" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={300} rows={3} placeholder="Ceritakan pengalamanmu..." aria-label="Ulasan" className="w-full rounded-xl border border-border px-3 py-2 text-base outline-none focus:border-primary" />
      <button type="submit" disabled={!valid} className="w-full bg-primary text-primary-foreground font-semibold py-2.5 rounded-xl text-sm disabled:opacity-40">
        Kirim
      </button>
    </form>
  );
}

export function Reviews({ targetId, title, emptyText, limit = 20, onRatingChange }: {
  targetId: string;
  title: string;
  emptyText: string;
  limit?: number;
  onRatingChange?: (n: number) => void;
}) {
  const { user } = useAuth();
  const all = useReviews((s) => s.reviews);
  const remove = useReviews((s) => s.remove);
  const [open, setOpen] = useState(false);
  const list = all.filter((r) => r.targetId === targetId);
  const mine = list.find((r) => r.userId === user?.id);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold">{title}</h2>
        {user ? (
          <button type="button" onClick={() => setOpen(!open)} className="text-xs font-semibold text-primary">
            {open ? "Batal" : mine ? "Ubah punyaku" : "Tulis"}
          </button>
        ) : (
          <Link to="/auth" className="text-xs font-semibold text-primary">Masuk untuk menulis</Link>
        )}
      </div>

      {open && user && (
        <ReviewForm targetId={targetId} userId={user.id} defaultName={user.email?.split("@")[0] ?? ""} mine={mine} onDone={() => setOpen(false)} onRatingChange={onRatingChange} />
      )}

      {list.length === 0 && <p className="text-sm text-muted-foreground">{emptyText}</p>}

      {list.slice(0, limit).map((r) => (
        <div key={r.userId} className="bg-white rounded-2xl border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-full bg-primary-soft flex items-center justify-center font-bold text-primary uppercase">{r.name.slice(0, 2)}</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{r.name}</p>
              <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <Stars value={r.rating} />
          </div>
          <p className="mt-3 text-sm leading-relaxed break-words">{r.text}</p>
          {r.userId === user?.id && (
            <button type="button" onClick={() => remove(targetId, r.userId)} className="mt-2 text-xs font-semibold text-destructive">Hapus</button>
          )}
        </div>
      ))}
    </div>
  );
}
import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Check, Heart, Star, X } from "lucide-react";

export interface BeriPenilaianProps {
  storeName?: string;
  courierName?: string;
  onSubmitRating?: (data: { rating: number; tags: string[] }) => void | Promise<void>;
  onSendTip?: (amount: number) => void | Promise<void>;
  onSkipTip?: () => void;
  onClose?: () => void;
}

const BAD = ["Sayur kurang segar", "Telat sampai", "Kemasan rusak", "Pesanan kurang"];
const MID = ["Kualitas sayur", "Kecepatan antar", "Kemasan", "Ketepatan pesanan"];
const GOOD = ["Sayur segar", "Pengantar ramah", "Cepat sampai", "Kemasan rapi"];
const MOODS = [
  { color: "#ffd04a", label: "Geser bintangnya ya", ask: "", tags: [] as string[] },
  { color: "#ff6557", label: "Kecewa banget", ask: "Apa yang kurang?", tags: BAD },
  { color: "#ffac3d", label: "Kurang memuaskan", ask: "Apa yang kurang?", tags: BAD },
  { color: "#ffd04a", label: "Biasa aja", ask: "Apa yang bisa ditingkatkan?", tags: MID },
  { color: "#86cf52", label: "Segar & bagus!", ask: "Apa yang kamu suka?", tags: GOOD },
  { color: "#66cc4f", label: "Mantap banget!", ask: "Apa yang kamu suka?", tags: GOOD },
];
// struktur path sama di semua state supaya bisa morph mulus
const MOUTH = [
  "M78 132Q100 132 122 132Q100 132 78 132Z",
  "M72 146Q100 116 128 146Q100 116 72 146Z",
  "M76 140Q100 124 124 140Q100 124 76 140Z",
  "M76 134Q100 134 124 134Q100 134 76 134Z",
  "M68 122Q100 132 132 122Q100 166 68 122Z",
  "M60 118Q100 128 140 118Q100 188 60 118Z",
];
const BROW = [ // alis kiri; kanan dicerminkan
  "M56 68Q70 64 84 68", "M54 60Q70 68 88 80", "M56 70Q70 68 86 66",
  "M56 68Q70 64 84 68", "M56 62Q70 52 84 62", "M56 58Q70 46 84 58",
];
const TINTS = ["#FFF8E1", "#FDECEC", "#FFF3E8", "#FFF8E1", "#EAF8F0", "#EAF8F0"];
// warna solid bisa ditransisikan; gradasinya memudar ke warna latar aplikasi
export const moodBackground = (rating: number) => ({
  backgroundColor: TINTS[rating],
  backgroundImage: "linear-gradient(to bottom, transparent 35%, var(--color-background, var(--background, #fff)) 100%)",
  transition: "background-color 400ms ease",
});
const HEART = "M0 11C-22-3-9-18 0-7C9-18 22-3 0 11Z";
const TIPS = [2000, 5000, 10000];
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const spring = { type: "spring", stiffness: 320, damping: 22 } as const;

const CSS = `
.bp-float{animation:bp-float 2.6s ease-in-out infinite}
.bp-blink{animation:bp-blink 3.8s infinite;transform-origin:100px 96px}
.bp-shake{animation:bp-shake .5s ease-in-out 2}
.bp-pt{position:absolute;animation:bp-rise 1.4s ease-out both}
@keyframes bp-float{50%{transform:translateY(-6px)}}
@keyframes bp-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes bp-shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@keyframes bp-rise{0%{opacity:0;transform:translateY(20px) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateY(-45px) rotate(160deg)}}
@media (prefers-reduced-motion:reduce){.bp-float,.bp-blink,.bp-shake{animation:none}.bp-pt{display:none}}`;

function Particles({ kind }: { kind: "confetti" | "smoke" | "hearts" }) {
  const colors = kind === "smoke" ? ["#b9bec6"] : kind === "hearts" ? ["#ff7b9c"] : ["#ffc21a", "#4f9cf9", "#ff6b81", "#5cbf4a"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: kind === "smoke" ? 3 : 14 }, (_, i) => (
        <span key={i} className="bp-pt" style={{
          left: kind === "smoke" ? `${62 + i * 5}%` : `${12 + ((i * 37) % 76)}%`,
          top: kind === "smoke" ? `${16 - i * 4}%` : `${18 + ((i * 53) % 60)}%`,
          animationDelay: `${(i % 5) * 0.09}s`, color: colors[i % colors.length],
        }}>
          {kind === "hearts" ? <Heart className="h-4 w-4 fill-current" />
            : <i className={`block bg-current ${kind === "smoke" ? "h-3 w-3 rounded-full" : "h-2.5 w-1.5 rounded-sm"}`} />}
        </span>
      ))}
    </div>
  );
}

function Face({ rating, love }: { rating: number; love: boolean }) {
  const happy = rating >= 4;
  const fade = (on: boolean) => ({ initial: false, animate: { opacity: on ? 1 : 0 } });
  return (
    <svg viewBox="0 0 200 210" className="h-full w-full" role="img" aria-label={MOODS[rating].label}>
      <ellipse cx="100" cy="200" rx="52" ry="7" fill="#000" opacity=".1" />
      <g className="bp-float">
        <motion.circle id="face" cx="100" cy="102" r="82" initial={false} animate={{ fill: MOODS[rating].color }} />
        <path d="M52 56Q68 36 92 32" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".45" />
        <g id="eyebrows" fill="none" stroke="#4a2018" strokeWidth="6" strokeLinecap="round">
          <motion.path initial={false} animate={{ d: BROW[rating] }} transition={spring} />
          <g transform="matrix(-1 0 0 1 200 0)"><motion.path initial={false} animate={{ d: BROW[rating] }} transition={spring} /></g>
        </g>
        <g id="eyes">
          <motion.g {...fade(!happy && !love)}>
            <g className="bp-blink">
              {[72, 128].map((x) => (
                <g key={x}><circle cx={x} cy="96" r="12" fill="#fff" /><circle cx={x} cy="97" r="7" fill="#35190f" /><circle cx={x + 3} cy="94" r="2.5" fill="#fff" /></g>
              ))}
            </g>
          </motion.g>
          <motion.path {...fade(happy && !love)} d="M58 100Q72 82 86 100M114 100Q128 82 142 100" fill="none" stroke="#35190f" strokeWidth="7" strokeLinecap="round" />
        </g>
        <motion.g id="blush" {...fade(happy || love)} fill="#f0806f">
          <ellipse cx="52" cy="120" rx="13" ry="8" /><ellipse cx="148" cy="120" rx="13" ry="8" />
        </motion.g>
        {love && [72, 128].map((x) => (
          <g key={x} transform={`translate(${x} 96)`}>
            <motion.path id="heartEyes" d={HEART} fill="#ff3d6e" initial={{ scale: 0 }} animate={{ scale: [0, 1.45, 0.9, 1.15] }} transition={{ duration: 0.6 }} />
          </g>
        ))}
        <motion.path id="mouth" initial={false} animate={{ d: MOUTH[rating] }} transition={spring} fill="#5b1710" stroke="#4a2018" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function BeriPenilaian({ storeName = "Pasar Segar", courierName = "Pak Budi", onSubmitRating, onSendTip, onSkipTip, onClose }: BeriPenilaianProps) {
  const [value, setValue] = useState(0); // pecahan saat digeser
  const [tags, setTags] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "busy" | "sent">("idle");
  const [sheet, setSheet] = useState(false);
  const [tip, setTip] = useState(0);
  const [tipped, setTipped] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const dragging = useRef(false);
  const rating = Math.ceil(value);
  const mood = MOODS[rating];
  const locked = status !== "idle";

  // ganti kelompok tag = pilihan lama dibuang
  useEffect(() => setTags([]), [mood.tags]);
  useEffect(() => {
    if (status !== "sent") return;
    const t = setTimeout(() => setSheet(true), 1200);
    return () => clearTimeout(t);
  }, [status]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const fromPointer = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setValue(Math.min(5, Math.max(0.5, ((e.clientX - r.left) / r.width) * 5)));
  };
  const release = () => { dragging.current = false; setValue((v) => Math.ceil(v)); };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step || locked) return;
    e.preventDefault();
    setValue((v) => Math.min(5, Math.max(1, v + step)));
  };
  const submit = async () => {
    setStatus("busy"); setError("");
    try { await onSubmitRating?.({ rating, tags }); setStatus("sent"); }
    catch { setStatus("idle"); setError("Gagal mengirim. Coba lagi ya."); }
  };
  const sendTip = async () => {
    setSending(true); setError("");
    try {
      await onSendTip?.(tip);
      setTipped(true); setSheet(false); setToast(`Tip ${rp(tip)} terkirim ke ${courierName}`);
    } catch { setError("Tip gagal terkirim. Coba lagi ya."); }
    setSending(false);
  };
  const primary = "h-14 w-full rounded-2xl font-bold transition-colors active:scale-[.98]";

  return (
    <MotionConfig reducedMotion="user">
      <style>{CSS}</style>
      <div className="relative mx-auto flex min-h-[680px] w-full max-w-md flex-col overflow-hidden bg-background p-5 text-neutral-900">
        <header className="relative flex h-10 items-center justify-center">
          <button type="button" onClick={onClose} aria-label="Tutup" className="absolute left-0 grid h-10 w-10 place-items-center rounded-full bg-neutral-100"><X className="h-5 w-5" /></button>
          <h2 className="font-bold">{status === "sent" ? "Penilaian terkirim" : "Beri penilaian"}</h2>
        </header>
        <div className="mt-4 flex items-center gap-3">
          <div className="min-w-0 flex-1"><p className="truncate font-bold">{storeName}</p><p className="text-sm text-neutral-500">Diantar {courierName}</p></div>
          <div className="grid h-10 w-10 place-items-center rounded-full bg-green-100 text-sm font-bold text-green-800">{courierName.split(" ").map((w) => w[0]).join("").slice(0, 2)}</div>
        </div>

        <div className="relative mt-4 h-56 rounded-3xl" style={moodBackground(rating)}>
          <div key={rating} className={`h-full ${rating === 1 ? "bp-shake" : ""}`}><Face rating={rating} love={tipped} /></div>
          {rating === 1 && <Particles key="s" kind="smoke" />}
          {rating === 5 && !locked && <Particles key="c" kind="confetti" />}
          {status === "sent" && <Particles key="h" kind="hearts" />}
          {status === "sent" && (
            <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring} className="absolute right-2 top-6 origin-bottom-left rounded-2xl rounded-bl-none border border-neutral-200 bg-white px-3 py-2 text-sm font-bold shadow">Makasih!</motion.p>
          )}
        </div>

        <p aria-live="polite" className={`mt-3 text-center text-xl font-extrabold ${rating ? "" : "text-neutral-400"}`}>{mood.label}</p>
        <div role="slider" tabIndex={0} aria-label="Rating" aria-valuemin={0} aria-valuemax={5} aria-valuenow={rating} aria-valuetext={mood.label} aria-disabled={locked}
          className="mx-auto mt-2 flex w-64 cursor-pointer touch-none select-none"
          onKeyDown={onKey}
          onPointerDown={(e) => { if (locked) return; dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e); }}
          onPointerMove={(e) => dragging.current && fromPointer(e)}
          onPointerUp={release} onPointerCancel={release}>
          {[1, 2, 3, 4, 5].map((n) => (
            <motion.span key={n} className="relative flex flex-1 justify-center py-1" initial={false} animate={{ scale: rating === n ? 1.25 : 1 }} transition={spring}>
              <Star className="h-10 w-10 fill-neutral-200 text-neutral-200" />
              <Star className="absolute h-10 w-10 fill-amber-400 text-amber-400" style={{ clipPath: `inset(0 ${100 - Math.min(1, Math.max(0, value - n + 1)) * 100}% 0 0)` }} />
            </motion.span>
          ))}
        </div>

        <div className="mt-3 min-h-[132px] flex-1">
          <AnimatePresence mode="wait">
            {rating > 0 && (
              <motion.div key={mood.ask} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <p className="mb-2 text-sm font-bold">{mood.ask}</p>
                <div className="flex flex-wrap gap-2">
                  {mood.tags.map((t) => {
                    const on = tags.includes(t);
                    return (
                      <motion.button key={t} type="button" disabled={locked} aria-pressed={on} whileTap={{ scale: 0.92 }}
                        onClick={() => setTags((s) => (on ? s.filter((x) => x !== t) : [...s, t]))}
                        className={`flex h-10 items-center gap-1 rounded-full border px-3.5 text-sm font-bold ${on ? "border-green-600 bg-green-50 text-green-800" : "border-neutral-200"}`}>
                        {on && <Check className="h-4 w-4" />}{t}
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {error && !sheet && <p role="alert" className="mb-2 text-center text-sm text-red-600">{error}</p>}
        <button type="button" onClick={submit} disabled={!rating || locked}
          className={`${primary} ${status === "sent" ? "flex items-center justify-center gap-2 bg-green-50 text-green-700" : "bg-green-600 text-white disabled:opacity-40"}`}>
          {status === "sent" ? <><Check className="h-5 w-5" />Penilaian terkirim</> : status === "busy" ? "Mengirim..." : "Kirim penilaian"}
        </button>

        <AnimatePresence>
          {sheet && (
            <motion.div key="sheet" className="absolute inset-0 flex flex-col justify-end bg-black/25" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div className="rounded-t-3xl bg-white p-5" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }}>
                <button type="button" disabled={sending} onClick={() => { setSheet(false); onSkipTip?.(); }} className="ml-auto block text-sm font-bold text-neutral-500">Lewati</button>
                <p className="font-bold">Kasih tip ke {courierName}?</p>
                <p className="text-sm text-neutral-500">100% tip masuk ke pengantar</p>
                <div className="my-4 grid grid-cols-3 gap-2">
                  {TIPS.map((n) => (
                    <button key={n} type="button" aria-pressed={tip === n} disabled={sending} onClick={() => setTip(n)}
                      className={`h-16 rounded-2xl border-2 font-bold ${tip === n ? "border-green-600 bg-green-50 text-green-800" : "border-neutral-200"}`}>
                      {rp(n)}{n === 5000 && <span className="block text-[11px] font-semibold text-neutral-500">paling sering</span>}
                    </button>
                  ))}
                </div>
                {error && <p role="alert" className="mb-2 text-center text-sm text-red-600">{error}</p>}
                <button type="button" onClick={sendTip} disabled={!tip || sending} className={`${primary} bg-green-600 text-white disabled:bg-neutral-200`}>
                  {tip ? `Kirim tip · ${rp(tip)}` : "Pilih nominal tip"}
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.p role="status" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}
              className="absolute inset-x-6 top-16 rounded-full bg-neutral-900 px-4 py-3 text-center text-sm font-bold text-white">{toast}</motion.p>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export function EmojiRating({ rating }: { rating: number }) {
  return (
    <MotionConfig reducedMotion="user">
      <style>{CSS}</style>
      <div className="relative mx-auto mb-2 h-40 w-40">
        <div key={rating} className={`h-full ${rating === 1 ? "bp-shake" : ""}`}><Face rating={rating} love={false} /></div>
        {rating === 1 && <Particles kind="smoke" />}
        {rating === 5 && <Particles kind="confetti" />}
      </div>
    </MotionConfig>
  );
}
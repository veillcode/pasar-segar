// Tombol geser untuk bayar. Harus digeser sampai ujung, jadi tidak terbayar karena salah ketuk.
import { useEffect, useRef, useState } from "react";
import { Check, ChevronsRight } from "lucide-react";

interface Props {
  label: string;
  detail: string;
  /** true = sedang diproses / sudah dibayar: knob diam di ujung */
  disabled?: boolean;
  onConfirm: () => void;
}

const KNOB = 52;
const PAD = 4;

export function SwipeToPay({ label, detail, disabled = false, onConfirm }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const pos = useRef(0);
  const [x, setX] = useState(0);
  const [max, setMax] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // geseran belum sampai ujung: getarkan tombol dan beri tahu caranya
  const warn = () => {
    setHint(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHint(false), 1800);
    navigator.vibrate?.([60, 40, 60]); // HP yang mendukung saja (iPhone tidak)
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.current?.animate(
        { transform: [0, -8, 8, -6, 6, -3, 0].map((v) => `translateX(${v}px)`) },
        { duration: 400 },
      );
    }
  };

  const measure = () => {
    const m = Math.max(0, (track.current?.clientWidth ?? 0) - KNOB - PAD * 2);
    setMax(m);
    return m;
  };
  const move = (v: number) => {
    pos.current = v;
    setX(v);
  };
  const end = (confirm: boolean) => {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    const m = measure();
    const passed = confirm && m > 0 && pos.current >= m * 0.85;
    move(0); // kalau pembayaran jalan, disabled menahan knob di ujung
    if (passed) {
      setHint(false);
      navigator.vibrate?.(30);
      onConfirm();
    } else if (confirm) {
      warn();
    }
  };

  const shift = disabled ? `calc(100cqw - ${KNOB + PAD * 2}px)` : `${x}px`;
  const ease = dragging ? "" : "transition-all duration-300 motion-reduce:transition-none";

  return (
    <div ref={track} style={{ containerType: "inline-size", height: KNOB + PAD * 2 }} className="relative mx-auto w-full max-w-[280px] overflow-hidden rounded-full bg-primary-soft select-none">
      <div className={`absolute inset-y-0 left-0 rounded-full bg-primary ${ease}`} style={{ width: `calc(${shift} + ${KNOB + PAD * 2}px)` }} />
      <div
        aria-hidden
        className={`absolute inset-0 flex flex-col items-center justify-center leading-tight pointer-events-none ${disabled ? "text-primary-foreground" : "text-primary"}`}
        style={{ opacity: disabled || !max ? 1 : Math.max(0, 1 - (x / max) * 1.6) }}
      >
        <span className="text-[15px] font-bold">{hint && !disabled ? "Geser sampai ujung ya" : label}</span>
        {!(hint && !disabled) && <span className="text-xs">{detail}</span>}
      </div>
      <button
        type="button"
        disabled={disabled}
        aria-label={`${label}. ${detail}`}
        className={`absolute flex items-center justify-center rounded-full bg-white text-primary shadow-md cursor-grab active:cursor-grabbing touch-none ${ease}`}
        style={{ width: KNOB, height: KNOB, top: PAD, left: PAD, transform: `translateX(${shift})` }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          measure();
          start.current = e.clientX;
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (start.current === null) return;
          move(Math.min(measure(), Math.max(0, e.clientX - start.current)));
        }}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
        // detail 0 = diaktifkan lewat keyboard / pembaca layar
        onClick={(e) => { if (e.detail === 0) onConfirm(); }}
      >
        {disabled ? <Check className="h-6 w-6" /> : <ChevronsRight className="h-6 w-6" />}
      </button>
      <span role="status" className="sr-only">{hint && !disabled ? "Geser sampai ujung ya" : ""}</span>
    </div>
  );
}
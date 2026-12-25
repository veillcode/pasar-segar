// Bottom sheet alur pembayaran: loading -> sukses / gagal.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { rupiah } from "@/lib/format";
import "./PaymentSheet.css";

export type PayPhase = "loading" | "success" | "failed";
export type DemoOutcome = "success" | "failed";

interface Props {
  phase: PayPhase;
  total: number;
  onClose: () => void;
  onRetry: () => void;
  onViewOrder: () => void;
}

const TITLES: Record<PayPhase, string> = {
  loading: "Memproses pembayaran",
  success: "Pembayaran Berhasil!",
  failed: "Pembayaran Gagal",
};

export function PaymentSheet({ phase, total, onClose, onRetry, onViewOrder }: Props) {
  const [closing, setClosing] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const dismissable = phase !== "loading";

  // kunci scroll halaman selama sheet terbuka
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = before; };
  }, []);

  // fokus tetap di dalam sheet saat isinya berganti
  useEffect(() => { sheet.current?.focus(); }, [phase]);

  return createPortal(
    <div className={`pay-root ${closing ? "is-closing" : ""}`}>
      <div className="pay-scrim" />
      <div
        ref={sheet}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={TITLES[phase]}
        className="pay-sheet"
        onKeyDown={(e) => { if (e.key === "Escape" && dismissable) setClosing(true); }}
        onAnimationEnd={(e) => { if (closing && e.target === e.currentTarget) onClose(); }}
      >
        <div className="pay-handle" />
        <div key={phase} className="pay-body" aria-live="polite">
          {phase === "loading" && (
            <>
              <PaperPlane />
              <p className="pay-caption">Memproses pembayaran...</p>
              <button disabled className="pay-btn pay-primary pay-single">
                Memproses... <Spinner />
              </button>
            </>
          )}

          {phase === "success" && (
            <>
              <CheckBadge />
              <h2 className="pay-title">Pembayaran Berhasil! <Confetti /></h2>
              <p className="pay-sub">Pesanan senilai {rupiah(total)} telah diterima dan sedang diproses.</p>
              <div className="pay-actions">
                <button className="pay-btn pay-secondary" onClick={() => setClosing(true)}>Tutup</button>
                <button className="pay-btn pay-primary" onClick={onViewOrder}>Lihat Pesanan</button>
              </div>
            </>
          )}

          {phase === "failed" && (
            <>
              <Warning />
              <h2 className="pay-title">Pembayaran Gagal</h2>
              <p className="pay-sub">Pastikan koneksi internet kamu stabil lalu coba lagi.</p>
              <div className="pay-actions">
                <button className="pay-btn pay-secondary" onClick={() => setClosing(true)}>Tutup</button>
                <button className="pay-btn pay-primary" onClick={onRetry}>Coba Lagi</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PaperPlane() {
  return (
    <svg className="pay-art" viewBox="0 0 140 100" aria-hidden>
      <g stroke="#62A8FF" strokeWidth="4" strokeLinecap="round">
        <path className="pay-speed" d="M46 58 30 72" />
        <path className="pay-speed pay-speed-2" d="M58 70 38 87" />
        <path className="pay-speed pay-speed-3" d="M74 76 62 87" />
      </g>
      <g className="pay-plane">
        <path fill="#62A8FF" d="M120 10 36 42l30 11 12 27z" />
        <path fill="#3F87E0" d="M120 10 66 53l12 27 6-20z" />
      </g>
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="pay-spinner" viewBox="0 0 24 24" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M12 3v4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
          opacity={(i + 1) / 8} transform={`rotate(${i * 45} 12 12)`} />
      ))}
    </svg>
  );
}

function CheckBadge() {
  return (
    <svg className="pay-art" viewBox="0 0 140 100" aria-hidden>
      <circle className="pay-ring" cx="70" cy="50" r="36" fill="none" stroke="#19BD7A" strokeWidth="3" />
      <g className="pay-badge">
        <circle cx="70" cy="50" r="36" fill="#19BD7A" />
        <path className="pay-check" pathLength={1} d="M53 51l12 12 23-24" fill="none" stroke="#FFFFFF"
          strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function Confetti() {
  return (
    <svg className="pay-confetti" viewBox="0 0 24 24" aria-hidden>
      <path fill="#FFD271" d="M3 21 8 8l8 8z" />
      <path fill="#D98A16" d="m5.5 14.5 4 4-2.3.9-2.6-2.6z" />
      <g strokeWidth="2" strokeLinecap="round" fill="none">
        <path stroke="#62A8FF" d="M12 8c0-3 2-3 2-5" />
        <path stroke="#19BD7A" d="M16 12c3 0 3-2 5-2" />
      </g>
      <circle cx="18" cy="5" r="1.6" fill="#D32F2F" />
      <circle cx="21" cy="16" r="1.3" fill="#62A8FF" />
    </svg>
  );
}

function Warning() {
  return (
    <svg className="pay-art" viewBox="0 0 140 100" aria-hidden>
      <g className="pay-warning">
        <path fill="#FFD271" stroke="#FFD271" strokeWidth="12" strokeLinejoin="round" d="M70 16 106 82H34z" />
        <g className="pay-mark" fill="#D98A16">
          <rect x="66" y="37" width="8" height="26" rx="4" />
          <circle cx="70" cy="73" r="4.5" />
        </g>
      </g>
    </svg>
  );
}

/** Kontrol demo di luar frame, hanya muncul saat `npm run dev`. */
export function DemoToggle({ value, onChange }: { value: DemoOutcome; onChange: (v: DemoOutcome) => void }) {
  return createPortal(
    <div className="pay-demo" role="group" aria-label="Hasil demo pembayaran">
      {(["success", "failed"] as const).map((v) => (
        <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>
          {v === "success" ? "Sukses" : "Gagal"}
        </button>
      ))}
    </div>,
    document.body,
  );
}
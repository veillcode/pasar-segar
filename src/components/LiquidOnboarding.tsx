import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Leaf, ShoppingBag, Truck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import heroMarket from "@/assets/hero-market.jpg";
import cabaiMerah from "@/assets/cabai-merah-keriting.jpg";
import bawangMerah from "@/assets/bawang-merah.jpg";
import tomat from "@/assets/tomat.jpg";
import bayam from "@/assets/bayam.jpg";
import wortel from "@/assets/wortel.jpg";
import kangkung from "@/assets/kangkung.jpg";

const STORAGE_KEY = "pasar-segar-onboarding-dismissed";

interface Slide {
  id: string;
  bg: string;
  haloColor: string;
  accentDot: string;
  text: string;
  muted: string;
  badge: string;
  badgeBg: string;
  title: string;
  subtitle: string;
  icon: typeof Leaf;
  images: string[];
  dotActive: string;
  dotIdle: string;
  btnBg: string;
  btnText: string;
  skipClass: string;
  step: string;
}

const SLIDES: Slide[] = [
  {
    id: "fresh",
    bg: "#fafaf7",
    haloColor: "rgba(46, 125, 50, 0.14)",
    accentDot: "rgba(249, 168, 37, 0.25)",
    text: "#1e241f",
    muted: "#5b645c",
    badge: "Fresh Every Day",
    badgeBg: "bg-primary-soft text-primary",
    title: "Sayur Segar\nLangsung dari Pasar",
    subtitle: "Dipilih setiap pagi dari pedagang terpercaya agar sampai di dapur dalam kondisi terbaik.",
    icon: Leaf,
    images: [heroMarket],
    dotActive: "bg-primary w-7",
    dotIdle: "bg-primary/20 w-2",
    btnBg: "bg-primary",
    btnText: "text-white",
    skipClass: "bg-white/90 border border-border/80 text-foreground/80",
    step: "01",
  },
  {
    id: "quality",
    bg: "#256629",
    haloColor: "rgba(255, 255, 255, 0.12)",
    accentDot: "rgba(249, 168, 37, 0.35)",
    text: "#ffffff",
    muted: "rgba(255,255,255,0.82)",
    badge: "Harga Pasar Jujur",
    badgeBg: "bg-white/18 text-white",
    title: "Cabai & Bumbu\nPilihan Terbaik",
    subtitle: "Lengkap mulai dari cabai, bawang, rempah, hingga sayuran hijau dengan harga hemat setiap hari.",
    icon: ShoppingBag,
    images: [cabaiMerah, bawangMerah, tomat],
    dotActive: "bg-accent w-7",
    dotIdle: "bg-white/30 w-2",
    btnBg: "bg-accent",
    btnText: "text-foreground",
    skipClass: "bg-white/15 border border-white/25 text-white",
    step: "02",
  },
  {
    id: "delivery",
    bg: "#f3ead8",
    haloColor: "rgba(186, 148, 86, 0.16)",
    accentDot: "rgba(46, 125, 50, 0.14)",
    text: "#2b241c",
    muted: "#6b5e4f",
    badge: "Pengiriman Cepat",
    badgeBg: "bg-primary/12 text-primary",
    title: "Pesan Mudah,\nDiantar ke Rumah",
    subtitle: "Checkout praktis dalam hitungan detik. Pembayaran fleksibel via QRIS, transfer, atau COD.",
    icon: Truck,
    images: [bayam, wortel, kangkung],
    dotActive: "bg-primary w-7",
    dotIdle: "bg-primary/20 w-2",
    btnBg: "bg-primary",
    btnText: "text-white",
    skipClass: "bg-white/75 border border-primary/15 text-primary",
    step: "03",
  },
];

// Kurva bezier cair ringan (hanya 2 kurva cubic, sangat cepat di 60fps)
function buildLiquidClipPath(
  width: number,
  height: number,
  tarik: number,
  y: number,
  isi: number,
): string {
  const sisi = isi * (width + 24);
  const tinggi = (44 + tarik) * (1 - isi);
  const r = 68 + tarik * 1.1 + isi * 500;
  const edgeX = width - sisi;
  const peakX = edgeX - tinggi;
  const topY = Math.max(-16, y - r);
  const botY = Math.min(height + 16, y + r);
  const cp = r * 0.52;

  return [
    `M ${width + 4} -16`,
    `L ${edgeX.toFixed(1)} -16`,
    `L ${edgeX.toFixed(1)} ${topY.toFixed(1)}`,
    `C ${edgeX.toFixed(1)} ${(y - cp).toFixed(1)}, ${peakX.toFixed(1)} ${(y - cp * 0.72).toFixed(1)}, ${peakX.toFixed(1)} ${y.toFixed(1)}`,
    `C ${peakX.toFixed(1)} ${(y + cp * 0.72).toFixed(1)}, ${edgeX.toFixed(1)} ${(y + cp).toFixed(1)}, ${edgeX.toFixed(1)} ${botY.toFixed(1)}`,
    `L ${edgeX.toFixed(1)} ${height + 16}`,
    `L ${width + 4} ${height + 16}`,
    `Z`,
  ].join(" ");
}

function SlideContent({ slide }: { slide: Slide }) {
  const Icon = slide.icon;
  const isSingle = slide.images.length === 1;

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden px-7 pt-12 pb-28 select-none"
      style={{ backgroundColor: slide.bg, color: slide.text }}
    >
      {/* Dekorasi organik latar belakang */}
      <div
        className="blob-halo pointer-events-none absolute -top-24 -right-20 h-72 w-72"
        style={{
          backgroundColor: slide.haloColor,
          borderRadius: "58% 42% 65% 35% / 44% 58% 42% 56%",
        }}
      />
      <div
        className="blob-float-slow pointer-events-none absolute bottom-16 -left-16 h-44 w-44"
        style={{
          backgroundColor: slide.accentDot,
          borderRadius: "42% 58% 48% 52% / 56% 44% 56% 44%",
        }}
      />

      {/* Nomor step */}
      <div
        className="pointer-events-none absolute left-7 top-6 z-10 text-xs font-bold tracking-[0.22em] opacity-45"
        style={{ color: slide.text }}
      >
        {slide.step} / 03
      </div>

      {/* Konten */}
      <div className="relative z-10 flex flex-1 flex-col justify-between">
        {/* Area gambar dalam bingkai lingkaran tidak sempurna (organic blob) */}
        <div className="relative mt-6 flex flex-1 items-center justify-center">
          {isSingle ? (
            <div className="relative flex items-center justify-center">
              <div
                className="blob-halo pointer-events-none absolute h-[286px] w-[286px]"
                style={{
                  backgroundColor: slide.haloColor,
                  borderRadius: "48% 52% 40% 60% / 55% 42% 58% 45%",
                }}
              />
              <div
                className="blob-float-slow pointer-events-none absolute h-[268px] w-[268px] border border-primary/15"
                style={{
                  borderRadius: "64% 36% 52% 48% / 44% 62% 38% 56%",
                }}
              />
              <div
                className="blob-float relative h-[256px] w-[256px] overflow-hidden border-[5px] border-white shadow-[0_24px_60px_rgba(30,60,32,0.2)]"
                style={{ borderRadius: "62% 38% 46% 54% / 58% 42% 58% 42%" }}
              >
                <img
                  src={slide.images[0]}
                  alt={slide.title}
                  className="h-full w-full scale-105 object-cover"
                  draggable={false}
                />
              </div>
            </div>
          ) : (
            <div className="relative h-[280px] w-full max-w-[320px]">
              <div
                className="blob-halo pointer-events-none absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2"
                style={{
                  backgroundColor: slide.haloColor,
                  borderRadius: "54% 46% 62% 38% / 42% 58% 42% 58%",
                }}
              />
              <div
                className="blob-float-slow absolute left-1 bottom-2 h-[126px] w-[126px] overflow-hidden border-4 border-white/95 shadow-[0_16px_36px_rgba(0,0,0,0.22)]"
                style={{ borderRadius: "46% 54% 62% 38% / 54% 38% 62% 46%", animationDelay: "-1.5s" }}
              >
                <img src={slide.images[1]} alt="" className="h-full w-full scale-105 object-cover" draggable={false} />
              </div>
              <div
                className="blob-float-slow absolute right-1 top-10 h-[116px] w-[116px] overflow-hidden border-4 border-white/95 shadow-[0_16px_36px_rgba(0,0,0,0.22)]"
                style={{ borderRadius: "58% 42% 48% 52% / 46% 56% 44% 54%", animationDelay: "-3.2s" }}
              >
                <img src={slide.images[2]} alt="" className="h-full w-full scale-105 object-cover" draggable={false} />
              </div>
              <div
                className="blob-float absolute left-1/2 top-0 h-[196px] w-[196px] -translate-x-1/2 overflow-hidden border-[5px] border-white shadow-[0_24px_56px_rgba(0,0,0,0.28)]"
                style={{ borderRadius: "62% 38% 46% 54% / 58% 42% 58% 42%" }}
              >
                <img src={slide.images[0]} alt="" className="h-full w-full scale-105 object-cover" draggable={false} />
              </div>
            </div>
          )}
        </div>

        {/* Teks */}
        <div className="mt-4 pr-10">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-wide ${slide.badgeBg}`}>
            <Icon className="h-3.5 w-3.5" />
            {slide.badge}
          </span>
          <h1 className="mt-4 whitespace-pre-line text-[31px] font-extrabold leading-[1.12] tracking-tight">
            {slide.title}
          </h1>
          <p className="mt-3 text-[13.5px] leading-relaxed" style={{ color: slide.muted }}>
            {slide.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LiquidOnboarding({ onFinish }: { onFinish?: () => void }) {
  const { user, loading } = useAuth();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const visible = !loading && !user && !dismissed;
  const [index, setIndex] = useState(0);
  const [closing, setClosing] = useState(false);

  // Refs DOM untuk update 60fps tanpa re-render React saat geser
  const containerRef = useRef<HTMLDivElement>(null);
  const clipPathRef = useRef<SVGPathElement>(null);
  const strokePathRef = useRef<SVGPathElement>(null);
  const currentWrapRef = useRef<HTMLDivElement>(null);
  const nextContentRef = useRef<HTMLDivElement>(null);
  const handleBtnRef = useRef<HTMLButtonElement>(null);

  const sizeRef = useRef({ w: 430, h: 780 });
  const stateRef = useRef({ tarik: 0, isi: 0, waveY: 0.58 });
  const dragRef = useRef<{ active: boolean; startX: number; lastX: number; lastT: number; vx: number }>({
    active: false,
    startX: 0,
    lastX: 0,
    lastT: 0,
    vx: 0,
  });
  const animatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const framePendingRef = useRef(false);

  const applyFrame = useCallback(() => {
    framePendingRef.current = false;
    const { w, h } = sizeRef.current;
    const { tarik, isi, waveY } = stateRef.current;
    const cy = h * waveY;
    const path = buildLiquidClipPath(w, h, tarik, cy, isi);
    const progress = Math.max(isi, tarik / Math.max(1, w));

    if (clipPathRef.current) clipPathRef.current.setAttribute("d", path);
    if (strokePathRef.current) {
      strokePathRef.current.setAttribute("d", path);
      strokePathRef.current.style.opacity = progress > 0.02 ? "1" : "0";
    }
    if (currentWrapRef.current) {
      currentWrapRef.current.style.transform =
        progress > 0 ? `translate3d(${(-progress * 38).toFixed(1)}px, 0, 0) scale(${(1 - progress * 0.05).toFixed(3)})` : "none";
      currentWrapRef.current.style.opacity = String((1 - progress * 0.22).toFixed(3));
    }
    if (nextContentRef.current) {
      const revOpacity = Math.max(0, Math.min(1, (progress - 0.1) / 0.25));
      nextContentRef.current.style.opacity = revOpacity.toFixed(3);
      nextContentRef.current.style.transform =
        revOpacity > 0 ? `translate3d(${((1 - progress) * 28).toFixed(1)}px, 0, 0) scale(${(0.95 + progress * 0.05).toFixed(3)})` : "none";
    }
    if (handleBtnRef.current) {
      const tinggi = (44 + tarik) * (1 - isi);
      const btnSize = 28;
      const left = Math.max(12, Math.min(w - btnSize - 6, w - tinggi * 0.62 - btnSize * 0.5));
      const opacity = Math.max(0, 1 - isi * 3 - (tarik / Math.max(1, w)) * 1.4);
      handleBtnRef.current.style.transform = `translate3d(${left.toFixed(1)}px, ${(cy - btnSize * 0.5).toFixed(1)}px, 0)`;
      handleBtnRef.current.style.opacity = opacity.toFixed(3);
    }
  }, []);

  const scheduleFrame = useCallback(() => {
    if (framePendingRef.current) return;
    framePendingRef.current = true;
    requestAnimationFrame(applyFrame);
  }, [applyFrame]);

  useEffect(() => {
    const el = containerRef.current;
    const updateSize = () => {
      if (!containerRef.current) return;
      sizeRef.current = {
        w: containerRef.current.clientWidth || 430,
        h: containerRef.current.clientHeight || 780,
      };
      applyFrame();
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateSize) : null;
    if (el && ro) ro.observe(el);
    return () => {
      window.removeEventListener("resize", updateSize);
      ro?.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible, index, applyFrame]);

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setClosing(true);
    window.setTimeout(() => {
      setDismissed(true);
      onFinish?.();
    }, 260);
  }, [onFinish]);

  const goNext = useCallback(() => {
    if (animatingRef.current) return;
    if (index >= SLIDES.length - 1) {
      finish();
      return;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      stateRef.current = { tarik: 0, isi: 0, waveY: 0.58 };
      setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      return;
    }

    animatingRef.current = true;
    const startIsi = stateRef.current.isi;
    const start = performance.now();
    const duration = 420;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      stateRef.current.isi = startIsi + (1 - startIsi) * eased;
      applyFrame();
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        animatingRef.current = false;
        stateRef.current = { tarik: 0, isi: 0, waveY: 0.58 };
        setIndex((i) => Math.min(SLIDES.length - 1, i + 1));
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyFrame, finish, index]);

  const snapBack = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    animatingRef.current = true;
    const startTarik = stateRef.current.tarik;
    const startY = stateRef.current.waveY;
    const start = performance.now();
    const duration = 240;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      stateRef.current.tarik = startTarik * (1 - eased);
      stateRef.current.waveY = startY + (0.58 - startY) * eased;
      applyFrame();
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        animatingRef.current = false;
        stateRef.current.tarik = 0;
        stateRef.current.waveY = 0.58;
        applyFrame();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyFrame]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (animatingRef.current || index >= SLIDES.length - 1) return;
    const now = performance.now();
    dragRef.current = { active: true, startX: e.clientX, lastX: e.clientX, lastT: now, vx: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || animatingRef.current) return;
    const now = performance.now();
    const dt = Math.max(1, now - dragRef.current.lastT);
    dragRef.current.vx = (dragRef.current.lastX - e.clientX) / dt; // positif = geser ke kiri
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastT = now;

    const dx = Math.max(0, dragRef.current.startX - e.clientX);
    stateRef.current.tarik = Math.min(sizeRef.current.w * 0.92, dx * 1.15);

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const ry = (e.clientY - rect.top) / rect.height;
      stateRef.current.waveY = Math.max(0.28, Math.min(0.8, ry));
    }
    scheduleFrame();
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const { tarik } = stateRef.current;
    const { vx } = dragRef.current;
    // Mudah digeser: cukup tarik 18% lebar ATAU flick cepat ke kiri
    if (tarik > sizeRef.current.w * 0.18 || vx > 0.35) {
      goNext();
    } else {
      snapBack();
    }
  };

  if (!visible) return null;

  const current = SLIDES[index];
  const next = SLIDES[index + 1];
  const isLast = index === SLIDES.length - 1;
  const clipPathId = "liquid-onboarding-wave";
  const iconIsDark = next?.id === "delivery";

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#f2f2ee] transition-opacity duration-250 ease-out ${closing ? "opacity-0 pointer-events-none" : "opacity-100"}`}
    >
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="phone-shell !mt-0 !mb-0 !border-0 h-dvh !min-h-dvh sm:!h-[calc(100dvh-48px)] sm:!min-h-[calc(100dvh-48px)] overflow-hidden touch-none relative cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: current.bg }}
      >
        {/* Slide aktif */}
        <div ref={currentWrapRef} className="h-full w-full will-change-transform">
          <SlideContent slide={current} />
        </div>

        {/* Tombol Lewati */}
        {!isLast && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              finish();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className={`absolute right-5 top-5 z-40 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide transition-opacity active:opacity-65 ${current.skipClass}`}
          >
            Lewati
          </button>
        )}

        {/* Tonjolan cair di tepi kanan */}
        {next && (
          <>
            <svg className="pointer-events-none absolute inset-0 h-0 w-0" aria-hidden="true">
              <defs>
                <clipPath id={clipPathId} clipPathUnits="userSpaceOnUse">
                  <path ref={clipPathRef} d="" />
                </clipPath>
              </defs>
            </svg>

            <div
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                backgroundColor: next.bg,
                clipPath: `url(#${clipPathId})`,
                WebkitClipPath: `url(#${clipPathId})`,
              }}
            >
              <div ref={nextContentRef} className="h-full w-full will-change-transform" style={{ opacity: 0 }}>
                <SlideContent slide={next} />
              </div>
            </div>

            {/* Kilau tipis di tepi gelombang saat digeser */}
            <svg
              className="pointer-events-none absolute inset-0 z-25 h-full w-full"
              aria-hidden="true"
            >
              <path
                ref={strokePathRef}
                d=""
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="2"
                style={{ opacity: 0 }}
              />
            </svg>

            {/* Tombol lingkaran outline bersih dengan ikon < */}
            <button
              ref={handleBtnRef}
              type="button"
              aria-label="Lanjut ke halaman berikutnya"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute left-0 top-0 z-30 flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] bg-transparent will-change-transform ${
                iconIsDark ? "border-primary text-primary" : "border-white text-white"
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
            </button>
          </>
        )}

        {/* Navigasi bawah */}
        <div className="pointer-events-none absolute bottom-7 left-7 right-7 z-40 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              {SLIDES.map((s, i) => (
                <span
                  key={s.id}
                  className={`h-2 rounded-full transition-all duration-300 ease-out ${
                    i === index ? current.dotActive : current.dotIdle
                  }`}
                />
              ))}
            </div>
            {!isLast && (
              <p className="text-[11px]" style={{ color: current.muted }}>
                Geser dari kanan untuk lanjut
              </p>
            )}
          </div>

          {isLast && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                finish();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-bold shadow-[0_12px_28px_rgba(0,0,0,0.22)] transition-transform active:scale-95 ${current.btnBg} ${current.btnText}`}
            >
              Mulai Belanja
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

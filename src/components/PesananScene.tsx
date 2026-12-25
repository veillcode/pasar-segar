import { AnimatePresence, motion } from "framer-motion";

const INK = "#2b211c", SKIN = "#f3c096", G = "#23834f", DG = "#155c37", AMBER = "#f6b93b";

const CSS = `
.sc-bob{animation:sc-bob .5s ease-in-out infinite}
.sc-breathe{animation:sc-bob 2.4s ease-in-out infinite}
.sc-spin{animation:sc-spin .55s linear infinite;transform-box:fill-box;transform-origin:center}
.sc-far{animation:sc-scroll 14s linear infinite}
.sc-near{animation:sc-scroll 5s linear infinite}
.sc-road{animation:sc-scroll .9s linear infinite}
.sc-drop{animation:sc-drop 3s ease-in infinite both}
@keyframes sc-bob{50%{transform:translateY(-2.5px)}}
@keyframes sc-spin{to{transform:rotate(360deg)}}
@keyframes sc-scroll{to{transform:translateX(-320px)}}
@keyframes sc-drop{0%{opacity:0;transform:translateY(-55px)}15%{opacity:1}45%,70%{opacity:1;transform:none}71%,100%{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){.sc *{animation:none!important}}`;

const Face = ({ x, y }: { x: number; y: number }) => (
  <g>
    <circle cx={x} cy={y} r="18" fill={SKIN} />
    <path d={`M${x - 8} ${y}q3-4 6 0M${x + 3} ${y}q3-4 6 0M${x - 6} ${y + 8}q7 6 13 0`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx={x - 11} cy={y + 6} r="3.5" fill="#ee8f7c" opacity=".5" /><circle cx={x + 12} cy={y + 6} r="3.5" fill="#ee8f7c" opacity=".5" />
    <path d={`M${x - 20} ${y - 4}Q${x - 18} ${y - 27} ${x} ${y - 26}Q${x + 20} ${y - 26} ${x + 21} ${y - 4}Q${x} ${y - 13} ${x - 20} ${y - 4}Z`} fill={G} />
    <path d={`M${x + 2} ${y - 11}q18-3 28 4`} fill="none" stroke={DG} strokeWidth="5" strokeLinecap="round" />
  </g>
);

const Box = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect width="48" height="40" rx="7" fill={DG} /><rect width="48" height="10" rx="5" fill={G} />
    <circle cx="24" cy="25" r="11" fill="#fff6e3" /><path d="M18 29Q17 17 31 19Q30 31 18 29ZM18 29l8-7" fill="#58b447" stroke={DG} strokeWidth="1" />
  </g>
);

const Scooter = ({ moving, rider }: { moving?: boolean; rider?: boolean }) => (
  <g>
    <ellipse cx="128" cy="215" rx="78" ry="5" fill="#000" opacity=".18" />
    <g className={moving ? "sc-bob" : ""}>
      <Box x={62} y={130} />
      {rider && (
        <g>
          <path d="M122 166L150 170L156 196" fill="none" stroke="#34465a" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M120 164L134 130" stroke={G} strokeWidth="27" strokeLinecap="round" />
          <Face x={142} y={106} />
          <path d="M134 134L148 152L170 140" fill="none" stroke={DG} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <path d="M70 188Q70 166 98 166H142Q150 190 162 190L174 146Q178 134 188 140L200 190H184Q178 176 166 190L156 202H104Q96 176 70 188Z" fill={G} />
      <path d="M76 178Q90 168 112 172M181 146L190 180" fill="none" stroke="#63c58c" strokeWidth="4" strokeLinecap="round" />
      <path d="M94 165H140" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M178 140L170 128H162" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx="187" cy="142" r="5" fill="#fff2b0" />
    </g>
    {[88, 186].map((x) => (
      <g key={x}>
        <circle cx={x} cy="197" r="18" fill={INK} /><circle cx={x} cy="197" r="9" fill="#dfe5e8" />
        <path className={moving ? "sc-spin" : ""} d={`M${x - 8} 197h16M${x} 189v16`} stroke="#8b969d" strokeWidth="2.5" />
      </g>
    ))}
  </g>
);

function Outdoor({ home }: { home: boolean }) {
  return (
    <g>
      <rect width="320" height="240" fill="url(#sky)" />
      <circle cx="272" cy="38" r="17" fill="#ffd45e" /><circle cx="272" cy="38" r="26" fill="#ffd45e" opacity=".22" />
      <g className={home ? "" : "sc-far"}>
        {[0, 320].map((o) => (
          <g key={o} transform={`translate(${o})`}>
            <path d="M38 52h46a11 11 0 0 0-13-11 15 15 0 0 0-27 3 8 8 0 0 0-6 8ZM196 76h36a9 9 0 0 0-10-8 11 11 0 0 0-21 2 6 6 0 0 0-5 6Z" fill="#fff" />
            <path d="M10 180V112h34v68M52 180V92h28v88M232 180V104h36v76M276 180V126h30v54" fill="#c3dfe4" />
          </g>
        ))}
      </g>
      <g className={home ? "" : "sc-near"}>
        {[0, 320].map((o) => (
          <g key={o} transform={`translate(${o})`}>
            {[30, 118, 292].map((x) => (
              <g key={x}><path d={`M${x} 180v-30`} stroke="#8d623f" strokeWidth="5" /><circle cx={x} cy="142" r="19" fill="#5aad4c" /><circle cx={x - 6} cy="136" r="9" fill="#79c463" /></g>
            ))}
          </g>
        ))}
      </g>
      {home && (
        <g>
          <path d="M186 108L250 62L314 108Z" fill="#d4604a" /><rect x="198" y="106" width="104" height="76" fill="#fdf0da" />
          <rect x="258" y="130" width="28" height="52" rx="4" fill="#9b6b43" /><circle cx="264" cy="157" r="2.5" fill={AMBER} />
          <rect x="212" y="124" width="30" height="26" rx="4" fill="#9fd4e8" stroke="#fff" strokeWidth="4" />
        </g>
      )}
      <rect y="178" width="320" height="10" fill="#d8d3c8" /><rect y="188" width="320" height="52" fill="#4b5359" />
      <path className={home ? "" : "sc-road"} d={Array.from({ length: 16 }, (_, i) => `M${i * 40} 226h20`).join("")} stroke="#fff" strokeWidth="3" opacity=".7" />
    </g>
  );
}

function Packing() {
  return (
    <g>
      <rect width="320" height="240" fill="#eaf6ef" />
      <rect x="24" y="42" width="62" height="70" rx="6" fill="#bfe3f0" stroke="#fff" strokeWidth="6" /><path d="M55 42v70" stroke="#fff" strokeWidth="4" />
      <path d="M20 38h26q-2 44-26 66ZM90 38H64q2 44 26 66Z" fill="#6fbf82" />
      <path d="M224 72h74M224 112h74" stroke="#b98352" strokeWidth="6" strokeLinecap="round" />
      {[["#e5533d", 236, 60], ["#f6b93b", 260, 60], ["#7cc055", 284, 60], ["#f28c28", 244, 100], ["#8e5bb5", 272, 100]].map(([c, x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="10" fill={c as string} />)}
      <rect x="112" y="20" width="96" height="24" rx="12" fill={DG} /><text x="160" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" letterSpacing="1">PASAR SEGAR</text>
      <g className="sc-breathe">
        <path d="M122 186Q124 126 160 126Q196 126 198 186Z" fill={AMBER} /><path d="M140 140h40l6 46h-52Z" fill={G} />
        <Face x={158} y={108} />
        <path d="M128 148Q112 170 138 172M192 148Q214 166 212 168" fill="none" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
      </g>
      <rect y="178" width="320" height="62" fill="#d9ab76" /><rect y="174" width="320" height="10" rx="5" fill="#b98352" />
      <path d="M22 196h80v34H22zM120 196h80v34h-80zM218 196h80v34h-80z" fill="none" stroke="#b98352" strokeWidth="3" />
      {["#e5533d", "#7cc055", "#f28c28"].map((c, i) => <circle key={c} className="sc-drop" style={{ animationDelay: `${i * 0.6}s` }} cx={226 + i * 9} cy="142" r="9" fill={c} />)}
      <Box x={206} y={136} s={1.05} />
    </g>
  );
}

const BUBBLE = ["", "Siap antar!", "Tin tin!", "Tok tok! Pesanan~", "Makasih, Pak!"];

export function PesananScene({ step }: { step: number }) {
  return (
    <div className="sc relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-primary-soft shadow-[0_12px_32px_-14px_rgba(21,92,55,.45)]">
      <style>{CSS}</style>
      <AnimatePresence initial={false}>
        <motion.svg key={Math.min(step, 3)} viewBox="0 0 320 240" className="absolute inset-0 h-full w-full" aria-hidden
          initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
          <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#bfe6f5" /><stop offset="1" stopColor="#f4fbf2" /></linearGradient></defs>
          {step <= 1 ? <Packing /> : step === 2 ? <><Outdoor home={false} /><Scooter moving rider /></> : (
            <>
              <Outdoor home />
              <motion.g initial={{ x: -200 }} animate={{ x: -30 }} transition={{ duration: 1.3, ease: "easeOut" }}><Scooter /></motion.g>
              <motion.g initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3, duration: 0.8 }}>
                <path d="M214 180v30M232 180v30" stroke="#34465a" strokeWidth="12" strokeLinecap="round" />
                <path d="M223 148v30" stroke={G} strokeWidth="30" strokeLinecap="round" />
                <Face x={223} y={116} /><Box x={201} y={146} s={0.92} />
                <path d="M208 146L200 170M238 146L246 170" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
              </motion.g>
            </>
          )}
        </motion.svg>
      </AnimatePresence>
      <AnimatePresence>
        {BUBBLE[step] && (
          <motion.p key={step} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ delay: 1, type: "spring", stiffness: 300, damping: 18 }}
            className="absolute right-4 top-16 origin-bottom-left rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-xs font-bold text-neutral-800 shadow-lg">{BUBBLE[step]}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

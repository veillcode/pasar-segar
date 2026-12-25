import "./StoreRatingMascot.css";

const SKIN = "#f2bd92", HAIR = "#4a2f22", GREEN = "#2e8b57", DARK = "#1f6a41", INK = "#35241c";

const MOUTHS = [
  "M72 72 Q80 76 88 72", // 0 idle
  "M70 77 Q80 66 90 77", // 1
  "M72 75 Q80 70 88 74", // 2
  "M72 73 Q80 75 88 73", // 3
  "M69 70 Q80 82 91 70", // 4
  "M68 69 Q80 71 92 69 Q89 83 80 83 Q71 83 68 69 Z", // 5
];

export function StoreRatingMascot({ rating }: { rating: number }) {
  return (
    <svg className="srm" data-rating={rating} viewBox="0 0 160 170" role="img"
      aria-label={rating ? `Pedagang sayur bereaksi pada ${rating} bintang` : "Pedagang sayur cilik"}>
      <ellipse className="srm-shadow" cx="80" cy="163" rx="38" ry="4" fill={DARK} opacity=".18" />
      <g id="celebration-fx">
        {[[24, 40], [138, 34], [18, 96], [144, 92]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path className="srm-spark" d={i % 2 ? "M0 7Q0-7 12-7Q12 7 0 7Z" : "M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z"} fill={i % 2 ? "#5cae4a" : "#f5b52e"} />
          </g>
        ))}
      </g>
      <g className="srm-jump">
        <path d="M68 132V158M92 132V158" stroke="#3f5468" strokeWidth="12" strokeLinecap="round" />
        <path d="M60 160H70M90 160H100" stroke={INK} strokeWidth="8" strokeLinecap="round" />
        <g id="body"><g className="srm-breathe">
          <path d="M54 100Q57 84 80 84Q103 84 106 100L108 138H52Z" fill="#f6d365" />
          <path d="M66 86L69 100M94 86L91 100" stroke={DARK} strokeWidth="4" />
          <path d="M66 99H94L101 140H59Z" fill={GREEN} />
          <path d="M94 99L101 140H90Z" fill={DARK} opacity=".45" />
          <circle cx="80" cy="108" r="4" fill="#dff0e3" />
        </g></g>
        <g id="head"><g className="srm-breathe">
          <rect x="74" y="76" width="12" height="12" rx="5" fill="#e3a77c" />
          <circle cx="50" cy="58" r="6" fill={SKIN} /><circle cx="110" cy="58" r="6" fill={SKIN} />
          <circle cx="80" cy="54" r="31" fill={SKIN} />
          <g id="hair"><path d="M49 56Q45 22 80 22Q115 22 111 56Q106 42 98 37Q82 48 56 43Q51 48 49 56Z" fill={HAIR} /></g>
          <g id="eyebrows" stroke={HAIR} strokeWidth="2.5" strokeLinecap="round">
            <path className="srm-brow-l" d="M63 50L73 49" /><path className="srm-brow-r" d="M87 49L97 50" />
          </g>
          <g id="eyes"><g className="srm-blink" fill={INK}>
            <g className="srm-look"><circle cx="68" cy="58" r="3.5" /><circle cx="92" cy="58" r="3.5" /></g>
          </g></g>
          <circle cx="61" cy="68" r="4.5" fill="#ee8f7c" opacity=".45" /><circle cx="99" cy="68" r="4.5" fill="#ee8f7c" opacity=".45" />
          <g id="mouth" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            {MOUTHS.map((d, i) => <path key={i} d={d} fill={i === 5 ? "#9c3f36" : "none"} opacity={i === rating ? 1 : 0} />)}
          </g>
          <g id="hat">
            <path d="M51 38Q54 12 80 12Q106 12 109 38Q80 28 51 38Z" fill={GREEN} />
            <path d="M51 38Q80 28 109 38" fill="none" stroke={DARK} strokeWidth="5" strokeLinecap="round" />
            <path d="M107 37L119 32L116 43ZM108 39L116 50L105 46Z" fill={DARK} />
          </g>
        </g></g>
        <g id="basket"><g className="srm-sway">
          <g id="veggies">
            <g className="srm-veg">
              <path d="M57 112L68 111L65 132Z" fill="#f28c28" />
              <path d="M62 112L56 101M63 112V99M64 112L70 102" stroke="#4f9d45" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <g className="srm-veg"><circle cx="81" cy="114" r="10" fill="#e5533d" /><path d="M75 106L81 108L86 104L84 110H78Z" fill="#3f8a3a" /></g>
            <g className="srm-veg"><path d="M90 122Q85 108 94 109Q96 99 103 107Q113 107 106 122Z" fill="#7cc055" /><path d="M98 121V109" stroke="#cfe8ab" strokeWidth="2" /></g>
          </g>
          <path d="M51 119H109L101 144Q80 149 59 144Z" fill="#c68a4b" />
          <path d="M55 130H105M58 138H102M68 121L70 143M80 121V145M92 121L90 143" stroke="#9c6732" strokeWidth="2" />
          <path d="M50 119H110" stroke="#9c6732" strokeWidth="6" strokeLinecap="round" />
        </g></g>
        {(["left", "right"] as const).map((side) => (
          <g id={`arm-${side}`} key={side}>
            <g transform={side === "right" ? "matrix(-1 0 0 1 160 0)" : undefined}>
              <path d="M59 96Q40 110 52 125" fill="none" stroke="#e9bd45" strokeWidth="10" strokeLinecap="round" />
              <circle cx="53" cy="125" r="6" fill={SKIN} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

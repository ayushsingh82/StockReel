// Four small SVG "eyes" characters: a dark round face with two eye-ovals and
// one prop each. Drawn for Stock Reels; static, no animation.
export type MascotKind = "scout" | "follower" | "copycat" | "sharer";

const BLUE = "#4f7bff";
const SKY = "#9fbcff";

function Eyes({ dx = 0, dy = 0 }: { dx?: number; dy?: number }) {
  return (
    <>
      <rect x={56 + dx} y={74 + dy} width="15" height="30" rx="7.5" fill="#fff" />
      <rect x={89 + dx} y={74 + dy} width="15" height="30" rx="7.5" fill="#fff" />
    </>
  );
}

export function Mascot({ kind, className = "" }: { kind: MascotKind; className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden>
      {kind === "copycat" && (
        <>
          {/* cat ears */}
          <path d="M34 62 L40 18 L74 40 Z" fill="#14141a" />
          <path d="M126 62 L120 18 L86 40 Z" fill="#14141a" />
          <path d="M42 54 L45 30 L62 42 Z" fill={SKY} />
          <path d="M118 54 L115 30 L98 42 Z" fill={SKY} />
        </>
      )}
      <circle cx="80" cy="88" r="56" fill="#14141a" />

      {kind === "scout" && (
        <>
          {/* cap */}
          <path d="M30 78 C30 44 54 26 80 26 C106 26 130 44 130 78 Z" fill={BLUE} />
          <rect x="22" y="72" width="116" height="12" rx="6" fill="#2f55e0" />
          <Eyes dy={4} />
          {/* magnifier with $ */}
          <circle cx="116" cy="118" r="17" fill="#fff" stroke={BLUE} strokeWidth="6" />
          <text x="116" y="125" textAnchor="middle" fontSize="20" fontWeight="800" fill={BLUE} fontFamily="system-ui, sans-serif">$</text>
          <path d="M129 131 L144 146" stroke={BLUE} strokeWidth="8" strokeLinecap="round" />
        </>
      )}

      {kind === "follower" && (
        <>
          <Eyes />
          {/* headphones */}
          <path d="M30 88 C28 40 56 28 80 28 C104 28 132 40 130 88" fill="none" stroke={BLUE} strokeWidth="10" strokeLinecap="round" />
          <rect x="18" y="78" width="22" height="38" rx="11" fill={BLUE} />
          <rect x="120" y="78" width="22" height="38" rx="11" fill={BLUE} />
          {/* tiny feed lines */}
          <rect x="62" y="122" width="36" height="5" rx="2.5" fill={SKY} />
          <rect x="70" y="132" width="20" height="5" rx="2.5" fill="#2f55e0" />
        </>
      )}

      {kind === "copycat" && (
        <>
          <Eyes dx={-2} />
          {/* nose + whiskers */}
          <path d="M76 112 L84 112 L80 118 Z" fill={SKY} />
          <path d="M44 112 H62 M44 122 H62 M98 112 H116 M98 122 H116" stroke="#3a3a46" strokeWidth="3" strokeLinecap="round" />
          {/* copy icon */}
          <rect x="112" y="108" width="26" height="30" rx="5" fill="#2f55e0" />
          <rect x="104" y="100" width="26" height="30" rx="5" fill="#fff" stroke={BLUE} strokeWidth="5" />
        </>
      )}

      {kind === "sharer" && (
        <>
          <Eyes dx={4} />
          {/* little smile */}
          <path d="M66 118 Q82 130 98 118" fill="none" stroke={SKY} strokeWidth="5" strokeLinecap="round" />
          {/* paper plane */}
          <path d="M104 40 L146 22 L128 66 L118 50 Z" fill={BLUE} />
          <path d="M118 50 L146 22" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <path d="M96 56 C86 52 80 56 74 60" fill="none" stroke={SKY} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" />
        </>
      )}
    </svg>
  );
}

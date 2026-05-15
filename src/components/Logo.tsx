// Inline SVG logo for the Esoteric Study Atlas.
// Concept: a small constellation — a circumscribed circle holding a
// quincunx of five points + a quiet inner ring. Reads at 24px and 200px.
export function Logo({ size = 44, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="Esoteric Study Atlas logo"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.1" opacity="0.9" />
      <circle cx="32" cy="32" r="16" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
      {/* Four cardinal pinpoints */}
      <circle cx="32" cy="8.5" r="1.9" fill="currentColor" />
      <circle cx="55.5" cy="32" r="1.9" fill="currentColor" />
      <circle cx="32" cy="55.5" r="1.9" fill="currentColor" />
      <circle cx="8.5" cy="32" r="1.9" fill="currentColor" />
      {/* Centre */}
      <circle cx="32" cy="32" r="2.4" fill="currentColor" />
      {/* Faint diagonals — keep almost invisible at small size */}
      <line x1="32" y1="14" x2="32" y2="22" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
      <line x1="32" y1="42" x2="32" y2="50" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
      <line x1="14" y1="32" x2="22" y2="32" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
      <line x1="42" y1="32" x2="50" y2="32" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
    </svg>
  );
}

// Per-map sigils — minimal abstract marks that hint at each map's identity.
// Used in the dashboard map cards; all share a 32-viewBox.
export function MapSigil({ slug, size = 32 }: { slug: string; size?: number }) {
  const v = 32;
  const stroke = "currentColor";
  const sw = 1.1;
  const common = {
    width: size,
    height: size,
    viewBox: `0 0 ${v} ${v}`,
    fill: "none",
    "aria-hidden": true,
    xmlns: "http://www.w3.org/2000/svg",
  } as const;
  switch (slug) {
    case "kabbala":
      // Tree-of-Life pillars: three vertical dots + connecting lines
      return (
        <svg {...common}>
          <line x1="16" y1="4" x2="16" y2="28" stroke={stroke} strokeWidth={sw} opacity="0.45" />
          <circle cx="16" cy="5" r="2" fill={stroke} />
          <circle cx="8" cy="11" r="2" fill={stroke} />
          <circle cx="24" cy="11" r="2" fill={stroke} />
          <circle cx="16" cy="16" r="2" fill={stroke} />
          <circle cx="8" cy="22" r="2" fill={stroke} />
          <circle cx="24" cy="22" r="2" fill={stroke} />
          <circle cx="16" cy="27" r="2" fill={stroke} />
        </svg>
      );
    case "hermetic":
      // Hub & rings
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="12" stroke={stroke} strokeWidth={sw} />
          <circle cx="16" cy="16" r="7" stroke={stroke} strokeWidth={sw} opacity="0.6" />
          <circle cx="16" cy="16" r="2" fill={stroke} />
        </svg>
      );
    case "neoplatonism":
      // Vertical emanation — three nested arcs descending
      return (
        <svg {...common}>
          <circle cx="16" cy="6" r="2.4" fill={stroke} />
          <path d="M16 9 L16 26" stroke={stroke} strokeWidth={sw} opacity="0.6" />
          <circle cx="16" cy="15" r="1.8" fill={stroke} opacity="0.85" />
          <circle cx="16" cy="22" r="1.5" fill={stroke} opacity="0.6" />
          <path d="M6 28 Q16 22 26 28" stroke={stroke} strokeWidth={sw} opacity="0.45" />
        </svg>
      );
    case "alchemy":
      // Athanor — vessel with crescent flame mark
      return (
        <svg {...common}>
          <path
            d="M10 12 L22 12 L22 22 Q22 28 16 28 Q10 28 10 22 Z"
            stroke={stroke}
            strokeWidth={sw}
          />
          <circle cx="16" cy="18" r="2.6" fill={stroke} />
          <path d="M13 6 Q16 9 19 6" stroke={stroke} strokeWidth={sw} />
          <line x1="16" y1="3" x2="16" y2="6" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case "gnosticism":
      // Pleroma circle with falling spark
      return (
        <svg {...common}>
          <circle cx="16" cy="13" r="9" stroke={stroke} strokeWidth={sw} />
          <circle cx="16" cy="13" r="2" fill={stroke} />
          <line x1="16" y1="22" x2="16" y2="29" stroke={stroke} strokeWidth={sw} opacity="0.6" />
          <circle cx="16" cy="29" r="1.4" fill={stroke} opacity="0.7" />
        </svg>
      );
    case "tarot":
      // Two overlapping cards
      return (
        <svg {...common}>
          <rect x="6" y="7" width="11" height="18" rx="1.5" stroke={stroke} strokeWidth={sw} />
          <rect
            x="15"
            y="9"
            width="11"
            height="18"
            rx="1.5"
            stroke={stroke}
            strokeWidth={sw}
            opacity="0.7"
          />
        </svg>
      );
    case "sacred-numbers":
      // Tetractys
      return (
        <svg {...common}>
          {[
            [16, 6],
            [12, 13],
            [20, 13],
            [8, 20],
            [16, 20],
            [24, 20],
            [6, 27],
            [12, 27],
            [20, 27],
            [26, 27],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" fill={stroke} />
          ))}
        </svg>
      );
    case "lineage":
      // Lineage timeline — horizontal axis with branching nodes
      return (
        <svg {...common}>
          <line x1="3" y1="16" x2="29" y2="16" stroke={stroke} strokeWidth={sw} opacity="0.6" />
          <circle cx="6" cy="16" r="1.8" fill={stroke} />
          <circle cx="13" cy="16" r="1.8" fill={stroke} />
          <circle cx="20" cy="16" r="1.8" fill={stroke} />
          <circle cx="27" cy="16" r="1.8" fill={stroke} />
          <line x1="13" y1="16" x2="13" y2="8" stroke={stroke} strokeWidth={sw} opacity="0.5" />
          <line x1="20" y1="16" x2="20" y2="24" stroke={stroke} strokeWidth={sw} opacity="0.5" />
          <circle cx="13" cy="7" r="1.4" fill={stroke} opacity="0.8" />
          <circle cx="20" cy="25" r="1.4" fill={stroke} opacity="0.8" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="10" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
  }
}

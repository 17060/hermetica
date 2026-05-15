// A very faint constellation grid backdrop for the hero.
// Deterministic — no animation — purely decorative texture behind the headline.
import { useMemo } from "react";

export function ConstellationBackdrop() {
  // Seeded pseudo-random points for stable layout across renders/builds.
  const points = useMemo(() => {
    let s = 7919;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    return Array.from({ length: 70 }).map(() => ({
      x: rand() * 100,
      y: rand() * 100,
      r: 0.18 + rand() * 0.55,
      o: 0.18 + rand() * 0.5,
    }));
  }, []);

  return (
    <svg
      aria-hidden
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.45,
      }}
    >
      <defs>
        <pattern id="atlas-grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0 L0 0 L0 5" fill="none" stroke="rgba(201,168,107,0.06)" strokeWidth="0.08" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#atlas-grid)" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#c9a86b" opacity={p.o} />
      ))}
    </svg>
  );
}

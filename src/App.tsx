import { useDeferredValue, useMemo, useState } from "react";
import {
  concepts as allConcepts,
  maps as allMaps,
  totalConcepts,
  type AtlasConcept,
  type Lane,
} from "./data/atlas.generated";
import { Logo, MapSigil } from "./components/Logo";
import { ConstellationBackdrop } from "./components/ConstellationBackdrop";

type LaneFilter = Lane | "all";

const LANE_LABELS: Record<Lane, string> = {
  traditional: "Traditional",
  "cross-system": "Cross-system",
  speculative: "Speculative",
  unknown: "Other",
};

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

function matches(c: AtlasConcept, q: string): boolean {
  if (!q) return true;
  const hay = normalize(
    `${c.name} ${c.category} ${c.short} ${c.mapTitle} ${c.glyph ?? ""} ${c.id}`,
  );
  // Multi-term AND across whitespace-separated tokens.
  return q
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => hay.includes(t));
}

export function App() {
  const [query, setQuery] = useState("");
  const [activeMaps, setActiveMaps] = useState<Set<string>>(new Set());
  const [activeLane, setActiveLane] = useState<LaneFilter>("all");
  const deferredQuery = useDeferredValue(query);
  const q = normalize(deferredQuery.trim());

  const filtered = useMemo(() => {
    return allConcepts.filter((c) => {
      if (activeMaps.size > 0 && !activeMaps.has(c.mapSlug)) return false;
      if (activeLane !== "all" && c.lane !== activeLane) return false;
      return matches(c, q);
    });
  }, [q, activeMaps, activeLane]);

  const grouped = useMemo(() => {
    const byMap = new Map<string, AtlasConcept[]>();
    for (const c of filtered) {
      const arr = byMap.get(c.mapSlug) ?? [];
      arr.push(c);
      byMap.set(c.mapSlug, arr);
    }
    // Preserve canonical map order from allMaps
    return allMaps
      .map((m) => ({ map: m, concepts: byMap.get(m.slug) ?? [] }))
      .filter((g) => g.concepts.length > 0);
  }, [filtered]);

  const mapCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of allConcepts) counts[c.mapSlug] = (counts[c.mapSlug] ?? 0) + 1;
    return counts;
  }, []);

  const laneCounts = useMemo(() => {
    const counts: Record<Lane, number> = {
      traditional: 0,
      "cross-system": 0,
      speculative: 0,
      unknown: 0,
    };
    for (const c of allConcepts) counts[c.lane] += 1;
    return counts;
  }, []);

  const totalMaps = allMaps.length;
  const totalCrossSystem = laneCounts["cross-system"];
  const totalCategories = useMemo(() => {
    const s = new Set<string>();
    for (const c of allConcepts) s.add(c.category);
    return s.size;
  }, []);

  const isFiltering =
    q.length > 0 || activeMaps.size > 0 || activeLane !== "all";

  function toggleMap(slug: string) {
    setActiveMaps((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function clearAll() {
    setQuery("");
    setActiveMaps(new Set());
    setActiveLane("all");
  }

  return (
    <div className="shell">
      <header className="topbar" role="banner">
        <div className="brand">
          <Logo className="brand-mark" />
          <div className="brand-text">
            <div className="title">Esoteric Study Atlas</div>
            <div className="subtitle">Index · Eight Sourced Maps</div>
          </div>
        </div>
        <div className="author-tag">
          assembled by <strong>William Aldrich</strong>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <ConstellationBackdrop />
        <div className="hero-grid" style={{ position: "relative" }}>
          <div>
            <h1 id="hero-title">
              An <em>atlas</em> of Western esoteric thought,
              <br /> read across eight sourced maps.
            </h1>
            <p className="lede">
              A single index over eight study maps — Kabbala, Hermetic,
              Neoplatonism, Alchemy, Gnosticism, Tarot, Sacred Numbers, and a
              Western-esotericism lineage. Each map keeps three evidence lanes
              visually distinct so traditional attestations stay legible against
              sourced cross-system bridges and explicitly modern speculation.
            </p>
            <div className="lane-key" aria-label="Evidence lanes">
              <span><span className="dot trad" />Traditional — historically attested</span>
              <span><span className="dot cross" />Cross-system — sourced bridges</span>
              <span><span className="dot spec" />Speculative — modern overlays</span>
            </div>
          </div>
          <div className="hero-stats" aria-label="Atlas summary">
            <div className="stat-card">
              <div className="num">{totalMaps}</div>
              <div className="label">Study maps</div>
            </div>
            <div className="stat-card">
              <div className="num">{totalConcepts}</div>
              <div className="label">Concept cards</div>
            </div>
            <div className="stat-card">
              <div className="num">{totalCategories}</div>
              <div className="label">Categories</div>
            </div>
            <div className="stat-card">
              <div className="num">{totalCrossSystem}</div>
              <div className="label">Cross-system cards</div>
            </div>
          </div>
        </div>
      </section>

      <main>
        {/* ───────── Cross-map search ───────── */}
        <section className="section" aria-labelledby="search-title">
          <div className="section-head">
            <h2 id="search-title">Cross-map concept search</h2>
            <span className="eyebrow">Filters all {totalConcepts} cards at once</span>
          </div>

          <div className="search-shell" role="search">
            <div className="search-row">
              <label htmlFor="atlas-search" className="visually-hidden" style={{ position: "absolute", clipPath: "inset(50%)" }}>
                Search concepts across all maps
              </label>
              <input
                id="atlas-search"
                className="search-input"
                type="search"
                inputMode="search"
                autoComplete="off"
                placeholder="Search concepts, categories, glyphs — e.g. sefirot, theurgy, sophia, philosopher’s stone…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-describedby="search-help"
              />
              <button
                type="button"
                className="clear-btn"
                onClick={clearAll}
                disabled={!isFiltering}
                aria-label="Clear search and filters"
              >
                Clear
              </button>
            </div>
            <div id="search-help" className="visually-hidden" style={{ position: "absolute", clipPath: "inset(50%)" }}>
              Type multiple terms to narrow results. Results are filtered live and grouped by study map.
            </div>

            <div className="filter-row" role="group" aria-label="Filter by map">
              <span className="filter-label">Maps</span>
              {allMaps.map((m) => {
                const pressed = activeMaps.has(m.slug);
                return (
                  <button
                    key={m.slug}
                    type="button"
                    className="chip"
                    aria-pressed={pressed}
                    onClick={() => toggleMap(m.slug)}
                    title={`Filter to ${m.title}`}
                  >
                    {m.title.replace(" Study Map", "").replace(" Map", "")}
                    <span className="chip-count">{mapCounts[m.slug] ?? 0}</span>
                  </button>
                );
              })}
            </div>

            <div className="filter-row" role="group" aria-label="Filter by evidence lane">
              <span className="filter-label">Lanes</span>
              {(["all", "traditional", "cross-system", "speculative"] as const).map((lane) => {
                const pressed = activeLane === lane;
                const cls =
                  lane === "traditional"
                    ? "chip lane-trad"
                    : lane === "cross-system"
                      ? "chip lane-cross"
                      : lane === "speculative"
                        ? "chip lane-spec"
                        : "chip";
                const count =
                  lane === "all"
                    ? totalConcepts
                    : laneCounts[lane as Lane] ?? 0;
                return (
                  <button
                    key={lane}
                    type="button"
                    className={cls}
                    aria-pressed={pressed}
                    onClick={() => setActiveLane(lane)}
                  >
                    {lane === "all" ? "All" : LANE_LABELS[lane as Lane]}
                    <span className="chip-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="results-meta" aria-live="polite">
            <div>
              <span className="count">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "concept" : "concepts"} match
              {q ? <> for “<em>{deferredQuery.trim()}</em>”</> : null}
              {grouped.length > 0 ? (
                <>
                  {" "}across <span className="count">{grouped.length}</span>{" "}
                  {grouped.length === 1 ? "map" : "maps"}
                </>
              ) : null}
            </div>
            {isFiltering ? (
              <button
                type="button"
                className="clear-btn"
                onClick={clearAll}
                style={{ padding: "6px 12px", fontSize: 12 }}
              >
                Reset filters
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="empty" role="status">
              <div className="glyph">∅</div>
              <div>
                Nothing found. Try a broader term — for instance{" "}
                <em>sefirot</em>, <em>nous</em>, <em>gnosis</em>, <em>solve et coagula</em>,
                or <em>tetractys</em>.
              </div>
            </div>
          ) : (
            grouped.map(({ map, concepts }) => (
              <div className="result-group" key={map.slug}>
                <h3>
                  <span>
                    <MapSigil slug={map.slug} size={18} /> &nbsp; {map.title}{" "}
                    <span style={{ color: "var(--text-faint)", fontFamily: "var(--font-mono)", fontSize: 12 }}>
                      ({concepts.length})
                    </span>
                  </span>
                  <a
                    className="map-link"
                    href={map.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open map
                  </a>
                </h3>
                <div className="result-grid">
                  {concepts.map((c) => (
                    <ConceptCard key={`${c.mapSlug}-${c.id}`} c={c} />
                  ))}
                </div>
              </div>
            ))
          )}
        </section>

        {/* ───────── Map dashboard ───────── */}
        <section className="section" aria-labelledby="maps-title">
          <div className="section-head">
            <h2 id="maps-title">The eight study maps</h2>
            <span className="eyebrow">Open any map in a new tab</span>
          </div>
          <div className="map-grid">
            {allMaps.map((m) => (
              <MapCard key={m.slug} m={m} count={mapCounts[m.slug] ?? 0} />
            ))}
          </div>
        </section>

        {/* ───────── About ───────── */}
        <section className="about" aria-labelledby="about-title">
          <h2 id="about-title">About this hub</h2>
          <p>
            The Esoteric Study Atlas is a single landing page for eight
            standalone study maps. Each underlying map is a small Vite + React
            site that authors concept cards from authoritative sources and
            connects them with typed edges. This hub bundles a concept index
            from those source files at build time and provides a cross-map
            search so a term like “gnosis” or “theurgy” surfaces every related
            card across every map at once.
          </p>
          <p>
            <strong>Three-lane discipline.</strong> Every underlying map
            distinguishes three kinds of claim, and this hub preserves the
            distinction:
          </p>
          <ul>
            <li>
              <strong style={{ color: "var(--gold)" }}>Traditional</strong> —
              historically attested doctrines, texts, figures, and practices.
            </li>
            <li>
              <strong style={{ color: "var(--verdigris)" }}>Cross-system</strong>{" "}
              — bridges between traditions only where a cited source explicitly
              asserts the connection.
            </li>
            <li>
              <strong style={{ color: "var(--indigo)" }}>Speculative</strong> —
              modern overlays, occult school correspondences, and Theosophical /
              New Age reuse, labelled as such.
            </li>
          </ul>
          <p>
            <strong>Search behaviour.</strong> Queries match concept name,
            category/family, the card excerpt, optional glyph (Hebrew, Greek,
            Latin) and the parent map title. Multiple whitespace-separated terms
            are combined with AND. Clicking a result opens the corresponding
            deployed study map in a new tab — there is no deep linking into a
            specific card, so the destination is the full map.
          </p>
          <p>
            <strong>Data convention.</strong> The index is generated from each
            project’s <code>src/data/concepts.ts</code> (or{" "}
            <code>src/data/atlas.ts</code> for Gnosticism). Source-of-truth lives
            in each map; this hub only summarizes it.
          </p>
        </section>
      </main>

      <footer className="foot">
        <span>
          Esoteric Study Atlas · assembled by William Aldrich · indexed from
          eight source projects
        </span>
        <span>
          Evidence-lane discipline preserved across maps.
        </span>
      </footer>
    </div>
  );
}

function ConceptCard({ c }: { c: AtlasConcept }) {
  const laneClass =
    c.lane === "traditional"
      ? "concept-card lane-traditional"
      : c.lane === "cross-system"
        ? "concept-card lane-cross-system"
        : c.lane === "speculative"
          ? "concept-card lane-speculative"
          : "concept-card";

  return (
    <article className={laneClass}>
      <a
        href={c.mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="card-link-overlay"
        aria-label={`Open ${c.mapTitle} to read more about ${c.name}`}
      />
      <div className="top">
        <h4>
          {c.name}
          {c.glyph ? <span className="glyph">· {c.glyph}</span> : null}
        </h4>
      </div>
      <div className="badges">
        <span className="map-badge">{c.mapTitle.replace(" Study Map", "").replace(" Map", "")}</span>
        <span className="cat-badge">{c.category}</span>
        <span>{LANE_LABELS[c.lane]}</span>
      </div>
      {c.short ? <p className="excerpt">{c.short}</p> : null}
      <div className="open-hint">Open map ↗</div>
    </article>
  );
}

function MapCard({
  m,
  count,
}: {
  m: (typeof allMaps)[number];
  count: number;
}) {
  const total = Math.max(1, count);
  const t = (m.laneCounts.traditional / total) * 100;
  const cs = (m.laneCounts["cross-system"] / total) * 100;
  const sp = (m.laneCounts.speculative / total) * 100;
  const un = (m.laneCounts.unknown / total) * 100;
  return (
    <article className="map-card">
      <a
        href={m.url}
        target="_blank"
        rel="noopener noreferrer"
        className="card-link-overlay"
        aria-label={`Open ${m.title} in a new tab`}
      />
      <div className="head">
        <MapSigil slug={m.slug} />
        <div>
          <h3>{m.title}</h3>
        </div>
      </div>
      <p className="blurb">{m.blurb}</p>
      <div className="lane-bars" aria-hidden>
        <span className="trad" style={{ width: `${t}%` }} />
        <span className="cross" style={{ width: `${cs}%` }} />
        <span className="spec" style={{ width: `${sp}%` }} />
        <span className="unk" style={{ width: `${un}%` }} />
      </div>
      <div className="lane-tally" aria-label="Lane breakdown">
        <span className="trad">{m.laneCounts.traditional} trad</span>
        <span className="cross">{m.laneCounts["cross-system"]} cross</span>
        <span className="spec">{m.laneCounts.speculative} spec</span>
      </div>
      <div className="meta">
        <span>
          <span className="count">{count}</span> concepts
        </span>
        <span className="open-map">Open map</span>
      </div>
    </article>
  );
}

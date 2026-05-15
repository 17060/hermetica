// Build-time generator: import each map's concepts module and emit a single
// normalized typed atlas data file at src/data/atlas.generated.ts
//
// Each study map has its own slightly different Concept shape (id/name vs
// id/title; category vs family vs kind; short vs summary; etc.). We normalize
// to a single AtlasConcept shape and bundle map metadata, then write a TS file.

import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const workspaceRoot = resolve(__dirname, "../..");

interface MapSpec {
  slug: string;
  title: string;
  blurb: string;
  url: string;
  module: string; // relative to workspaceRoot
  lanesNote: string;
}

const MAPS: MapSpec[] = [
  {
    slug: "kabbala",
    title: "Kabbala Study Map",
    blurb:
      "Ein Sof, the ten Sefirot, the Tree of Life, Hebrew letters, Zohar, and Sefer Yetzirah — with sourced cross-system bridges to Hermetic Qabalah and Tarot.",
    url: "https://www.perplexity.ai/computer/a/kabbala-study-map-B0lIPGR2SHyByVfomqNoHw",
    module: "kabbala-study-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
  {
    slug: "hermetic",
    title: "Hermetic Study Map",
    blurb:
      "Hermes Trismegistus, the Corpus Hermeticum, the Emerald Tablet, theurgy, and the Renaissance Hermetic revival — with bridges to Neoplatonism and modern occult reception.",
    url: "https://www.perplexity.ai/computer/a/hermetic-study-map-GcMQYSFWSeK8Ps8kJuMkZg",
    module: "hermetic-study-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
  {
    slug: "neoplatonism",
    title: "Neoplatonism Study Map",
    blurb:
      "Plotinus, Porphyry, Iamblichus and Proclus on the One, Intellect (Nous), and World Soul — with theurgy, henosis, and bridges to Christian, Islamic, and Renaissance Platonism.",
    url: "https://www.perplexity.ai/computer/a/neoplatonism-study-map-EuRGSOKtSj.SnAJQdcBK1A",
    module: "neoplatonism-study-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
  {
    slug: "alchemy",
    title: "Alchemy Study Map",
    blurb:
      "The Great Work, prima materia, sulfur/mercury/salt, the philosopher's stone — laboratory practice across Greco-Egyptian, Islamic, and Latin alchemy and the transition to chemistry.",
    url: "https://www.perplexity.ai/computer/a/alchemy-study-map-uD58CixQT6iT9X21qjZjiA",
    module: "alchemy-study-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · modern overlay",
  },
  {
    slug: "gnosticism",
    title: "Gnosticism Study Map",
    blurb:
      "The Monad, Pleroma, Sophia, Demiurge and Archons; Nag Hammadi schools (Valentinian, Sethian); ascent and gnosis — with bridges to Platonism, Christianity, Manichaeism and Kabbalah.",
    url: "https://www.perplexity.ai/computer/a/gnosticism-study-map-VDMeGLJnTFGI.e6xzcixTA",
    module: "gnosticism-study-map/src/data/atlas.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
  {
    slug: "tarot",
    title: "Tarot Correspondence Map",
    blurb:
      "Major and Minor Arcana, historical decks (Visconti, Marseille, Waite-Smith, Thoth), and explicitly sourced occult correspondences to Kabbalah, astrology and the elements.",
    url: "https://www.perplexity.ai/computer/a/tarot-correspondence-map-sqJJxZRTRpi8rmU46owh_g",
    module: "tarot-correspondence-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
  {
    slug: "sacred-numbers",
    title: "Sacred Number Systems Map",
    blurb:
      "Pythagorean number theory, Hebrew and Greek letter-numeral systems, gematria and isopsephy, the tetractys and magic squares — with cross-system overlays to Kabbalah and tarot.",
    url: "https://www.perplexity.ai/computer/a/sacred-number-systems-map-HLghm4xfR_.lcKq_9cKIYg",
    module: "sacred-number-systems-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · modern numerology",
  },
  {
    slug: "lineage",
    title: "Western Esotericism Lineage Map",
    blurb:
      "A timeline of currents — Hermetism, Kabbalah, Christian Cabala, Rosicrucianism, Freemasonry, Theosophy and the Golden Dawn — situated against the academic study of Western esotericism.",
    url: "https://www.perplexity.ai/computer/a/western-esotericism-lineage-ma-ZFgRRmYISums3fdRucefTw",
    module: "western-esotericism-lineage-map/src/data/concepts.ts",
    lanesNote: "traditional · cross-system · speculative",
  },
];

interface RawAny {
  id: string;
  name?: string;
  title?: string;
  category?: string;
  kind?: string;
  family?: string;
  era?: string;
  lane?: string;
  band?: number;
  short?: string;
  summary?: string;
  body?: string[] | string;
  details?: string[];
  links?: unknown[];
  hebrew?: string;
  greek?: string;
  glyph?: string;
}

interface AtlasConcept {
  mapSlug: string;
  mapTitle: string;
  mapUrl: string;
  id: string;
  name: string;
  category: string;
  lane: "traditional" | "cross-system" | "speculative" | "unknown";
  short: string;
  glyph?: string;
  linkCount: number;
}

interface AtlasMap {
  slug: string;
  title: string;
  blurb: string;
  url: string;
  conceptCount: number;
  laneCounts: { traditional: number; "cross-system": number; speculative: number; unknown: number };
  categories: string[];
  lanesNote: string;
}

function inferLane(r: RawAny): AtlasConcept["lane"] {
  // gnosticism + tarot have explicit lane on each concept
  if (r.lane === "traditional" || r.lane === "cross-system" || r.lane === "speculative") {
    return r.lane;
  }
  // Most other maps record lane *per link*, not per concept. Use category
  // signals to infer a default lane for the concept card itself.
  const cat = (r.category ?? r.kind ?? r.family ?? "").toString().toLowerCase();
  if (cat.includes("modern") || cat.includes("speculative") || cat.includes("overlay")) {
    return "speculative";
  }
  if (cat.includes("bridge") || cat.includes("reception") || cat.includes("cross")) {
    return "cross-system";
  }
  if (cat) return "traditional";
  return "unknown";
}

async function loadMap(spec: MapSpec): Promise<{ map: AtlasMap; concepts: AtlasConcept[] }> {
  const full = resolve(workspaceRoot, spec.module);
  // Use file:// dynamic import via tsx ESM loader.
  const mod: { concepts: RawAny[] } = await import(full);
  const raw = mod.concepts;
  if (!Array.isArray(raw)) {
    throw new Error(`No concepts array in ${spec.module}`);
  }
  const laneCounts = { traditional: 0, "cross-system": 0, speculative: 0, unknown: 0 };
  const catSet = new Set<string>();
  const concepts: AtlasConcept[] = raw.map((r) => {
    const name = (r.name ?? r.title ?? r.id).toString();
    const category = (r.category ?? r.kind ?? r.family ?? "Concept").toString();
    catSet.add(category);
    const lane = inferLane(r);
    laneCounts[lane] += 1;
    let short = (r.short ?? r.summary ?? "").toString();
    if (!short && Array.isArray(r.body) && r.body.length > 0) {
      short = stripCitationTokens(r.body[0]).slice(0, 240);
    } else if (!short && Array.isArray(r.details) && r.details.length > 0) {
      short = stripCitationTokens(r.details[0]).slice(0, 240);
    }
    short = stripCitationTokens(short);
    const glyph = r.hebrew ?? r.greek ?? r.glyph;
    const linkCount = Array.isArray(r.links) ? r.links.length : 0;
    return {
      mapSlug: spec.slug,
      mapTitle: spec.title,
      mapUrl: spec.url,
      id: r.id,
      name,
      category,
      lane,
      short,
      glyph,
      linkCount,
    };
  });
  const map: AtlasMap = {
    slug: spec.slug,
    title: spec.title,
    blurb: spec.blurb,
    url: spec.url,
    conceptCount: concepts.length,
    laneCounts,
    categories: Array.from(catSet).sort(),
    lanesNote: spec.lanesNote,
  };
  return { map, concepts };
}

function stripCitationTokens(s: string): string {
  return s
    .replace(/\[[A-Za-z0-9\-_]+\]/g, "")
    .replace(/\{\{[^}]+\}\}/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function main() {
  const maps: AtlasMap[] = [];
  const concepts: AtlasConcept[] = [];
  for (const spec of MAPS) {
    const { map, concepts: cs } = await loadMap(spec);
    maps.push(map);
    concepts.push(...cs);
  }
  const total = concepts.length;
  const body = `// AUTO-GENERATED by scripts/generate-atlas.ts — do not edit by hand.
// Source of truth: src/data/concepts.ts (or atlas.ts) in each sibling study-map project.

export type Lane = "traditional" | "cross-system" | "speculative" | "unknown";

export interface AtlasConcept {
  mapSlug: string;
  mapTitle: string;
  mapUrl: string;
  id: string;
  name: string;
  category: string;
  lane: Lane;
  short: string;
  glyph?: string;
  linkCount: number;
}

export interface AtlasMap {
  slug: string;
  title: string;
  blurb: string;
  url: string;
  conceptCount: number;
  laneCounts: { traditional: number; "cross-system": number; speculative: number; unknown: number };
  categories: string[];
  lanesNote: string;
}

export const generatedAt = ${JSON.stringify(new Date().toISOString())};
export const totalConcepts = ${total};

export const maps: AtlasMap[] = ${JSON.stringify(maps, null, 2)};

export const concepts: AtlasConcept[] = ${JSON.stringify(concepts, null, 2)};
`;
  const outDir = resolve(__dirname, "../src/data");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(resolve(outDir, "atlas.generated.ts"), body, "utf8");
  // eslint-disable-next-line no-console
  console.log(`Wrote ${total} concepts across ${maps.length} maps to src/data/atlas.generated.ts`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

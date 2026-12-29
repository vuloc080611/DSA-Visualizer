import { ALGORITHMS, getAlgorithmById } from "@/lib/algorithms";
import { OG_SIZE, renderOgImage } from "@/lib/ogImage";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Xem thuật toán chạy từng bước trên DSA Visualizer";

export function generateStaticParams() {
  return ALGORITHMS.map((alg) => ({ algorithm: alg.id }));
}

const MAX_SUBTITLE = 105;

/** Cut at a word boundary; "∈" has no glyph in the bundled font. */
function shorten(text: string) {
  const clean = text.replace(/∈/g, "trong");
  if (clean.length <= MAX_SUBTITLE) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", MAX_SUBTITLE)).replace(/[\s,.(:]+$/, "")}…`;
}

export default async function Image({ params }: { params: Promise<{ algorithm: string }> }) {
  const { algorithm } = await params;
  const alg = getAlgorithmById(algorithm);
  return renderOgImage({
    footer: "Xem từng bước trên DSA Visualizer",
    title: alg?.name ?? "DSA Visualizer",
    subtitle: shorten(alg?.shortDescription ?? ""),
    bars: alg?.defaultArray?.slice(0, 12) ?? [4, 7, 3, 9, 5, 8, 2, 6, 10],
    highlight: [1, 2],
  });
}

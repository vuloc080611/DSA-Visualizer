import { ALGORITHMS } from "@/lib/algorithms";
import { OG_SIZE, renderOgImage } from "@/lib/ogImage";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "DSA Visualizer: xem thuật toán chạy từng bước";

export default function Image() {
  return renderOgImage({
    footer: "DSA Visualizer",
    title: "Xem thuật toán chạy từng bước",
    subtitle: `${ALGORITHMS.length} thuật toán bằng tiếng Việt. Miễn phí, không cần đăng ký.`,
    bars: [4, 7, 3, 9, 5, 8, 2, 6, 10, 5, 7],
    highlight: [3, 4],
  });
}

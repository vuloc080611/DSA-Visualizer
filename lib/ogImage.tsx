import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const loadFont = (weight: 500 | 800) =>
  readFile(join(process.cwd(), `assets/fonts/BeVietnamPro-${weight}.ttf`));

interface OgImageProps {
  title: string;
  subtitle: string;
  footer: string;
  /** Bar heights, drawn the way the visualizer draws an array. */
  bars: number[];
  highlight?: number[];
}

/** Link preview shown on Facebook, Zalo, Messenger and similar. */
export async function renderOgImage({ title, subtitle, footer, bars, highlight = [] }: OgImageProps) {
  const [medium, extraBold] = await Promise.all([loadFont(500), loadFont(800)]);
  const tallest = Math.max(...bars, 1);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b1220",
          color: "#f8fafc",
          padding: "64px 72px 0",
          fontFamily: "Be Vietnam Pro",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 28, color: "#34d399", fontWeight: 500 }}>{footer}</div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 26 ? 64 : 80,
              lineHeight: 1.15,
              fontWeight: 800,
              marginTop: 16,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.45,
              color: "#cbd5e1",
              fontWeight: 500,
              marginTop: 16,
              maxWidth: 1000,
            }}
          >
            {subtitle}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", height: 210, gap: 18 }}>
          {bars.map((value, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flex: 1,
                height: 30 + (value / tallest) * 180,
                background: highlight.includes(i) ? "#f59e0b" : "#10b981",
                borderTopLeftRadius: 12,
                borderTopRightRadius: 12,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Be Vietnam Pro", data: medium, weight: 500, style: "normal" },
        { name: "Be Vietnam Pro", data: extraBold, weight: 800, style: "normal" },
      ],
    }
  );
}

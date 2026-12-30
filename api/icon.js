import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

/* bigohno app icon as PNG, generated at the edge.
   /api/icon?size=512            -> purpose "any"
   /api/icon?size=512&maskable=1 -> extra safe-zone padding
   Sizes are clamped to a small allowlist so the endpoint
   cannot be used as a general image resizer.

   Design: the bars mark from assets/img/icon.svg on the
   ink-navy blueprint — teal, lime, yellow, light. */

const ALLOWED = [180, 192, 512];
const BG = "#101014";
const GRID = "rgba(45,212,191,0.08)";

/* Bars in a 64 unit square (matches icon.svg exactly):
   x, y, width, height, color. */
const BARS = [
  [12, 38, 7, 14, "#8b7cf6"],
  [23, 24, 7, 28, "#a78bfa"],
  [34, 32, 7, 20, "#f5b921"],
  [45, 14, 7, 38, "#f5f5f7"],
];

function h(type, style, children) {
  return { type, props: { style, children } };
}

export default async function handler(req) {
  const url = new URL(req.url);
  const requested = parseInt(url.searchParams.get("size") || "512", 10);
  const size = ALLOWED.includes(requested) ? requested : 512;
  const maskable = url.searchParams.get("maskable") === "1";

  /* Map 64-unit coords into the canvas. Maskable shrinks the
     mark into the safe zone; "any" lets it breathe to the edges.
     The navy background always bleeds to the full canvas. */
  const k = (size / 64) * (maskable ? 0.76 : 0.94);
  const X = (u) => size / 2 + (u - 32) * k;
  const S = (u) => u * k;

  const children = [];

  /* blueprint grid, full bleed */
  for (let i = 1; i < 8; i++) {
    children.push(
      h("div", {
        display: "flex", position: "absolute",
        left: 0, top: (size / 8) * i, width: size, height: 1,
        backgroundColor: GRID,
      }),
      h("div", {
        display: "flex", position: "absolute",
        left: (size / 8) * i, top: 0, width: 1, height: size,
        backgroundColor: GRID,
      })
    );
  }

  /* baseline the bars stand on */
  children.push(
    h("div", {
      display: "flex", position: "absolute",
      left: X(9), top: X(52) + S(1.2), width: S(46),
      height: Math.max(2, S(1.4)), borderRadius: S(1.4),
      backgroundColor: "rgba(234,242,251,0.35)",
    })
  );

  BARS.forEach(([x, y, w, hgt, color]) => {
    children.push(
      h("div", {
        display: "flex", position: "absolute",
        left: X(x), top: X(y), width: S(w), height: S(hgt),
        borderRadius: S(2),
        backgroundColor: color,
      })
    );
  });

  const element = h(
    "div",
    {
      display: "flex",
      position: "relative",
      width: "100%",
      height: "100%",
      backgroundColor: BG,
    },
    children
  );

  return new ImageResponse(element, {
    width: size,
    height: size,
    headers: {
      "cache-control":
        "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
    },
  });
}

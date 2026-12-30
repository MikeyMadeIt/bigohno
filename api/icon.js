import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

/* bigohno app icon as PNG, generated at the edge.
   /api/icon?size=512            -> purpose "any"
   /api/icon?size=512&maskable=1 -> extra safe-zone padding
   Sizes are clamped to a small allowlist so the endpoint
   cannot be used as a general image resizer.

   Design: the bars mark from assets/img/icon.svg on the
   deep petrol — ascending bars into the crimson ohno spike. */

const ALLOWED = [180, 192, 512];
const BG = "#0b3d34";
const GRID = "rgba(94,196,174,0.07)";

/* Bars in a 64 unit square (matches icon.svg exactly):
   x, y, width, height, color. */
const BARS = [
  [11, 38, 7, 14, "#1f8a70"],
  [23, 30, 7, 22, "#2a9d84"],
  [35, 22, 7, 30, "#5ec4ae"],
  [47, 14, 7, 38, "#d13a42"],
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
      left: X(9), top: X(54.5), width: S(46),
      height: Math.max(2, S(1.4)), borderRadius: S(1.4),
      backgroundColor: "rgba(234,242,251,0.35)",
    })
  );

  BARS.forEach(([x, y, w, hgt, color]) => {
    children.push(
      h("div", {
        display: "flex", position: "absolute",
        left: X(x), top: X(y), width: S(w), height: S(hgt),
        borderRadius: S(3),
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

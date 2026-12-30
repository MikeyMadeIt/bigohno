import { ImageResponse } from "@vercel/og";

export const config = { runtime: "edge" };

/* bigohno OG image — 1200x630, generated at the edge.
   No JSX (static site, no build step): elements are plain
   { type, props } objects, which Satori renders directly.
   Design: matches the site system — pure black, crimson accent,
   dot grid. Right side is a live sort
   panel caught mid-swap — two bars lifted, tilted toward
   each other, swap arrows overhead; left is the promise. */

const INK = "#000000"; // site dark bg, pure black
const PANEL = "#0a0a0a"; // raised panel
const RED = "#c92a33"; // site dark accent (deep crimson)
const PETROL = "#14705e"; // sorted state
const YELLOW = "#e09a3c"; // amber spike / comparing
const LIGHT = "#ffffff";
const MUTED = "rgba(255,255,255,0.66)";
const BAR_IDLE = "#5b6472"; // unsorted slate bars
const GRID = "rgba(201,42,51,0.10)";

function h(type, style, children) {
  return { type, props: { style, children } };
}

/* Straight segment between two points (rotated div). */
function segment(a, b, color, width, opacity = 1) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return h("div", {
    display: "flex",
    position: "absolute",
    left: (a[0] + b[0]) / 2 - len / 2,
    top: (a[1] + b[1]) / 2 - width / 2,
    width: len,
    height: width,
    borderRadius: width,
    backgroundColor: color,
    opacity,
    transform: `rotate(${angle}deg)`,
  });
}

/* Horizontal arrow with a chevron head. dir: 1 = right, -1 = left. */
function arrow(x1, x2, y, color, dir) {
  const head = 15;
  const tip = dir > 0 ? x2 : x1;
  const back = tip - dir * head;
  return [
    segment([x1, y], [x2, y], color, 5),
    segment([tip, y], [back, y - head * 0.72], color, 5),
    segment([tip, y], [back, y + head * 0.72], color, 5),
  ];
}

/* Mini bars mark beside the wordmark (same motif as icon.svg). */
function mark(size) {
  const bars = [
    { hgt: 0.38, color: "#a31621" },
    { hgt: 0.72, color: "#c92a33" },
    { hgt: 0.52, color: RED },
    { hgt: 0.96, color: YELLOW },
  ];
  const bw = size * 0.17;
  return h(
    "div",
    {
      display: "flex",
      flexDirection: "row",
      alignItems: "flex-end",
      gap: size * 0.1,
      width: size,
      height: size,
      flexShrink: 0,
    },
    bars.map((b) =>
      h("div", {
        display: "flex",
        width: bw,
        height: size * b.hgt,
        borderRadius: bw * 0.32,
        backgroundColor: b.color,
      })
    )
  );
}

/* The sort panel: bars mid-swap, counters, complexity pill. */
function sortPanel() {
  const W = 468;
  const H = 350;
  /* Bar values (heights). First three are sorted (petrol);
     indexes 4 and 5 are the pair caught mid-swap. */
  const values = [26, 38, 50, 92, 74, 58, 118, 84, 140, 106];
  const SWAP_A = 4; // taller, yellow, leaning right
  const SWAP_B = 5; // shorter, lime, leaning left
  const chartX = 34;
  const chartW = W - chartX * 2;
  const baseY = H - 58; // baseline
  const slot = chartW / values.length;
  const bw = slot * 0.62;

  const kids = [
    /* blueprint grid inside the panel */
    ...Array.from({ length: 6 }, (_, i) =>
      h("div", {
        display: "flex", position: "absolute", left: 0, top: 66 + i * 56,
        width: W, height: 1, backgroundColor: GRID,
      })),
    ...Array.from({ length: 7 }, (_, i) =>
      h("div", {
        display: "flex", position: "absolute", left: 58 + i * 58, top: 0,
        width: 1, height: H, backgroundColor: GRID,
      })),
    /* header row */
    h("div", {
      display: "flex", position: "absolute", left: 28, top: 22,
      fontSize: 16, fontWeight: 700, letterSpacing: 3, color: RED,
    }, "BUBBLE SORT · STEP 12"),
    h("div", {
      display: "flex", position: "absolute", right: 28, top: 16,
      border: `2px solid ${YELLOW}`, borderRadius: 999, padding: "5px 16px",
      fontSize: 16, fontWeight: 700, letterSpacing: 1, color: YELLOW,
    }, "O(n²)"),
    /* swap arrows above the highlighted pair */
    ...arrow(
      chartX + slot * SWAP_A + slot / 2,
      chartX + slot * SWAP_B + slot / 2,
      150, YELLOW, 1
    ),
    ...arrow(
      chartX + slot * SWAP_A + slot / 2,
      chartX + slot * SWAP_B + slot / 2,
      176, PETROL, -1
    ),
    /* "swap!" tag */
    h("div", {
      display: "flex", position: "absolute",
      left: chartX + slot * SWAP_A + slot - 34, top: 110,
      fontSize: 17, fontWeight: 700, letterSpacing: 2, color: LIGHT,
    }, "SWAP!"),
  ];

  values.forEach((v, i) => {
    const swapping = i === SWAP_A || i === SWAP_B;
    const color = swapping
      ? i === SWAP_A ? YELLOW : PETROL
      : i < 3 ? PETROL : BAR_IDLE;
    kids.push(
      h("div", {
        display: "flex",
        position: "absolute",
        left: chartX + slot * i + (slot - bw) / 2,
        top: baseY - v - (swapping ? 16 : 0),
        width: bw,
        height: v,
        borderRadius: 6,
        backgroundColor: color,
        opacity: swapping || i < 3 ? 1 : 0.9,
        transform: swapping
          ? `rotate(${i === SWAP_A ? 5 : -5}deg)`
          : "rotate(0deg)",
        boxShadow: swapping
          ? `0 10px 28px ${i === SWAP_A ? "rgba(242,183,5,0.45)" : "rgba(163,230,53,0.40)"}`
          : "none",
      })
    );
    /* value label under each bar */
    kids.push(
      h("div", {
        display: "flex", position: "absolute",
        left: chartX + slot * i, top: baseY + 10, width: slot,
        justifyContent: "center",
        fontSize: 14, fontWeight: 700,
        color: swapping ? LIGHT : MUTED,
      }, String(v))
    );
  });

  /* baseline */
  kids.push(h("div", {
    display: "flex", position: "absolute", left: 24, top: baseY,
    width: W - 48, height: 3, borderRadius: 3,
    backgroundColor: "rgba(234,242,251,0.35)",
  }));

  return h("div", {
    display: "flex", position: "relative", width: W, height: H, flexShrink: 0,
    backgroundColor: PANEL, borderRadius: 26, overflow: "hidden",
    border: "2px solid rgba(217,79,67,0.30)",
    boxShadow: "0 24px 48px rgba(0,0,0,0.45)",
  }, kids);
}

let fontCache = null;
async function loadFonts() {
  if (!fontCache) {
    fontCache = (async () => {
      try {
        const base = "https://github.com/google/fonts/raw/main/ofl/poppins/";
        const [bold, medium] = await Promise.all([
          fetch(base + "Poppins-Bold.ttf").then((r) => {
            if (!r.ok) throw new Error("font " + r.status);
            return r.arrayBuffer();
          }),
          fetch(base + "Poppins-Medium.ttf").then((r) => {
            if (!r.ok) throw new Error("font " + r.status);
            return r.arrayBuffer();
          }),
        ]);
        return [
          { name: "Poppins", data: bold, weight: 700, style: "normal" },
          { name: "Poppins", data: medium, weight: 500, style: "normal" },
        ];
      } catch (e) {
        return undefined; // fall back to @vercel/og default font
      }
    })();
  }
  return fontCache;
}

export default async function handler() {
  const fonts = await loadFonts();

  const stat = (num, label, color) =>
    h("div", { display: "flex", flexDirection: "column", gap: 2 }, [
      h("div", { display: "flex", fontSize: 32, fontWeight: 700, color, lineHeight: 1 }, num),
      h("div", { display: "flex", fontSize: 14, fontWeight: 700, letterSpacing: 2.2, color: MUTED }, label),
    ]);

  const element = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      position: "relative",
      width: 1200,
      height: 630,
      boxSizing: "border-box",
      backgroundColor: INK,
      padding: "48px 64px 44px",
      fontFamily: "Poppins",
      overflow: "hidden",
    },
    [
      /* dot grid over the whole canvas, like the site background */
      ...Array.from({ length: 30 * 16 }, (_, i) =>
        h("div", {
          display: "flex", position: "absolute",
          left: 20 + (i % 30) * 40, top: 20 + Math.floor(i / 30) * 40,
          width: 3, height: 3, borderRadius: 3,
          backgroundColor: "rgba(255,255,255,0.10)",
        })),

      /* header: bars mark + wordmark + pill */
      h("div", {
        display: "flex", flexDirection: "row", alignItems: "center",
        justifyContent: "space-between",
      }, [
        h("div", { display: "flex", flexDirection: "row", alignItems: "center", gap: 18 }, [
          mark(54),
          h("div", { display: "flex", fontSize: 42, fontWeight: 700, letterSpacing: -1, color: LIGHT }, [
            "big",
            h("span", { display: "flex", color: "#d93642" }, "ohno"),
          ]),
        ]),
        h("div", {
          display: "flex", border: "2px solid rgba(234,242,251,0.28)", borderRadius: 999,
          padding: "10px 22px", fontSize: 17, fontWeight: 700, letterSpacing: 3, color: MUTED,
        }, "FREE · NO ACCOUNT"),
      ]),

      /* middle: promise + sort panel */
      h("div", {
        display: "flex", flexDirection: "row", alignItems: "center",
        justifyContent: "space-between", marginTop: 26,
      }, [
        h("div", { display: "flex", flexDirection: "column", width: 552 }, [
          h("div", {
            display: "flex", fontSize: 16, fontWeight: 700, letterSpacing: 3.4,
            color: PETROL, marginBottom: 14,
          }, "A VISUAL DSA LABORATORY"),
          h("div", {
            display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.05,
            letterSpacing: -2, color: LIGHT,
          }, "See algorithms"),
          h("div", {
            display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.05,
            letterSpacing: -2, color: RED,
          }, "move."),
          h("div", {
            display: "flex", marginTop: 18, fontSize: 24, fontWeight: 500,
            lineHeight: 1.35, color: MUTED, width: 520,
          }, "Sorting, searching, trees and graphs — step by step, with the code lighting up as it runs."),
          h("div", {
            display: "flex", marginTop: 22, alignSelf: "flex-start",
            backgroundColor: "rgba(242,183,5,0.14)",
            border: "2px solid rgba(242,183,5,0.55)", borderRadius: 14,
            padding: "10px 20px", fontSize: 24, fontWeight: 700, color: YELLOW,
          }, "big oh no, it's O(n²)"),
        ]),
        sortPanel(),
      ]),

      /* stats row */
      h("div", {
        display: "flex", flexDirection: "row", gap: 56, marginTop: 24,
        borderTop: "2px solid rgba(234,242,251,0.14)", paddingTop: 18,
      }, [
        stat("6", "SORTING ALGORITHMS", RED),
        stat("1v1", "RACE MODE", YELLOW),
        stat("20", "VISUALIZERS", "#5ec4ae"),
        stat("EN / TL", "BILINGUAL", LIGHT),
      ]),
    ]
  );

  return new ImageResponse(element, {
    width: 1200,
    height: 630,
    fonts,
    headers: {
      "cache-control":
        "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
    },
  });
}

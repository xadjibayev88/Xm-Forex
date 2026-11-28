// Forex asoslari (site/index.html :root, light scheme). Hex only: anything that animates needs it.
export const C = {
  bg: "#fafaf7",
  fg: "#1c1c1a",
  muted: "#5f5f5a",
  accent: "#1d6b4f",
  onAccent: "#ffffff",
  card: "#ffffff",
  line: "#e4e4de",
  warnBg: "#fff4e5",
  warnBd: "#e0a040",
} as const;

// site/index.html: font is system-ui, -apple-system, "Segoe UI", Roboto. Roboto is the one we can ship at render time.
export const FONT = '"Roboto", system-ui, sans-serif';

// Site sizes scaled for a 1080 px wide vertical frame (default, the site is mobile-first at 16 px body).
export const S = {
  side: 100,
  width: 880,
  h1: 92,
  h2: 66,
  h3: 46,
  body: 36,
  small: 30,
  btn: 40,
  radiusBtn: 22, // 10px on the site
  radiusCard: 26, // 12px
  radiusWarn: 18, // 8px
} as const;

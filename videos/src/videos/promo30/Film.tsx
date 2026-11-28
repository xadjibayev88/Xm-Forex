import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Audio, Easing, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

import { TargetLog } from "../../kit/debug";
import { move, swapIn, type Rect } from "../../kit/move";
import { Punchlines, type Card } from "../../kit/punchlines";
import { critical, track } from "../../kit/spring";
import { clamp01, useTime } from "../../kit/time";
import { C, FONT, S } from "../../kit/tokens";
import { b, CUE, DURATION } from "./cues";

// Local copies of Roboto (npm postinstall copies them from @fontsource/roboto): the renderer has no network.
for (const weight of ["400", "500", "700"]) {
  loadFont({ family: "Roboto", url: staticFile(`fonts/roboto-latin-${weight}-normal.woff2`), weight });
}

export { DURATION };

const land = Easing.bezier(0.22, 1, 0.36, 1);

/** The same entrance as a punchline word: blur in from 16 px, rise 36 px, land in 0.3 s. Optional blur exit. */
function rise(t: number, start: number, out = Infinity): CSSProperties {
  const u = land(clamp01((t - start) / 0.3));
  const leave = out === Infinity ? 0 : clamp01((t - out) / 0.15);
  const v = u * (1 - leave);
  return {
    opacity: v,
    filter: v < 1 ? `blur(${(1 - u) * 16 + leave * 12}px)` : undefined,
    translate: `0 ${(1 - u) * 36}px`,
  };
}

const abs = (x: number, y: number, w?: number): CSSProperties => ({ position: "absolute", left: x, top: y, width: w });

// ---------- Punchlines ----------

const W = CUE.open.words;
const D = CUE.demo.words;
const cards: Card[] = [
  {
    lines: [
      [{ text: "Forex", at: W[0] }, { text: "asoslari", at: W[1] }],
      [{ text: "o'zbek", at: W[2], accent: true }, { text: "tilida.", at: W[3], accent: true }],
    ],
    out: CUE.open.out,
    y: 930,
    size: 124,
  },
  {
    lines: [
      [{ text: "Avval", at: D[0] }, { text: "demo.", at: D[1], accent: true }],
      [{ text: "Keyin", at: D[2] }, { text: "real.", at: D[3] }],
    ],
    out: CUE.demo.out,
    y: 930,
    size: 140,
  },
];

// ---------- The traveling card: chart -> card 1 -> sample post ----------

const R_CHART: Rect = { x: S.side, y: 590, w: S.width, h: 740 };
const R_SLOT: Rect[] = [
  { x: S.side, y: 560, w: S.width, h: 260 },
  { x: S.side, y: 850, w: S.width, h: 260 },
  { x: S.side, y: 1140, w: S.width, h: 260 },
];
const R_POST: Rect = { x: S.side, y: 730, w: S.width, h: 460 };
const CARD_OUT = b(10, 1) - 0.12;

function travelerRect(t: number): Rect {
  if (t < CUE.cards.move) return R_CHART;
  if (t < CUE.post.move) return move(t, CUE.cards.move, R_CHART, R_SLOT[0]);
  return move(t, CUE.post.move, R_SLOT[0], R_POST);
}

const cardBox: CSSProperties = {
  position: "absolute",
  background: C.card,
  border: `2px solid ${C.line}`,
  borderRadius: S.radiusCard,
  overflow: "hidden",
};

// site/index.html .card h3 and .muted p, scaled
function CardText({ title, text }: { title: string; text: string }) {
  return (
    <div style={{ padding: "38px 40px" }}>
      <div style={{ fontSize: S.h3, fontWeight: 700, lineHeight: 1.2, marginBottom: 12, color: C.fg }}>{title}</div>
      <div style={{ fontSize: S.body, lineHeight: 1.45, color: C.muted }}>{text}</div>
    </div>
  );
}

const CHANNEL = [
  { title: "Oltin (XAU/USD) tahlili", text: "Muhim narx darajalari, trend yo'nalishi va kunlik ssenariylar." },
  { title: "Kriptovalyuta", text: "Asosiy kripto aktivlar bo'yicha qisqa texnik ko'rinish." },
  { title: "Bozor yangiliklari", text: "Narxga ta'sir qiladigan iqtisodiy voqealar va ularning izohi." },
];

// ---------- Chart (the illustrative candles from index.html) ----------

// [open, high, low, close], illustrative only (index.html)
const CANDLES = [
  [40, 48, 34, 44], [44, 52, 40, 38], [38, 46, 30, 43], [43, 55, 41, 52], [52, 60, 47, 49], [49, 57, 44, 56],
  [56, 66, 53, 62], [62, 70, 57, 58], [58, 64, 50, 61], [61, 73, 59, 70], [70, 78, 64, 67], [67, 80, 65, 77],
];
const VW = 520, VH = 340, PAD = 28, CW = (VW - PAD * 2) / CANDLES.length;
const vy = (v: number) => VH - PAD - (v - 24) * ((VH - PAD * 2) / 62);

function Chart({ t }: { t: number }) {
  const { firstCandle, candleStep, resistance, label, note } = CUE.chart;
  const line = land(clamp01((t - resistance) / 0.5));
  const lab = land(clamp01((t - label) / 0.3));
  return (
    <div style={{ padding: "36px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
        <span style={{ fontSize: S.h3, fontWeight: 700, color: C.fg }}>XAU/USD</span>
        <span style={{ fontSize: S.small, color: C.muted }}>namuna grafik</span>
      </div>
      <svg width={800} height={(800 * VH) / VW} viewBox={`0 0 ${VW} ${VH}`} style={{ display: "block" }}>
        <defs>
          <clipPath id="res">
            <rect x={PAD} y={0} width={(VW - PAD * 2) * line} height={VH} />
          </clipPath>
        </defs>
        {[1, 2, 3, 4].map((i) => {
          const gy = PAD + (i * (VH - PAD * 2)) / 5;
          return <line key={i} x1={PAD} x2={VW - PAD} y1={gy} y2={gy} stroke={C.line} strokeWidth={1} />;
        })}
        {CANDLES.map(([o, h, l, c], i) => {
          const u = land(clamp01((t - (firstCandle + i * candleStep)) / 0.22));
          if (u <= 0) return null;
          const x = PAD + i * CW + CW / 2;
          const up = c >= o;
          const col = up ? C.accent : C.muted;
          const cur = o + (c - o) * u;
          const hi = o + (h - o) * u;
          const lo = o + (l - o) * u;
          const top = vy(Math.max(o, cur));
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={vy(hi)} y2={vy(lo)} stroke={col} strokeWidth={2} />
              <rect x={x - CW * 0.28} width={CW * 0.56} y={top} height={Math.max(3, Math.abs(vy(o) - vy(cur)))} fill={col} />
            </g>
          );
        })}
        <line x1={PAD} x2={VW - PAD} y1={vy(70)} y2={vy(70)} stroke={C.warnBd} strokeWidth={2} strokeDasharray="6 5" clipPath="url(#res)" />
        <text x={PAD + 4} y={vy(70) - 10} fontSize={17} fill={C.muted} fontFamily={FONT} style={{ opacity: lab }}>
          qarshilik zonasi
        </text>
      </svg>
      <div style={{ marginTop: 18, fontSize: S.small, color: C.muted, ...rise(t, note) }}>Illyustratsiya, savdo signali emas.</div>
    </div>
  );
}

// ---------- Sample post (index.html "Post qanday ko'rinadi") ----------

const POST_BODY = "Narx qarshilik zonasi ostida. Zonadan yuqorida mustahkamlansa, yuqoriga davom etishi mumkin.".split(" ");

function Post({ t }: { t: number }) {
  const { title, firstWord, wordStep } = CUE.post;
  return (
    <div style={{ padding: "40px 44px" }}>
      <div style={{ fontSize: S.small, color: C.muted, marginBottom: 14 }}>Namuna post, faqat ko'rsatish uchun</div>
      <div style={{ fontSize: S.h3, fontWeight: 700, color: C.fg, marginBottom: 22, ...rise(t, title) }}>XAU/USD | Kunlik ko'rinish</div>
      <div style={{ fontSize: 40, lineHeight: 1.45, color: C.fg, display: "flex", flexWrap: "wrap", columnGap: "0.28em" }}>
        {POST_BODY.map((word, i) => {
          const u = land(clamp01((t - (firstWord + i * wordStep)) / 0.2));
          return (
            <span key={i} style={{ opacity: u, filter: u < 1 ? `blur(${(1 - u) * 8}px)` : undefined }}>
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Traveler({ t }: { t: number }) {
  if (t < CUE.chart.in - 0.05 || t > CARD_OUT + 0.2) return null;
  const r = travelerRect(t);
  const frame = rise(t, CUE.chart.in, CARD_OUT);
  const chart = swapIn(t, CUE.chart.in, CUE.cards.move, 0.12, 0.12);
  const text = swapIn(t, CUE.cards.move, CUE.post.move);
  const post = swapIn(t, CUE.post.move, Infinity);
  const layer = (s: { opacity: number; filter?: string; visible: boolean }, node: ReactNode) =>
    s.visible ? <div style={{ position: "absolute", inset: 0, opacity: s.opacity, filter: s.filter }}>{node}</div> : null;
  return (
    <div data-target="traveler" style={{ ...cardBox, left: r.x, top: r.y, width: r.w, height: r.h, ...frame }}>
      {layer(chart, <Chart t={t} />)}
      {layer(text, <CardText {...CHANNEL[0]} />)}
      {layer(post, <Post t={t} />)}
    </div>
  );
}

function ChannelScene({ t }: { t: number }) {
  const { heading, second, third, fourth, move: start } = CUE.cards;
  const out = CUE.post.move - 0.12;
  if (t < start - 0.05 || t > out + 0.2) return null;
  return (
    <>
      <div style={{ ...abs(S.side, 430, S.width), fontSize: S.h2, fontWeight: 700, color: C.fg, ...rise(t, heading, out) }}>Kanalda nima bor</div>
      {[second, third].map((at, i) => (
        <div key={i} style={{ ...cardBox, left: R_SLOT[i + 1].x, top: R_SLOT[i + 1].y, width: R_SLOT[i + 1].w, height: R_SLOT[i + 1].h, ...rise(t, at, out) }}>
          <CardText {...CHANNEL[i + 1]} />
        </div>
      ))}
      <div style={{ ...abs(S.side, 1450, S.width), fontSize: S.body, color: C.muted, ...rise(t, fourth, out) }}>Har kuni, o'zbek tilida.</div>
    </>
  );
}

// ---------- Ending (site/index.html header, buttons, .warn, footer) ----------

const H1 = "Forex asoslarini o'zbek tilida o'rganing".split(" ");

function press(t: number, at: number) {
  return track(t, [[0, 1], [at, 0.96], [at + 0.16, 1]], critical(38));
}

function Ending({ t }: { t: number }) {
  const e = CUE.end;
  if (t < e.h1 - 0.05) return null;
  const btn: CSSProperties = {
    display: "inline-block",
    fontSize: S.btn,
    fontWeight: 500,
    padding: "28px 44px",
    borderRadius: S.radiusBtn,
    lineHeight: 1.2,
  };
  return (
    <>
      <div style={{ ...abs(S.side, 400, S.width), fontSize: S.h1, fontWeight: 700, lineHeight: 1.2, color: C.fg, display: "flex", flexWrap: "wrap", columnGap: "0.26em" }}>
        {H1.map((word, i) => (
          <span key={i} style={rise(t, e.h1 + i * 0.25)}>
            {word}
          </span>
        ))}
      </div>
      <div style={{ ...abs(S.side, 800), ...rise(t, e.tgButton) }}>
        <div data-target="tg" style={{ ...btn, background: C.accent, color: C.onAccent, scale: String(press(t, e.press)) }}>
          Telegram kanalga qo'shilish
        </div>
      </div>
      <div style={{ ...abs(S.side, 935, S.width), fontSize: 34, color: C.muted, ...rise(t, e.tgUrl) }}>t.me/Apex_Trader_Uz</div>
      <div style={{ ...abs(S.side, 1020), ...rise(t, e.xmButton) }}>
        <div data-target="xm" style={{ ...btn, background: "transparent", color: C.accent, border: `4px solid ${C.accent}`, scale: String(press(t, e.pressXm)) }}>
          Demo hisob ochish
        </div>
      </div>
      <div style={{ ...abs(S.side, 1160, S.width), fontSize: 28, lineHeight: 1.4, color: C.muted, ...rise(t, e.xmNote) }}>
        XM hamkorlik havolasi: ro'yxatdan o'tsangiz, men komissiya olishim mumkin.
      </div>
      <div
        style={{
          ...abs(S.side, 1270, S.width),
          background: C.warnBg,
          borderLeft: `9px solid ${C.warnBd}`,
          borderRadius: S.radiusWarn,
          padding: "30px 36px",
          fontSize: 32,
          lineHeight: 1.45,
          color: C.fg,
          ...rise(t, e.warn),
        }}
      >
        <strong>Xavf haqida ogohlantirish.</strong> Forex va CFD savdosi yuqori xavf bilan bog'liq. Mijozlarning katta qismi pul yo'qotadi. Foyda kafolatlanmaydi.
      </div>
      <div style={{ ...abs(S.side, 1600, S.width), fontSize: 28, color: C.muted, ...rise(t, e.footer) }}>Mustaqil ta'limiy sayt. XM rasmiy sayti emas.</div>
    </>
  );
}

// ---------- Composition ----------

export function Promo30({ debug }: { fps: number; debug: boolean }) {
  const t = useTime();
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.fg }}>
      <Audio src={staticFile("audio/promo30/music/promo30.wav")} />
      <ChannelScene t={t} />
      <Traveler t={t} />
      <Ending t={t} />
      <Punchlines t={t} cards={cards} theme={{ font: FONT, color: C.fg, accent: C.accent, weight: 700 }} />
      {debug ? <TargetLog /> : null}
    </AbsoluteFill>
  );
}

# Forex asoslari: video kit

The look, rules, assets and code for every film about this site. Each film prompt points here and only adds its story.
Sources: `site/index.html` (the GitHub Pages site), `index.html` (ApexTrader_Uz page: chart, channel sections, sample post), `README.md`, `SETUP.md`, `config.json`, product owner answers (2026-11-28). When this file and the site disagree, the site wins.

## The brief (from the interview, 2026-11-28)
- Plays: Telegram and Instagram Reels, with sound. Format: 9:16, 1080x1920. Length: 30 s.
- Music: original track synthesized for the film (`scripts/make-music.py`), no third-party audio, no license needed. The owner asked for a free track; swap in a licensed one if preferred.
- Must show: the candlestick chart drawing, "Kanalda nima bor" (3 sections), the sample post card, the call to subscribe.
- Design: Forex asoslari (`site/index.html`), with the chart, channel sections and post from `index.html` drawn in that style.
- Ingredients: no logo or mascot (the site has none), big punchlines word by word, magic moves (one card travels chart → card → post), button presses.
- Ending: both calls to action: Telegram channel first, then the XM demo account (affiliate link, disclosed).

## Hard rules
- Copy is Uzbek (Latin), with a plain ASCII apostrophe as on the site (`o'zbek`). (site/index.html)
- Corners: buttons 10 px, cards 12 px, warning 8 px, scaled ×2.2 for the frame. (site/index.html)
- Surfaces: background `#fafaf7`; white cards with a 1 px `#e4e4de` border; the warning box `#fff4e5` with a 4 px `#e0a040` left border. No shadows. (site/index.html)
- Buttons: filled accent (`.btn`), or outlined (`.btn.alt`, 2 px accent border). (site/index.html)
- Claims: see "Claims".

## Frame (1080x1920, 60 fps, light)
- Full bleed on the site background. Content in a 880 px column, 100 px side margins, nothing below y ≈ 1650 (Reels UI).
- Words: punchlines 124–140 px, Roboto 700, key words in the accent.

## Color (site/index.html, light scheme)
| Token | Value | Use |
|---|---|---|
| bg | `#fafaf7` | background |
| fg | `#1c1c1a` | text |
| muted | `#5f5f5a` | secondary text, down candles |
| accent | `#1d6b4f` | buttons, accent words, up candles |
| card | `#ffffff` | cards |
| line | `#e4e4de` | card borders, chart grid |
| warnBg / warnBd | `#fff4e5` / `#e0a040` | risk warning, resistance line |

The site also has a dark scheme (`#141413` bg, `#4cc29a` accent) for a dark cut.

## Type
- The site uses `system-ui, -apple-system, "Segoe UI", Roboto`. Films use Roboto (local woff2 from `@fontsource/roboto`, copied on `npm install`). Default, overrule if wanted.
- Sizes: h1 92, h2 66, card title 46, body 36, small 28–30 px.

## Components
| Need | Source | In films |
|---|---|---|
| Card (`.card`) | site/index.html | redrawn, `CardText` |
| Buttons (`.btn`, `.btn.alt`) | site/index.html | redrawn, press = scale 0.96 on a spring |
| Warning (`.warn`) | site/index.html | redrawn |
| Candle chart | index.html script | redrawn in SVG, candles grow from their open on eighths |
| Sample post | index.html `.post` | drawn as a site `.card` (no gold border: that belongs to the other page) |

## Claims
- The site is educational, not financial advice; no guaranteed profit; most retail clients lose money. (site/index.html `.warn`, footer)
- The XM link is an affiliate link and must be disclosed; the site is not XM's official site. (site/index.html footer)
- The chart and the post are samples: label them ("namuna grafik", "Illyustratsiya, savdo signali emas", "Namuna post, faqat ko'rsatish uchun").
- Approved lines: "Forex asoslarini o'zbek tilida o'rganing", "Avval demo hisobdan boshlashni tavsiya qilaman", the channel section texts.
- Never: profit numbers, "tez boyish", signals presented as advice, XM branding as if official.

## Workspace
- `videos/`: Remotion 4.0.547 (pinned), React 19. Browser: the container's headless shell (`remotion.config.ts`).
- `npm install` (copies fonts), `uv run --with numpy python3 scripts/make-music.py public/audio/promo30/music/promo30.wav`.
- Stills: `bun scripts/stills.ts out/review/vN <frames> --composition Promo30`. Final: `bun scripts/render.ts Promo30 forex-promo30 --duration 30 --poster 22.6`.

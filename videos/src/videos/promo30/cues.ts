import { at, type Grid } from "../../kit/time";

// Original music written for this film (scripts/make-music.py): 120 BPM, 4/4, starts on a downbeat.
export const GRID: Grid = { bpm: 120, firstBeat: 0, pickupBeats: 0, beatsPerBar: 4 };
export const b = (bar: number, beat = 1, fraction = 0) => at(GRID, bar, beat, fraction);

export const BARS = 15;
export const DURATION = b(BARS + 1); // 30 s

/** The beat sheet as data. Scene code reads only these. */
export const CUE = {
  // Bars 1-2: punchline "Forex asoslari / o'zbek tilida."
  open: { words: [b(1, 1), b(1, 3), b(2, 1), b(2, 3)], out: b(3, 1) - 0.12 },

  // Bars 3-5: the sample chart draws itself.
  chart: {
    in: b(3, 1),
    firstCandle: b(3, 2),
    candleStep: b(1, 1, 0.5) - b(1, 1), // an eighth note
    resistance: b(4, 4, 0.5),
    label: b(5, 1),
    note: b(5, 3),
  },

  // Bars 6-7: the chart card travels into card 1 of "Kanalda nima bor".
  cards: { move: b(6, 1), heading: b(6, 1), second: b(6, 3), third: b(7, 1), fourth: b(7, 3) },

  // Bars 8-9: card 1 grows into the sample post; its text types in on eighths.
  post: { move: b(8, 1), title: b(8, 1, 0.5), firstWord: b(8, 3), wordStep: b(1, 1, 0.5) - b(1, 1) },

  // Bar 10: punchline "Avval demo. / Keyin real."
  demo: { words: [b(10, 1), b(10, 2), b(10, 3), b(10, 4)], out: b(11, 1) - 0.12 },

  // Bars 11-15: the ending, both calls to action and the risk warning.
  end: {
    h1: b(11, 1),
    tgButton: b(11, 4),
    tgUrl: b(12, 1),
    xmButton: b(12, 3),
    xmNote: b(12, 4),
    warn: b(13, 1),
    press: b(14, 1),
    pressXm: b(14, 3),
    footer: b(15, 1),
  },
} as const;

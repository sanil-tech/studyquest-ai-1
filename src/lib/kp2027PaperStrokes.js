// Original teaching paths, preserved for teacher validation of stroke direction.
export const paperStrokes={
  0:[["M31 16 C14 16 12 34 12 43 C12 56 17 66 31 66 C45 66 50 55 50 42 C50 30 45 16 31 16 Z",[31,16]]],
  1:[["M30 16 V65",[30,16]]],
  2:[["M14 28 C14 9 51 11 46 31 C43 44 24 54 14 65 H49",[14,28]]],
  3:[["M13 24 C30 8 58 18 45 32 C41 37 33 39 28 39 C47 37 55 49 45 60 C36 69 22 68 13 59",[13,24]]],
  4:[["M38 16 L12 48 H49",[38,16]],["M39 22 V65",[39,22]]],
  5:[["M47 16 H16 L14 39 C20 34 32 32 41 37 C56 45 49 65 33 66 C23 67 16 63 12 58",[47,16]]],
  6:[["M42 17 C25 14 12 26 12 46 C12 60 20 66 32 66 C49 66 54 47 44 39 C35 32 22 36 13 45",[42,17]]],
  7:[["M12 16 H49 L25 66",[12,16]]],
  8:[["M30 38 C12 34 11 18 27 16 C45 13 54 29 36 37 C17 46 8 48 14 59 C20 69 42 69 49 59 C56 47 39 40 30 38",[30,38]]],
  9:[["M47 36 C40 45 24 45 15 37 C6 27 15 15 29 15 C42 15 48 25 48 38 C48 52 42 62 29 66",[47,36]]],
};

export function planDigitStrokes(lengths) {
  let start = 0;
  return lengths.map((length, index) => {
    const duration = Math.round(Math.max(2000, Math.min(3000, length * 24)));
    const stroke = { start, duration, finish: start + duration };
    start = stroke.finish + (index < lengths.length - 1 ? 680 : 0);
    return stroke;
  });
}

export function digitStrokeFrame(strokes, elapsed) {
  const t = Math.max(0, elapsed);
  const index = strokes.findIndex(stroke => t < stroke.finish);
  if (index < 0) return { phase: "done", index: strokes.length, progress: 1 };
  const active = strokes[index];
  if (t < active.start) return { phase: "lift", index, progress: 0 };
  return { phase: "drawing", index, progress: (t - active.start) / active.duration };
}

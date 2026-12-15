const patterns = {
  'pola-bentuk-3d': { unit: ['kubus', 'silinder'], tones: { kubus: 5, silinder: 0 } },
  'pola-bentuk-2d': { unit: ['bulatan', 'segi-tiga'], tones: { bulatan: 4, 'segi-tiga': 1 } },
};

export function bentukStoryPattern(missionId, completed) {
  const pattern = patterns[missionId];
  if (!pattern) return null;
  const tokens = Array.from({ length: 6 }, (_, i) =>
    !completed && i === 2 ? null : pattern.unit[i % pattern.unit.length]);
  return { type: 'shape-sequence', tokens, tones: pattern.tones, numbered: true };
}

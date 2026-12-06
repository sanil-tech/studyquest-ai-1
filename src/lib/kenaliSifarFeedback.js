// Bunyi sangat singkat, dijana hanya selepas murid memilih jawapan.
export function playKenaliSifarFeedback(ctx, correct) {
  const t = ctx.currentTime + 0.025;
  function envelope(at, duration, volume) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    gain.connect(ctx.destination);
    return gain;
  }

  if (correct) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.09), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-4 * i / samples.length);
    [0, 0.115, 0.25].forEach((offset, index) => {
      const at = t + offset;
      const source = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = envelope(at, 0.09, index === 1 ? 0.17 : 0.12);
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1500 + index * 140;
      source.connect(filter).connect(gain);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
      source.start(at);
    });
    return;
  }

  // Nada mesra "cuba lagi", bukan buzzer atau bunyi gagal.
  [440, 523.25].forEach((freq, index) => {
    const at = t + index * 0.095;
    const oscillator = ctx.createOscillator();
    const gain = envelope(at, 0.12, 0.045);
    oscillator.type = "sine";
    oscillator.frequency.value = freq;
    oscillator.connect(gain);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(at);
    oscillator.stop(at + 0.125);
  });
}

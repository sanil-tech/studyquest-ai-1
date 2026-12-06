// Bunyi sangat singkat, dijana hanya selepas murid memilih jawapan.
export function playKenaliSifarRetry(ctx) {
  const t = ctx.currentTime + 0.025;
  function envelope(at, duration, volume) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    gain.connect(ctx.destination);
    return gain;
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

/** Two short sounds for right and wrong answers. The result is always on the screen in words too. */
let audio: AudioContext | undefined;
export function chime(right: boolean) {
  try {
    audio ??= new AudioContext();
    const now = audio.currentTime;
    (right ? [660, 880] : [300, 240]).forEach((pitch, n) => {
      const tone = audio!.createOscillator(); const level = audio!.createGain();
      tone.frequency.value = pitch; tone.type = 'sine';
      level.gain.setValueAtTime(0.0001, now + n * 0.13);
      level.gain.exponentialRampToValueAtTime(0.12, now + n * 0.13 + 0.02);
      level.gain.exponentialRampToValueAtTime(0.0001, now + n * 0.13 + 0.16);
      tone.connect(level).connect(audio!.destination);
      tone.start(now + n * 0.13); tone.stop(now + n * 0.13 + 0.18);
    });
  } catch { /* no sound on this device */ }
}

/** Short sound effects synthesised with Web Audio, so there are no audio files to ship. */

export type SoundName = "click" | "reward" | "reveal";

interface Note {
  frequency: number;
  /** Seconds after the sound starts. */
  start: number;
  duration: number;
}

const SOUNDS: Record<SoundName, Note[]> = {
  click: [{ frequency: 660, start: 0, duration: 0.07 }],
  reward: [
    { frequency: 660, start: 0, duration: 0.12 },
    { frequency: 990, start: 0.09, duration: 0.18 },
  ],
  reveal: [
    { frequency: 523, start: 0, duration: 0.14 },
    { frequency: 659, start: 0.1, duration: 0.14 },
    { frequency: 784, start: 0.2, duration: 0.14 },
    { frequency: 1047, start: 0.3, duration: 0.3 },
  ],
};

const VOLUME = 0.08;

let isEnabled = true;
let audioContext: AudioContext | null = null;

export function setSoundEnabled(enabled: boolean): void {
  isEnabled = enabled;
}

export function playSound(name: SoundName): void {
  if (!isEnabled || typeof AudioContext === "undefined") return;
  // Created on first use: browsers only allow audio after the visitor has interacted.
  audioContext ??= new AudioContext();
  void audioContext.resume();

  for (const { frequency, start, duration } of SOUNDS[name]) {
    const startTime = audioContext.currentTime + start;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(VOLUME, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }
}

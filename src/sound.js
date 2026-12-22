// Optional synthesised tones. Off by default, and never needed for a puzzle.
const NOTES = { c: 261.63, d: 293.66, e: 329.63, f: 349.23, g: 392, a: 440, b: 493.88 };
const COLOURS = { gold: 523.25, rose: 440, green: 349.23, blue: 293.66, white: 587.33, violet: 246.94 };

let context = null;
let enabled = false;

export const soundEnabled = () => enabled;

export function toggleSound() {
  enabled = !enabled;
  if (enabled) {
    context ??= new AudioContext();
    context.resume();
    tone(NOTES.g);
  }
  return enabled;
}

function tone(frequency, delay = 0) {
  if (!enabled || !context) return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 1);
}

export function playOption(style, id) {
  if (style === 'piano') tone(NOTES[id]);
  if (style === 'colours') tone(COLOURS[id]);
}

export function playSolved() {
  [NOTES.c, NOTES.e, NOTES.g].forEach((frequency, i) => tone(frequency, i * 0.12));
}

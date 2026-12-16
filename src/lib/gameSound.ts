export type GameSound = 'correct' | 'wrong' | 'clear' | 'gameover';

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    context ??= new Ctor();
    return context;
  } catch {
    return null;
  }
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  type: OscillatorType,
  volume: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** 短い効果音を鳴らす。AudioContext が無い環境やミュート時は何もしない。 */
export function playGameSound(kind: GameSound, muted: boolean): void {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    if (kind === 'correct') {
      tone(ctx, 660, now, 0.12, 'triangle', 0.08);
      tone(ctx, 880, now + 0.09, 0.16, 'triangle', 0.08);
    } else if (kind === 'wrong') {
      tone(ctx, 180, now, 0.22, 'sawtooth', 0.06);
      tone(ctx, 140, now + 0.12, 0.22, 'sawtooth', 0.05);
    } else if (kind === 'clear') {
      [523, 659, 784, 1047].forEach((frequency, index) => {
        tone(ctx, frequency, now + index * 0.1, 0.18, 'triangle', 0.07);
      });
    } else {
      [392, 330, 262].forEach((frequency, index) => {
        tone(ctx, frequency, now + index * 0.14, 0.22, 'sawtooth', 0.05);
      });
    }
  } catch {
    /* 音を鳴らせない環境では無視する */
  }
}

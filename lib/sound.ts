// Efek suara disintesis via Web Audio API — tanpa file aset.
// Dipanggil dari handler aksi (gesture pemain) sehingga lolos autoplay policy.

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(value: boolean) {
  muted = value;
}

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = "triangle",
  gain = 0.06,
  delay = 0,
) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export type SoundKind =
  | "play"
  | "swap"
  | "reveal"
  | "round"
  | "win"
  | "error";

export function playSound(kind: SoundKind) {
  if (muted) return;
  try {
    switch (kind) {
      case "play":
        tone(180, 0.12, "triangle", 0.07);
        break;
      case "swap":
        tone(240, 0.09, "sine", 0.06);
        tone(150, 0.12, "triangle", 0.05, 0.05);
        break;
      case "reveal":
        tone(520, 0.1, "sine", 0.05);
        break;
      case "round":
        tone(140, 0.28, "sine", 0.06);
        break;
      case "win":
        [330, 440, 554].forEach((f, i) => tone(f, 0.2, "sine", 0.06, i * 0.1));
        break;
      case "error":
        tone(90, 0.18, "sawtooth", 0.05);
        break;
    }
  } catch {
    /* audio tak tersedia — abaikan */
  }
}

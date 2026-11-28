// Synthesizes the engine's sound effects as small 16-bit mono WAV files.
// Run: node packages/engine/scripts/make-sfx.mjs
// Original sounds, no third-party audio, so there is nothing to license.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sfx');
fs.mkdirSync(outDir, { recursive: true });

const freq = (note) => {
  const names = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const m = /^([A-G])(#?)(\d)$/.exec(note);
  const semis = names[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * Math.pow(2, semis / 12);
};

/** A soft bell-like tone: sine + a little 2nd/3rd harmonic, fast attack, exponential decay. */
function tone(buf, startSec, durSec, f, gain = 0.5, decay = 6) {
  const start = Math.floor(startSec * RATE);
  const len = Math.floor(durSec * RATE);
  for (let i = 0; i < len && start + i < buf.length; i++) {
    const t = i / RATE;
    const attack = Math.min(1, t / 0.006);
    const env = attack * Math.exp(-decay * t);
    const s = Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * 2 * f * t) + 0.08 * Math.sin(2 * Math.PI * 3 * f * t);
    buf[start + i] += gain * env * s;
  }
}

function write(name, durSec, render) {
  const buf = new Float32Array(Math.ceil(durSec * RATE));
  render(buf);
  // Soft-clip and normalize to -3 dBFS.
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  const scale = peak > 0 ? 0.7 / peak : 1;
  const data = Buffer.alloc(buf.length * 2);
  buf.forEach((v, i) => data.writeInt16LE(Math.round(Math.tanh(v * scale) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(outDir, name), Buffer.concat([header, data]));
  console.log('wrote', name, (44 + data.length) + ' bytes');
}

// Correct: two quick rising notes.
write('correct.wav', 0.45, (b) => {
  tone(b, 0, 0.3, freq('E5'), 0.45, 9);
  tone(b, 0.09, 0.36, freq('B5'), 0.55, 7);
});

// Wrong: a soft, low two-note "hmm" (not harsh).
write('wrong.wav', 0.42, (b) => {
  tone(b, 0, 0.25, freq('D4'), 0.5, 8);
  tone(b, 0.12, 0.3, freq('A3'), 0.5, 7);
});

// Lesson complete: bright four-note arpeggio with a held top note.
write('complete.wav', 1.2, (b) => {
  ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(b, i * 0.1, 0.9, freq(n), 0.4, i === 3 ? 2.5 : 5));
  tone(b, 0.3, 0.9, freq('E6'), 0.15, 3);
});

// Streak / milestone: rising sparkle.
write('streak.wav', 1.0, (b) => {
  ['G5', 'B5', 'D6', 'G6', 'B6'].forEach((n, i) => tone(b, i * 0.07, 0.7, freq(n), 0.32, 4 + i));
});

// Tap / select: tiny soft tick.
write('tap.wav', 0.08, (b) => {
  tone(b, 0, 0.08, freq('A6'), 0.25, 60);
});

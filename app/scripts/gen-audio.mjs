/**
 * Generates public/audio/tanpura.wav — a seamless tanpura-style drone used as
 * the default background track for every invitation.
 *
 * Synthesised from scratch (Karplus-Strong plucked strings over a soft pad),
 * so there is no licensing question: it is generated, not sampled.
 *
 * Run from the app directory:
 *   node scripts/gen-audio.mjs
 *
 * Couples who want their own music simply drop a file at the same path.
 */
import { writeFileSync, mkdirSync } from 'node:fs';

const RATE = 22050;          // plenty for a mellow drone, keeps the file small
const SECONDS = 24;          // loop length
const XFADE = 2;             // seconds of crossfade to make the loop seamless
const RAW_SECONDS = SECONDS + XFADE;

const N = RATE * RAW_SECONDS;
const buf = new Float64Array(N);

/**
 * Karplus-Strong: excite a delay line with noise, then repeatedly average
 * neighbouring samples. The averaging is a one-pole lowpass, which is what
 * gives a plucked string its decaying, increasingly mellow tone.
 */
function pluck(startSample, freq, gain, damping = 0.996) {
  const len = Math.max(2, Math.round(RATE / freq));
  const ring = new Float64Array(len);

  // Seed with band-limited noise so the attack is soft rather than clicky.
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.6 * last + 0.4 * white;
    ring[i] = last;
  }

  const dur = Math.min(N - startSample, RATE * 6);
  let idx = 0;
  for (let s = 0; s < dur; s++) {
    const cur = ring[idx];
    const next = ring[(idx + 1) % len];
    const out = (cur + next) * 0.5 * damping;
    ring[idx] = out;
    idx = (idx + 1) % len;

    // Slow overall decay on top of the string's own damping.
    const env = Math.exp(-s / (RATE * 1.9));
    buf[startSample + s] += out * gain * env;
  }
}

/** A quiet sine pad under the strings, with slow vibrato for movement. */
function pad(freq, gain) {
  for (let s = 0; s < N; s++) {
    const t = s / RATE;
    const vib = 1 + 0.0016 * Math.sin(2 * Math.PI * 0.19 * t);
    buf[s] += Math.sin(2 * Math.PI * freq * vib * t) * gain;
  }
}

// --- Tanpura tuning: Pa - Sa - Sa - Sa(lower), cycling ----------------------
const SA = 130.81;                     // C3
const STRINGS = [SA * 1.5, SA * 2, SA * 2, SA];   // Pa, Sa', Sa', Sa
const SPACING = 1.5;                   // seconds between plucks

for (let i = 0; ; i++) {
  const at = Math.round(i * SPACING * RATE);
  if (at >= N) break;
  pluck(at, STRINGS[i % STRINGS.length], 0.5);
}

pad(SA, 0.045);
pad(SA * 2, 0.022);

// --- Seamless loop: fold the tail back over the head ------------------------
const out = new Float64Array(RATE * SECONDS);
out.set(buf.subarray(0, RATE * SECONDS));

const xf = RATE * XFADE;
for (let i = 0; i < xf; i++) {
  const tail = buf[RATE * SECONDS + i];
  const w = i / xf;                    // 0 → 1 across the fade
  out[i] = out[i] * w + tail * (1 - w);
}

// --- Normalise, then encode 16-bit mono PCM ---------------------------------
let peak = 0;
for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
const scale = peak > 0 ? (0.82 / peak) : 1;

const data = Buffer.alloc(out.length * 2);
for (let i = 0; i < out.length; i++) {
  const v = Math.max(-1, Math.min(1, out[i] * scale));
  data.writeInt16LE(Math.round(v * 32767), i * 2);
}

const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVE', 8);
header.write('fmt ', 12);
header.writeUInt32LE(16, 16);          // PCM chunk size
header.writeUInt16LE(1, 20);           // format = PCM
header.writeUInt16LE(1, 22);           // channels = mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28);    // byte rate
header.writeUInt16LE(2, 32);           // block align
header.writeUInt16LE(16, 34);          // bits per sample
header.write('data', 36);
header.writeUInt32LE(data.length, 40);

mkdirSync('public/audio', { recursive: true });
writeFileSync('public/audio/tanpura.wav', Buffer.concat([header, data]));

const kb = Math.round((header.length + data.length) / 1024);
console.log(`public/audio/tanpura.wav — ${SECONDS}s seamless loop, ${kb} KB`);

import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates a warm, serene meditation temple bell / singing bowl sound
 * (16-bit mono PCM WAV, 44.1 kHz, ~4.5 seconds with gentle exponential decay).
 */
const outDir = path.resolve(process.cwd(), 'assets', 'audio');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'temple-bell.wav');

const sampleRate = 44100;
const durationSeconds = 4.5;
const numSamples = Math.floor(sampleRate * durationSeconds);
const numChannels = 1;
const bitsPerSample = 16;
const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
const blockAlign = (numChannels * bitsPerSample) / 8;
const dataSize = numSamples * blockAlign;

const buffer = Buffer.alloc(44 + dataSize);

// RIFF header
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + dataSize, 4);
buffer.write('WAVE', 8);

// fmt subchunk
buffer.write('fmt ', 12);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(numChannels, 22);
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(bitsPerSample, 34);

// data subchunk
buffer.write('data', 36);
buffer.writeUInt32LE(dataSize, 40);

// Warm singing bowl / bronze temple bell harmonics (based on 432 Hz)
const partials = [
  { freq: 432.0, amp: 0.55, decay: 1.05 },
  { freq: 434.2, amp: 0.22, decay: 1.15 }, // subtle beating shimmer
  { freq: 864.0, amp: 0.24, decay: 1.7 },
  { freq: 1296.0, amp: 0.11, decay: 2.6 },
  { freq: 1728.0, amp: 0.06, decay: 3.4 },
  { freq: 216.0, amp: 0.14, decay: 0.9 }, // warm low resonance
];

const attackTime = 0.012;

for (let i = 0; i < numSamples; i++) {
  const t = i / sampleRate;
  const attack = Math.min(1, t / attackTime);
  const tailFade = t > durationSeconds - 0.35 ? (durationSeconds - t) / 0.35 : 1;

  let sample = 0;
  for (const p of partials) {
    sample += p.amp * Math.sin(2 * Math.PI * p.freq * t) * Math.exp(-p.decay * t);
  }

  // Soft normalize & gentle saturation for warm tone
  const shaped = Math.tanh(sample * 0.95) * attack * Math.max(0, tailFade);
  const pcm = Math.max(-1, Math.min(1, shaped));
  buffer.writeInt16LE(Math.round(pcm * 32767 * 0.85), 44 + i * 2);
}

fs.writeFileSync(outFile, buffer);
console.log(`Generated ${outFile} (${(buffer.length / 1024).toFixed(1)} KB)`);

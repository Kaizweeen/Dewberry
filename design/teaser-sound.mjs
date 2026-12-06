// Development only. Not part of the game build.
//
// The teaser's soundtrack, made from arithmetic alone: square, pulse and triangle
// waves and a little noise, the way an old game console made sound. No audio
// files. The game itself has no sound yet: these sounds are made for the teaser.
//   wav(sounds, duration)          returns a WAV file as a Buffer
//   node design/teaser-sound.mjs   runs a small self-check
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const SEMI = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
/** 'C5' to its pitch. */
const hz = (name) =>
  440 * 2 ** ((SEMI[name[0]] + 12 * (Number(name.slice(1)) - 4)) / 12);

// One turn of each wave, by phase. All of them average to nothing, so a note
// that fades out does not leave a thump.
const WAVES = {
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  pulse: (p) => (p % 1 < 0.25 ? 1 : -1 / 3),
  triangle: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
};

// The tune under it all: four chords, two seconds each. Each row is the bass
// note, then the four notes that run up and down in eighths.
const CHORDS = [
  ['C3', 'C4', 'E4', 'G4', 'C5'],
  ['G2', 'B3', 'D4', 'G4', 'B4'],
  ['A2', 'A3', 'C4', 'E4', 'A4'],
  ['F2', 'A3', 'C4', 'F4', 'A4'],
];

/**
 * The soundtrack as a mono 16 bit WAV. `sounds` is the page's list of
 * [seconds, sound, detail] (see SOUNDS in teaser.html).
 */
export function wav(sounds, duration) {
  const mix = new Float32Array(Math.round(duration * RATE));
  // Its own random numbers, so the same list always gives the same file.
  let seed = 1;
  const random = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1;

  /** One note: it starts fast and fades to nothing, sliding from hz0 to hz1. */
  function note(at, len, vol, wave, hz0 = 0, hz1 = hz0) {
    const start = Math.round(at * RATE);
    const n = Math.round(len * RATE);
    let phase = 0;
    let soft = 0;
    for (let i = 0; i < n && start + i < mix.length; i++) {
      const k = i / n;
      phase += (hz0 + (hz1 - hz0) * k) / RATE;
      let s;
      if (wave === 'noise') {
        // Softened noise: a pencil, or a bite.
        soft += (random() - soft) * 0.25;
        s = soft * 2;
      } else s = WAVES[wave](phase);
      mix[start + i] += s * vol * Math.min(1, i / 130) * (1 - k) ** 1.5;
    }
  }

  const play = {
    // The land steps up: eight low ticks, climbing.
    rise: (at) => {
      for (let k = 0; k < 8; k++)
        note(at + k * 0.07, 0.05, 0.1, 'square', hz('C3') * 2 ** (k / 6));
    },
    // The name arrives: a chord, one note after another, the last one ringing.
    title: (at) =>
      ['C5', 'E5', 'G5', 'C6'].forEach((n, k) => {
        const len = k === 3 ? 1.4 : 0.4;
        note(at + k * 0.08, len, 0.11, 'pulse', hz(n));
        note(at + k * 0.08, len, 0.08, 'triangle', hz(n) / 2);
      }),
    // A plate steps in.
    step: (at) => {
      note(at, 0.05, 0.12, 'square', hz('G4'));
      note(at + 0.05, 0.1, 0.12, 'square', hz('C5'));
    },
    // The pencil: short strokes for as long as the drawing takes.
    draw: (at, len) => {
      for (let t = at; t < at + len; t += 0.17) note(t, 0.15, 0.14, 'noise');
    },
    // A heart pops in, each one a note higher.
    heart: (at, i) => {
      const f = hz(['C5', 'D5', 'E5', 'G5', 'A5'][i]);
      note(at, 0.2, 0.16, 'pulse', f * 0.8, f);
    },
    // A heart is given.
    give: (at) => {
      note(at, 0.08, 0.18, 'pulse', hz('G5'));
      note(at + 0.08, 0.5, 0.18, 'pulse', hz('C6'));
    },
    // A pet steps in.
    pet: (at, i) => {
      const f = hz(['E4', 'G4', 'C5'][i]);
      note(at, 0.16, 0.2, 'triangle', f * 0.6, f);
    },
    // The crown comes down in six steps and lands.
    drop: (at) => {
      ['A5', 'G5', 'E5', 'D5', 'C5', 'A4'].forEach((n, k) =>
        note(at + k * 0.06, 0.05, 0.1, 'square', hz(n))
      );
      note(at + 0.36, 0.6, 0.18, 'pulse', hz('C6'));
      note(at + 0.36, 0.6, 0.12, 'triangle', hz('C5'));
    },
    // A bite, then chewing.
    eat: (at) => {
      note(at, 0.09, 0.22, 'noise');
      for (let k = 0; k < 4; k++)
        note(
          at + 0.13 + k * 0.26,
          0.1,
          0.14,
          'square',
          hz(k % 2 ? 'E3' : 'C3')
        );
    },
  };

  for (let bar = 0; bar * 2 < duration; bar++) {
    const [bass, ...tones] = CHORDS[bar % 4];
    note(bar * 2, 0.9, 0.09, 'triangle', hz(bass));
    note(bar * 2 + 1, 0.9, 0.09, 'triangle', hz(bass));
    [0, 1, 2, 3, 2, 1, 2, 3].forEach((tone, k) =>
      note(bar * 2 + k * 0.25, 0.22, 0.09, 'pulse', hz(tones[tone]))
    );
  }
  for (const [at, sound, detail] of sounds) {
    if (!play[sound]) throw new Error(`no such sound: ${sound}`);
    play[sound](at, detail);
  }

  // Loudest moment at 0.8 of full, and the last second and a half fades out.
  const peak = mix.reduce((m, s) => Math.max(m, Math.abs(s)), 0) || 1;
  const fadeFrom = mix.length - 1.5 * RATE;
  const out = Buffer.alloc(44 + mix.length * 2);
  out.write('RIFF', 0, 'latin1');
  out.writeUInt32LE(36 + mix.length * 2, 4);
  out.write('WAVEfmt ', 8, 'latin1');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20); // plain samples
  out.writeUInt16LE(1, 22); // one channel
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36, 'latin1');
  out.writeUInt32LE(mix.length * 2, 40);
  mix.forEach((s, i) => {
    const fade = i < fadeFrom ? 1 : (mix.length - i) / (1.5 * RATE);
    out.writeInt16LE(Math.round((s / peak) * 0.8 * 32767 * fade), 44 + i * 2);
  });
  return out;
}

// Self-check: a WAV of the right length, loud enough, never clipped, silent at
// its end, the same every time, and an unknown sound is an error.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = [
    [0.5, 'title'],
    [1, 'heart', 2],
    [1.2, 'draw', 0.5],
    [1.5, 'eat'],
  ];
  const file = wav(list, 4);
  assert.equal(file.length, 44 + 4 * RATE * 2);
  assert.equal(file.toString('latin1', 0, 4), 'RIFF');
  let peak = 0;
  for (let i = 44; i < file.length; i += 2)
    peak = Math.max(peak, Math.abs(file.readInt16LE(i)));
  assert.ok(peak > 26000 && peak <= 26214, `peak ${peak}`);
  assert.ok(Math.abs(file.readInt16LE(file.length - 2)) < 50);
  assert.ok(file.equals(wav(list, 4)));
  assert.throws(() => wav([[0, 'nope']], 1));
  console.log('teaser-sound: ok');
}

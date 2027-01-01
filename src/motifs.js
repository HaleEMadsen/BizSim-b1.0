// What each room adds to the trio. The tune, the chords and the beat are the same all over the
// building, so that walking through a door never starts another song: one quiet instrument
// comes or goes at the next bar line, and the trio plays a little more or less.
{
  const BEAT = 60 / 76; // as in sound.js
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  /**
   * For each room: how much of the trio's `hats`, `kick` and `tune` is left, and
   * `gain` is how far its own part has to be turned up to be heard under them. That part is
   * `play(at, chord, n, band)`. `n` counts the bars, and most parts rest in some of them.
   */
  const MOTIFS = {
    // Marble and a high ceiling: a vibraphone, letting each note hang.
    lobby: {
      gain: 1.8,
      play(at, chord, n, { tone }) {
        if (n % 4 > 1) return;
        [0, 2, 3].forEach((k, i) => tone(at + (1 + i) * BEAT, { freq: midi(chord[k] + 12), level: 0.017, attack: 0.01, length: 2.4 }));
      },
    },
    // Somebody's brought a guitar: short chords on the off-beats.
    break: {
      gain: 2.5,
      tune: 1.15,
      play(at, chord, n, { tone }) {
        if (n % 4 === 3) return;
        for (const beat of [1.64, 3.64]) chord.slice(1).forEach((note, k) => tone(at + beat * BEAT + k * 0.014, { type: "triangle", freq: midi(note), level: 0.022, attack: 0.003, length: 0.2 }));
      },
    },
    // Leather and old money: a cello, and the drummer has been asked to wait outside.
    executive: {
      gain: 1.5,
      hats: 0.25, kick: 0.5, tune: 0.7,
      play(at, chord, n, { tone }) {
        const note = chord[n % 2 ? 1 : 0] - 12;
        for (const off of [0.997, 1.003]) tone(at, { type: "sawtooth", freq: midi(note) * off, level: 0.02, attack: 0.9, length: BEAT * 4.3 });
      },
    },
    // Nobody wants to be the one making a noise.
    conference: {
      gain: 1,
      hats: 0, kick: 0.3, tune: 0.35,
      play(at, chord, n, { tone }) {
        if (n % 2) return;
        tone(at, { freq: midi(chord[0] - 12), level: 0.045, attack: 1.2, length: BEAT * 7 });
        tone(at + 2 * BEAT, { freq: midi(chord[3]), level: 0.014, attack: 0.5, length: 3 });
      },
    },
    // Plucked strings, dead even, like somebody counting.
    cfo: {
      gain: 3,
      hats: 0.5,
      play(at, chord, n, { tone }) {
        if (n % 4 > 2) return;
        [0, 1, 2, 1, 3, 1, 2, 1].forEach((k, e) => tone(at + e * BEAT / 2, { type: "triangle", freq: midi(chord[k]), level: e % 4 ? 0.019 : 0.027, attack: 0.002, length: 0.14 }));
      },
    },
    // A workshop: wood on wood, in threes over the four.
    coo: {
      gain: 2.2,
      hats: 0.4,
      play(at, chord, n, { tone, hiss }) {
        if (n % 4 === 3) return;
        for (const [e, k] of [[0, 0], [1.5, 2], [3, 1], [4.5, 2], [6, 0]]) {
          tone(at + e * BEAT / 2, { freq: midi(chord[k] + 12), level: 0.026, attack: 0.002, length: 0.2 });
          hiss(at + e * BEAT / 2, { freq: 1100, q: 5, level: 0.03, attack: 0.001, length: 0.03 });
        }
      },
    },
    // A muted horn that thinks it has closed something.
    sales: {
      gain: 4,
      hats: 1.4, tune: 1.1,
      play(at, chord, n, { tone }) {
        if (n % 4 !== 1 && n % 4 !== 3) return;
        for (const [beat, length] of n % 4 === 1 ? [[2.64, 0.16], [3, 0.5]] : [[3.64, 0.35]])
          for (const k of [2, 3]) tone(at + beat * BEAT, { type: "sawtooth", freq: midi(chord[k]), level: 0.013, attack: 0.025, length });
      },
    },
    // A flute, being understanding.
    hr: {
      gain: 1.7,
      hats: 0.5, kick: 0.6,
      play(at, chord, n, { tone }) {
        if (n % 4 > 1) return;
        const [first, then] = n % 2 ? [chord[2], chord[1]] : [chord[1], chord[3]];
        tone(at, { freq: midi(first + 12), level: 0.021, attack: 0.25, length: BEAT * 2.2 });
        tone(at + 2 * BEAT, { freq: midi(then + 12), level: 0.021, attack: 0.25, length: BEAT * 2.4 });
      },
    },
    // The machines, humming along.
    servers: {
      gain: 3,
      hats: 0, kick: 0, tune: 0.25,
      play(at, chord, n, { tone }) {
        for (let s = 0; s < 16; s++) {
          if ((s * 5 + n * 3) % 8 > 3) continue;
          tone(at + s * BEAT / 4, { type: "square", freq: midi(chord[(s * 3 + n) % 4] + 12), level: 0.014, attack: 0.003, length: 0.09 });
        }
      },
    },
    // Outdoors: the band is on the other side of the wall, and there's a whistle on the wind.
    yard: {
      gain: 1.6,
      hats: 0, kick: 0.5, tune: 0.4,
      play(at, chord, n, { tone }) {
        if (n % 4) return;
        tone(at, { freq: midi(chord[2] + 12), bend: midi(chord[3] + 12), level: 0.03, attack: 0.5, length: BEAT * 3 });
        tone(at + 3 * BEAT, { freq: midi(chord[1] + 12), level: 0.026, attack: 0.3, length: BEAT * 4 });
      },
    },
    // A music box that was put away with the stationery, and has gone a little flat.
    storage: {
      gain: 1.1,
      hats: 0, kick: 0, tune: 0,
      play(at, chord, n, { tone }) {
        if (n % 4 === 2) return;
        [3, 2, 0, 1].forEach((k, beat) => tone(at + beat * BEAT, { freq: midi(chord[k] + 12) * 0.994, level: 0.035, attack: 0.002, length: 1 }));
      },
    },
  };

  globalThis.MOTIFS = MOTIFS;
}

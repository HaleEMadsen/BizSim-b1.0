// Each room has its own music: its own speed, chords, rhythm and instruments, so that walking
// through a door sounds like walking somewhere else. The change comes at the next bar line.
//
// Two figures tie the place together. Every room plays the firm's four notes (HOOK) and, four
// bars later, signs them off (ANSWER), each in its own voice, key and rhythm.
{
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  const HOOK = [0, 1, 3, 2]; // places in the bar's chord
  const ANSWER = [3, 2, 0];

  /**
   * The shared figures, on one room's instrument. `voice` says how it sounds and `beats` when
   * each note falls. `taste` is what the head of the department does to it, if anything: see
   * offices.js. Somebody lively takes the answer up high, somebody quiet leaves it unsaid, and
   * somebody nervy says everything twice.
   */
  function signature(at, chord, n, tone, BEAT, { beats, octave = 12, ...voice }, taste) {
    const turn = n % 8;
    if (turn !== 0 && turn !== 4) return;
    const lift = taste?.lift ?? 0;
    if (turn === 4 && lift < 0) return;
    const up = octave + (turn === 4 && lift > 0 ? 12 : 0);
    (turn ? ANSWER : HOOK).forEach((k, i) => {
      const note = { ...voice, freq: midi(chord[k] + up) * (taste?.pitch ?? 1) };
      tone(at + beats[i] * BEAT, note);
      if (taste?.edge > 0) tone(at + (beats[i] + 0.25) * BEAT, { ...note, level: note.level * 0.45, length: note.length * 0.5 });
    });
  }

  /**
   * For each room: `bpm`, its `song` ([bass note, chord] a bar), whether it's played `straight`
   * rather than swung, how much of the trio's `hats`, `kick` and `tune` is left, how it plays its
   * chords (`comp`), its bass and its time (`beat`): see sound.js. `gain` is how far the room's
   * own part has to be turned up to be heard under them. That part is
   * `play(at, chord, n, band, taste)`. `n` counts the bars, and most parts rest in some of them.
   */
  const MOTIFS = {
    // Marble and a high ceiling: a vibraphone, letting each note hang.
    lobby: {
      bpm: 72,
      song: [[41, [57, 60, 64, 67]], [38, [57, 60, 64, 65]], [46, [57, 58, 62, 65]], [36, [58, 62, 64, 67]]],
      gain: 1.8,
      hats: 0.7,
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1, 2, 3], level: 0.02, attack: 0.01, length: 2 }, taste);
        if (n % 4 > 1) return;
        [0, 2, 3].forEach((k, i) => tone(at + (1 + i) * BEAT, { freq: midi(chord[k] + 12), level: 0.017, attack: 0.01, length: 2.4 }));
      },
    },
    // Somebody's brought a guitar: short chords on the off-beats.
    break: {
      bpm: 104, straight: true,
      song: [[36, [60, 64, 67, 71]], [45, [60, 64, 67, 69]], [38, [60, 62, 65, 69]], [43, [59, 62, 65, 67]]],
      gain: 2.5,
      tune: 1.25, comp: "none", bass: "bounce", beat: "shaker",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 0.64, 1.64, 2], octave: 24, level: 0.016, attack: 0.05, length: 0.5 }, taste);
        if (n % 4 === 3) return;
        for (const beat of [1.64, 3.64]) chord.slice(1).forEach((note, k) => tone(at + beat * BEAT + k * 0.014, { type: "triangle", freq: midi(note), level: 0.022, attack: 0.003, length: 0.2 }));
      },
    },
    // Leather and old money: a cello, and the drummer has been asked to wait outside.
    executive: {
      bpm: 52, straight: true,
      song: [[38, [57, 62, 65, 69]], [34, [58, 62, 65, 69]], [43, [58, 62, 67, 70]], [45, [57, 61, 64, 67]]],
      gain: 1.5,
      tune: 0.5, comp: "pad", bass: "pedal", beat: "none",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1.5, 2, 3], octave: 0, type: "triangle", level: 0.026, attack: 0.25, length: 1.6 }, taste);
        const note = chord[n % 2 ? 1 : 0] - 12;
        for (const off of [0.997, 1.003]) tone(at, { type: "sawtooth", freq: midi(note) * off, level: 0.02, attack: 0.9, length: BEAT * 4.3 });
      },
    },
    // Nobody wants to be the one making a noise.
    conference: {
      bpm: 60, straight: true,
      song: [[40, [57, 59, 64, 66]], [40, [57, 60, 64, 67]]],
      gain: 1,
      hats: 0.7, kick: 0.3, tune: 0.2, comp: "pad", bass: "pedal", beat: "clock",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1, 2, 3], level: 0.014, attack: 0.3, length: 1.4 }, taste);
        if (n % 2) return;
        tone(at, { freq: midi(chord[0] - 12), level: 0.045, attack: 1.2, length: BEAT * 7 });
        tone(at + 2 * BEAT, { freq: midi(chord[3]), level: 0.014, attack: 0.5, length: 3 });
      },
    },
    // A harpsichord running its sums in a minor key, and a clock. Nothing swings in here.
    cfo: {
      bpm: 92, straight: true,
      song: [[45, [57, 60, 64, 69]], [38, [57, 62, 65, 69]], [43, [55, 59, 62, 67]], [36, [55, 60, 64, 67]], [41, [57, 60, 65, 69]], [47, [59, 62, 65, 71]], [40, [56, 59, 64, 68]], [45, [57, 60, 64, 69]]],
      gain: 5,
      tune: 0, comp: "none", bass: "short", beat: "clock",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 0.5, 1, 1.5], octave: 24, type: "triangle", level: 0.019, attack: 0.002, length: 0.18 }, taste);
        [0, 1, 2, 3, 2, 1, 2, 1].forEach((k, e) => {
          const pluck = { freq: midi(chord[k]), attack: 0.002, length: 0.3 };
          tone(at + e * BEAT / 2, { ...pluck, type: "sawtooth", level: e % 4 ? 0.012 : 0.018 });
          tone(at + e * BEAT / 2, { ...pluck, type: "square", freq: pluck.freq * 2.003, level: 0.005, length: 0.12 });
        });
      },
    },
    // The factory floor: a fast, dirty bass line, a kick on every beat and somebody's hammer.
    coo: {
      bpm: 118, straight: true,
      song: [[40, [55, 59, 62, 64]], [40, [55, 59, 62, 64]], [45, [55, 57, 61, 64]], [40, [55, 59, 62, 64]]],
      gain: 3,
      tune: 0, comp: "none", bass: "grind", beat: "four",
      play(at, chord, n, { tone, hiss }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 0.75, 1.5, 2.5], type: "square", level: 0.018, attack: 0.002, length: 0.2 }, taste);
        for (const beat of [1, 3]) {
          hiss(at + beat * BEAT, { freq: 3100, q: 14, level: 0.032, attack: 0.001, length: 0.22 });
          tone(at + beat * BEAT, { freq: 1870, level: 0.009, attack: 0.001, length: 0.18 });
        }
        if (n % 2) for (const e of [5, 6.5]) for (const note of chord.slice(1)) tone(at + e * BEAT / 2, { type: "sawtooth", freq: midi(note), level: 0.011, attack: 0.01, length: 0.16 });
      },
    },
    // A muted horn that thinks it has closed something.
    sales: {
      bpm: 126,
      song: [[46, [58, 62, 65, 69]], [39, [58, 63, 67, 70]], [41, [60, 63, 65, 69]], [46, [58, 62, 65, 70]]],
      gain: 4,
      hats: 1.4, kick: 1.5, tune: 1.2, comp: "stabs", bass: "walk", beat: "claps",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 0.64, 1, 1.64], type: "sawtooth", level: 0.014, attack: 0.02, length: 0.3 }, taste);
        if (n % 4 !== 1 && n % 4 !== 3) return;
        for (const [beat, length] of n % 4 === 1 ? [[2.64, 0.16], [3, 0.5]] : [[3.64, 0.35]])
          for (const k of [2, 3]) tone(at + beat * BEAT, { type: "sawtooth", freq: midi(chord[k]), level: 0.013, attack: 0.025, length });
      },
    },
    // A flute, being understanding.
    hr: {
      bpm: 64, straight: true,
      song: [[37, [60, 61, 65, 68]], [42, [58, 61, 65, 66]], [37, [56, 60, 61, 65]], [44, [56, 61, 63, 66]]],
      gain: 1.7,
      kick: 0, tune: 0.7, comp: "roll", bass: "long", beat: "none",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1, 2, 3], level: 0.022, attack: 0.15, length: 1.5 }, taste);
        if (n % 4 > 1) return;
        const [first, then] = n % 2 ? [chord[2], chord[1]] : [chord[1], chord[3]];
        tone(at, { freq: midi(first + 12), level: 0.021, attack: 0.25, length: BEAT * 2.2 });
        tone(at + 2 * BEAT, { freq: midi(then + 12), level: 0.021, attack: 0.25, length: BEAT * 2.4 });
      },
    },
    // The machines, humming along.
    servers: {
      bpm: 100, straight: true,
      song: [[36, [60, 63, 67, 70]], [44, [60, 63, 67, 68]]],
      gain: 3,
      kick: 0.7, tune: 0, comp: "none", bass: "machine", beat: "four",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 0.25, 0.5, 0.75], octave: 24, type: "square", level: 0.014, attack: 0.003, length: 0.12 }, taste);
        for (let s = 0; s < 16; s++) {
          if ((s * 5 + n * 3) % 8 > 3) continue;
          tone(at + s * BEAT / 4, { type: "square", freq: midi(chord[(s * 3 + n) % 4] + 12), level: 0.014, attack: 0.003, length: 0.09 });
        }
      },
    },
    // Outdoors: the band is on the other side of the wall, and there's a whistle on the wind.
    yard: {
      bpm: 58, straight: true,
      song: [[43, [55, 62, 67, 69]], [36, [55, 60, 62, 67]]],
      gain: 1.6,
      kick: 0.5, tune: 0.4, comp: "none", bass: "none", beat: "none",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1, 2, 3], octave: 24, level: 0.018, attack: 0.15, length: 0.9 }, taste);
        if (n % 4) return;
        tone(at, { freq: midi(chord[2] + 12), bend: midi(chord[3] + 12), level: 0.03, attack: 0.5, length: BEAT * 3 });
        tone(at + 3 * BEAT, { freq: midi(chord[1] + 12), level: 0.026, attack: 0.3, length: BEAT * 4 });
      },
    },
    // A music box that was put away with the stationery, and has gone a little flat.
    storage: {
      bpm: 84, straight: true,
      song: [[42, [54, 57, 61, 66]], [38, [54, 57, 62, 66]], [37, [53, 56, 61, 65]], [42, [54, 57, 61, 66]]],
      gain: 1.1,
      tune: 0, comp: "none", bass: "none", beat: "none",
      play(at, chord, n, { tone }, taste) {
        const BEAT = 60 / this.bpm;
        signature(at, chord, n, tone, BEAT, { beats: [0, 1, 2, 3], octave: 24, level: 0.03, attack: 0.002, length: 1.1 }, taste);
        if (n % 4 === 2) return;
        [3, 2, 0, 1].forEach((k, beat) => tone(at + beat * BEAT, { freq: midi(chord[k] + 12) * 0.994, level: 0.035, attack: 0.002, length: 1 }));
      },
    },
  };

  globalThis.MOTIFS = MOTIFS;
  globalThis.SIGNATURE = { HOOK, ANSWER };
}

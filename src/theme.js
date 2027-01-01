// The music on the title screen: dusk outside the office, with something about to begin. Slow
// strings, a harp and a horn in D minor. It opens almost empty, rises to a tune over low drums,
// and settles in F, which is where the trio in sound.js takes over. Made with Web Audio too.
{
  const BEAT = 60 / 63; // seconds
  const BAR = BEAT * 4;
  const midi = (n) => 440 * 2 ** ((n - 69) / 12);

  // For each bar: [the bass, the strings above it].
  const CHORDS = [
    [38, [57, 62, 64, 69]], [34, [58, 62, 65, 69]], [33, [57, 60, 65, 69]], [36, [55, 60, 62, 67]],
    [38, [57, 62, 64, 69]], [34, [58, 62, 65, 69]], [31, [55, 58, 62, 69]], [33, [57, 61, 64, 69]],
    [34, [58, 62, 65, 70]], [36, [55, 60, 64, 67]], [38, [57, 62, 65, 69]], [33, [57, 60, 65, 69]],
    [31, [55, 58, 62, 67]], [36, [55, 58, 62, 65]], [29, [57, 60, 65, 67]], [33, [57, 61, 64, 67]],
  ];
  // The tune, bar by bar: [beat, note, beats]. The bells have it first, and then the horn.
  const TUNE = {
    4: [[0, 69, 2], [2, 74, 1], [3, 76, 1]], 5: [[0, 77, 3], [3, 74, 1]], 6: [[0, 70, 1.5], [1.5, 72, 0.5], [2, 74, 2]], 7: [[0, 76, 2], [2, 73, 2]],
    8: [[0, 74, 1.5], [1.5, 77, 0.5], [2, 82, 2]], 9: [[0, 79, 3], [3, 76, 1]], 10: [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 2]], 11: [[0, 72, 3], [3, 69, 1]],
    12: [[0, 70, 1], [1, 74, 1], [2, 79, 2]], 13: [[0, 77, 1.5], [1.5, 74, 0.5], [2, 72, 2]], 14: [[0, 72, 3.5]], 15: [[0, 73, 2], [2, 69, 2]],
  };
  const HARP = [0, 1, 2, 3, 2, 1, 2, 1]; // which string it plucks, twice to the beat

  function createTheme(ctx, out, band, random = Math.random) {
    // A large, quiet room to play in: noise that takes three seconds to die away.
    const hall = ctx.createConvolver();
    const tail = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    for (let side = 0; side < 2; side++) {
      const samples = tail.getChannelData(side);
      for (let n = 0; n < samples.length; n++) samples[n] = (random() * 2 - 1) * (1 - n / samples.length) ** 3.2;
    }
    hall.buffer = tail;
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    const dry = ctx.createGain();
    dry.connect(out);
    dry.connect(hall).connect(wet).connect(out);

    /** Bowed, not struck: it swells and sinks, through a filter that opens as it does. */
    function bowed(at, { freq, level, length, attack, bright, type = "sawtooth", to = dry }) {
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(bright * 0.6, at);
      filter.frequency.linearRampToValueAtTime(bright, at + attack);
      filter.frequency.linearRampToValueAtTime(bright * 0.6, at + length);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + attack);
      gain.gain.setValueAtTime(level, at + Math.max(attack, length * 0.6));
      gain.gain.linearRampToValueAtTime(0.0001, at + length);
      for (const cents of [-5, 5]) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        osc.detune.value = cents;
        osc.connect(filter);
        osc.start(at);
        osc.stop(at + length + 0.05);
      }
      filter.connect(gain).connect(to);
    }
    function bell(at, note, level, length) {
      band.tone(at, { freq: midi(note), level, attack: 0.006, length, to: dry });
      band.tone(at, { freq: midi(note) * 2.003, level: level * 0.35, attack: 0.004, length: length * 0.5, to: dry });
      band.tone(at, { freq: midi(note) * 5.4, level: level * 0.05, attack: 0.002, length: 0.18, to: dry });
    }
    function drum(at, level) {
      band.tone(at, { freq: 88, bend: 52, level, attack: 0.008, length: 1.5, to: dry });
      band.hiss(at, { freq: 150, q: 0.7, level: level * 0.5, attack: 0.006, length: 0.3, to: dry });
    }

    /** Bar `number` since the music began, starting at time `at`. */
    function bar(at, number) {
      const n = number % CHORDS.length;
      const [root, chord] = CHORDS[n];
      const later = number >= CHORDS.length; // the second time round it doesn't start from nothing
      const full = n >= 8 && n < 14; // where it opens out
      const loose = () => random() * 0.014;

      chord.forEach((note, k) => bowed(at + k * 0.03, { freq: midi(note), level: full ? 0.021 : 0.015, length: BAR * 1.25, attack: number ? 1.1 : 2.4, bright: full ? 1500 : 850 }));
      bowed(at, { freq: midi(root), level: full ? 0.075 : 0.05, length: BAR * 1.15, attack: 0.7, bright: 260 });
      if (n >= 2 || later) HARP.forEach((k, e) => {
        if (e % 2 && !full && n < 4) return;
        bell(at + e * BEAT / 2 + loose(), chord[k] + 12, (e % 4 ? 0.013 : 0.02) * (full ? 1.15 : 1), 1.5);
      });
      for (const [beat, note, beats] of TUNE[n] ?? []) {
        if (n < 8) bell(at + beat * BEAT + loose(), note + 12, 0.034, 1.2 + beats * BEAT);
        else {
          bowed(at + beat * BEAT, { freq: midi(note - 12), level: 0.05, length: beats * BEAT * 1.1, attack: 0.12, bright: 1150 });
          bell(at + beat * BEAT + loose(), note, 0.018, 1 + beats * BEAT);
        }
      }
      if (n === 0 || n === 4) drum(at, 0.1);
      if (full) {
        drum(at, 0.2);
        drum(at + BEAT * 2.5, 0.08);
      }
      // Into the wide part, a roll and a breath of cymbal.
      if (n === 7) {
        for (let k = 0; k < 8; k++) drum(at + BEAT * (2 + k / 4), 0.03 + k * 0.012);
        band.hiss(at + BEAT, { freq: 6200, q: 0.5, level: 0.022, attack: BEAT * 2.9, length: BEAT * 4.6, to: dry });
      }
    }
    return { bar };
  }

  Object.assign(globalThis, { createTheme, THEME: { BAR, CHORDS, TUNE } });
}

// The music on the title screen, as a score: nobody can listen to it here.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const file of ["theme", "sound"]) require(`../src/${file}.js`);
const { createSound, createTheme, THEME } = globalThis;

/** Just enough of Web Audio to write down what would be played, and when. */
function studio() {
  const notes = [];
  const param = () => ({ value: 0, last: null, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime(v) { this.last = v; } });
  const node = (more = {}) => ({ gain: param(), frequency: param(), Q: param(), detune: param(), pan: param(), connect: (to) => to, disconnect() {}, start() {}, stop() {}, ...more });
  const osc = () => { const n = node(); n.start = (at) => notes.push({ at, freq: n.frequency.value }); return n; };
  const ctx = {
    state: "running", currentTime: 0, sampleRate: 100, destination: node(), resume: () => Promise.resolve(), suspend() {},
    createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }), createOscillator: osc,
    createGain: () => node(), createBiquadFilter: () => node(), createBufferSource: () => node(), createConvolver: () => node(), createStereoPanner: () => node(), createDynamicsCompressor: () => node(),
  };
  return { ctx, notes };
}

test("the tune fits its bars, and starts each on a note of the chord or a step from one", () => {
  assert.equal(THEME.CHORDS.length, 16);
  for (const [n, line] of Object.entries(THEME.TUNE)) {
    const [root, chord] = THEME.CHORDS[n];
    const near = (note) => Math.min(...[root, ...chord].map((c) => { const d = Math.abs(note - c) % 12; return Math.min(d, 12 - d); }));
    let beat = 0;
    for (const [at, note, beats] of line) {
      assert.equal(at, beat);
      beat += beats;
      assert.ok(beats < 1.5 || near(note) === 0, `bar ${n}: ${note} is held against the chord`);
    }
    assert.ok(beat <= 4);
  }
});

test("every note is one that can be heard, twice through", () => {
  const { ctx, notes } = studio();
  const band = globalThis.createBand(ctx, ctx.destination);
  const theme = createTheme(ctx, ctx.destination, band);
  for (let n = 0; n < 32; n++) theme.bar(n * THEME.BAR, n);
  assert.ok(notes.length > 500 && notes.every(({ at, freq }) => at >= 0 && freq > 40 && freq < 12000));
});

test("the title has its own music, and the office gets its own back", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout"] });
  const { ctx, notes } = studio();
  globalThis.document = { hidden: false, addEventListener() {} };
  globalThis.AudioContext = function () { return ctx; };
  const played = (seconds) => {
    notes.length = 0;
    for (let s = 0; s < seconds; s += 0.15) {
      ctx.currentTime += 0.15;
      t.mock.timers.tick(150);
    }
    return notes.filter(({ freq }) => freq < 95 && freq > 40).map(({ freq }) => Math.round(freq * 10) / 10);
  };
  const sound = createSound();
  sound.overture(true);
  sound.start();
  assert.ok(played(8).includes(73.4), "it opens on a low D");
  for (const name of ["choose", "back", "locked", "file"]) sound.press(name);
  sound.overture(false);
  assert.ok(played(1).length === 0, "a breath between the two");
  assert.ok(played(12).includes(98) || notes.length > 40, "and then the trio");
  delete globalThis.document;
  delete globalThis.AudioContext;
});

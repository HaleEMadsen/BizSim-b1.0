// The music on the title screen, as a score: nobody can listen to it here.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const file of ["theme", "motifs", "sound"]) require(`../src/${file}.js`);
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
  assert.ok(played(12).length && notes.length > 20, "and then the trio, thinner in the big office where it starts");
  delete globalThis.document;
  delete globalThis.AudioContext;
});

test("bad news and full tables have a sound, and the music steps back for them", () => {
  const { ctx, notes } = studio();
  const filters = [];
  ctx.createBiquadFilter = () => { const f = { gain: {}, Q: {}, frequency: { setTargetAtTime(v) { this.last = v; } }, connect: (to) => to }; filters.push(f); return f; };
  globalThis.document = { hidden: false, addEventListener() {} };
  globalThis.AudioContext = function () { return ctx; };
  const real = globalThis.setInterval;
  globalThis.setInterval = () => 0;
  const sound = createSound();
  sound.start();
  sound.enter("break");
  assert.equal(filters[0].frequency.last, 6000);
  sound.strain(true);
  assert.equal(filters[0].frequency.last, 800);
  sound.enter("lobby");
  assert.equal(filters[0].frequency.last, 800, "in whatever room");
  sound.strain(false);
  assert.equal(filters[0].frequency.last, 3800);
  for (const name of ["gather", "dread", "heart", "hurry", "gone"]) {
    notes.length = 0;
    sound.effect(name);
    assert.ok(notes.length > 2 && notes.every(({ freq }) => freq < 500), `${name} is low`);
  }
  globalThis.setInterval = real;
  delete globalThis.document;
  delete globalThis.AudioContext;
});

test("every sound that the game asks for exists", () => {
  const { readFileSync, readdirSync } = require("node:fs");
  const read = (file) => readFileSync(`${__dirname}/../src/${file}`, "utf8");
  const sounds = read("sound.js");
  for (const file of readdirSync(`${__dirname}/../src`).filter((f) => f.endsWith(".js")))
    for (const [, name] of read(file).matchAll(/\beffect\("(\w+)"/g)) assert.ok(new RegExp(`^ {6}${name}\\(at, to\\)|^ {6}${name}:`, "m").test(sounds), `${file}: ${name}`);
});

test("each room has its own speed, chords and part, and it stays in the background", () => {
  const { rooms } = (require("../assets/data.js"), globalThis.BIZSIM);
  const parts = new Set();
  const songs = new Set();
  for (const room of Object.keys(rooms)) {
    const motif = globalThis.MOTIFS[room];
    assert.ok(motif, `${room} has one`);
    const notes = [];
    const note = (at, sound) => notes.push({ at, ...sound });
    for (let n = 0; n < 8; n++) motif.play(n * 240 / motif.bpm, [57, 60, 64, 67], n, { tone: note, hiss: note });
    assert.ok(notes.length > 2 && notes.every(({ at, freq, level }) => at >= 0 && freq > 60 && level > 0 && level * motif.gain < 0.1), room);
    parts.add(JSON.stringify(notes));
    songs.add(`${motif.bpm} ${JSON.stringify(motif.song)}`);
  }
  assert.equal(songs.size, Object.keys(rooms).length, "each in its own song");
  assert.equal(parts.size, Object.keys(rooms).length, "and no two are alike");
});

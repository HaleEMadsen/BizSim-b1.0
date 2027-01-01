// What a department's head does to their corner of the office, and to its music.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const file of ["nature", "offices", "motifs", "sound"]) require(`../src/${file}.js`);
const { createOffices, officeParts, MOTIFS, SIGNATURE } = globalThis;

const TRAITS = ["competence", "gossip", "integrity", "extraversion", "agreeableness", "neuroticism", "openness", "conscientiousness"];
const head = (name, traits = {}, age = 45) => ({ name, age, traits: Object.fromEntries(TRAITS.map((t) => [t, traits[t] ?? 50])) });

function office(first) {
  const at = { now: first, month: 1 };
  at.offices = createOffices({}, { holder: () => at.now, month: () => at.month });
  return at;
}

test("somebody unremarkable leaves the place much as it was", () => {
  const o = office(head("Pat Plain"));
  const seen = o.offices.at("cfo");
  assert.equal(seen.table, null);
  assert.equal(seen.floor, null);
  assert.deepEqual([seen.music.lift, seen.music.edge, seen.music.tight], [0, 0, 0]);
  assert.equal(o.offices.at("break"), null, "and nobody heads the break room");
});

test("what shows of somebody shows round their desk", () => {
  const tidy = office(head("Tia Tidy", { conscientiousness: 95 })).offices.at("coo");
  assert.deepEqual([tidy.table, tidy.floor, tidy.music.tight], ["tray", "coat", 1]);
  const messy = office(head("Max Mess", { conscientiousness: 5, extraversion: 80 })).offices.at("coo");
  assert.deepEqual([messy.table, messy.floor, messy.music.lift], ["litter", "putter", 1]);
  assert.equal(office(head("Old Hand", {}, 61)).offices.at("hr").floor, "golf");
});

test("a new face changes it, after a while living out of a box", () => {
  const o = office(head("Tia Tidy", { conscientiousness: 95 }));
  assert.equal(o.offices.at("sales").moving, false, "whoever was there at the start had long unpacked");
  Object.assign(o, { now: head("Max Mess", { conscientiousness: 5 }), month: 6 });
  assert.equal(o.offices.at("sales").moving, true);
  assert.equal(o.offices.at("sales").table, "litter");
  o.month = 9;
  assert.equal(o.offices.at("sales").moving, true, "the careless take their time");
  o.month = 10;
  assert.equal(o.offices.at("sales").moving, false);
});

test("somebody pleasant with nothing of their own leaves the last one's things", () => {
  const o = office(head("Tia Tidy", { conscientiousness: 95 }));
  o.offices.at("hr");
  o.now = head("Nat Nice");
  assert.equal(o.offices.at("hr").floor, "coat");
});

test("everything that can be put in an office can be drawn", () => {
  const drawn = [];
  const ctx = { fillRect: (...r) => drawn.push(r) };
  for (const trait of TRAITS)
    for (const value of [5, 95])
      for (const age of [25, 45, 60])
        for (const roomId of ["executive", "cfo", "coo", "sales", "hr"]) {
          const o = office(head("A", { [trait]: value }, age));
          officeParts(ctx, { roomId, office: { ...o.offices.at(roomId), moving: true } }).forEach((part) => part.draw());
        }
  assert.ok(drawn.length > 1000 && drawn.every((r) => r.every(Number.isFinite)));
});

test("every room plays the firm's four notes, and answers them", () => {
  const chord = [57, 60, 64, 67];
  const pitch = (freq) => ((Math.round(12 * Math.log2(freq / 440) + 69) % 12) + 12) % 12;
  for (const [room, motif] of Object.entries(MOTIFS))
    for (const [bar, figure] of [[0, SIGNATURE.HOOK], [4, SIGNATURE.ANSWER]]) {
      const notes = [];
      motif.play(0, chord, bar, { tone: (at, sound) => notes.push({ at, ...sound }), hiss() {} });
      const heard = notes.sort((a, b) => a.at - b.at).map((n) => pitch(n.freq));
      let next = 0;
      for (const note of heard) if (note === chord[figure[next]] % 12) next++;
      assert.equal(next, figure.length, `${room}, bar ${bar}`);
    }
});

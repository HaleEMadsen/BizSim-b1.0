// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["rng", "ceo", "judge", "career"]) require(`../src/${name}.js`);
const { readNumber, markParts, judge, createCeo, createDice, createRandom, createCareer } = globalThis;

const dice = createDice(createRandom(1));
const TASK = {
  brief: "Well?", ceo: "Yes.", looks: ["cash|cash|runway", "a question|\\?"],
  calc: [["Runway", (x) => x.v.months, "months"]],
  pick: [["Good", 3, "Yes."], ["Bad", 0, "No."]],
  rank: { ask: "Order", items: ["a", "b", "c", "d"] },
  spot: { ask: "Find", rows: [["fine", 0, ""], ["wrong", 1, ""], ["fine too", 0, ""]] },
  split: { ask: "Share", buckets: [["x", 40, 60, ""], ["y", 40, 60, ""]] },
};
const x = { v: { months: 14 } };

test("numbers are read the way people write them", () => {
  for (const [text, unit, value] of [["1,250", "", 1250], ["$1.2M", "$K", 1200], ["340k", "$K", 340], ["(340)", "$K", -340], ["12.5%", "%", 12.5], ["-3", "", -3], ["$4.5 million", "$M", 4.5], ["", "", null], ["dunno", "", null], [".5", "x", 0.5]])
    assert.equal(readNumber(text, unit), value, text);
});

test("right answers score full marks and wrong ones don't", async () => {
  const right = { calc: ["14"], pick: 0, rank: ["a", "b", "c", "d"], spot: [false, true, false], split: ["50", "50"], text: "" };
  const wrong = { calc: ["90"], pick: 1, rank: ["d", "c", "b", "a"], spot: [true, false, true], split: ["0", "100"], text: "" };
  assert.ok(markParts(TASK, x, right).every((p) => p.score > 0.99));
  assert.ok(markParts(TASK, x, wrong).every((p) => p.score < 0.35));
  assert.ok(markParts(TASK, x, {}).every((p) => p.score === 0), "nothing earns nothing");
  assert.equal(markParts(TASK, x, { ...right, spot: [true, true, true] }).at(-1).score, 0, "marking everything isn't spotting");
  const { score } = await judge({ task: TASK, x, answer: right, ask: null, ceo: createCeo(dice, "mentor"), name: "Pat" });
  assert.equal(score, 55);
});

test("Claude's mark is used, and a broken one isn't", async () => {
  const setting = { task: TASK, x, answer: { calc: ["14"], pick: 0, text: "The cash lasts fourteen months, so why hurry?" }, ceo: createCeo(dice, "mentor"), name: "Pat" };
  const good = await judge({ ...setting, ask: async () => ({ text: 'Sure: {"score": 91, "found": [1], "remark": "Good.", "strong": "", "better": "More."}' }) });
  assert.equal(good.written.score, 91);
  assert.deepEqual(good.written.found.map((f) => f.ok), [true, false]);
  for (const ask of [async () => ({ text: "no" }), async () => { throw { code: "rate_limited" }; }]) {
    const poor = await judge({ ...setting, ask });
    assert.equal(poor.written.by, "skim");
    assert.ok(poor.failed && poor.written.score > 40);
  }
});

function career(style, mark, quarters = 20) {
  const self = createCareer(createCeo(dice, style));
  const seen = [];
  for (let n = 1; n <= quarters; n++) {
    for (let k = 0; k < 6; k++) {
      const score = mark(n, k);
      const work = { key: `${n}-${k}`, title: "Work", area: "finance", n, critical: 1 + (k % 3) };
      if (score === null) self.skip(work);
      else self.record({ ...work, score });
    }
    seen.push(self.closeQuarter(n));
    if (seen.at(-1).fired) break;
  }
  return { self, seen };
}

test("good work is promoted once or twice, honest failure is never dismissed, refusal is", () => {
  for (const style of ["mentor", "coach", "professor", "operator", "showman", "hawk"]) {
    const star = career(style, () => 90);
    assert.equal(star.self.state.promotions.length, 2, style);
    assert.ok(star.self.state.promotions[0].n >= 5 && star.self.state.promotions[1].n >= 11);
    const middling = career(style, (n, k) => 45 + k * 6);
    assert.equal(middling.self.state.promotions.length, 0, style);
    const hopeless = career(style, () => 15);
    assert.ok(!hopeless.seen.some((o) => o.fired || o.warning), "trying badly isn't refusing");
    const idle = career(style, () => null);
    assert.ok(idle.seen.at(-1).fired && idle.seen.length === 3, "two warnings, then the door");
  }
  const decent = career("mentor", (n, k) => 68 + ((k * 7 + n) % 5) * 4);
  assert.ok(decent.self.state.promotions.length >= 1);
});

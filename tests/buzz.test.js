// Run with:  node --test
// The talk of the office, and who is heavily built.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["relations", "repute", "people", "nature", "buzz", "looks"]) require(`../src/${name}.js`);
const { createBuzz, createPeople, sayBuzz, lookOf } = globalThis;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

test("big news is on everybody's lips, and then it isn't", () => {
  let month = 5;
  const state = {};
  const buzz = createBuzz(state, () => month);
  buzz.stir({ key: "a", text: "A thing happened.", heat: 1 });
  buzz.stir({ key: "b", text: "The apprentice has been told off.", heat: 2, you: true });
  buzz.stir({ key: "c", text: "Ruth has left.", heat: 3, about: [7] });
  assert.equal(buzz.going().length, 3);
  assert.ok(!buzz.heardBy({ id: 7 }).some((t) => t.key === "c"), "nobody gossips about themselves");
  month = 6;
  assert.deepEqual(buzz.going().map((t) => t.key), ["c", "b"]);
  month = 9;
  assert.equal(buzz.going().length, 0);
  assert.equal(createBuzz(JSON.parse(JSON.stringify(state)), () => 5).going().length, 3, "it survives being saved");
});

test("what is about the player comes up most, and mostly from gossips. Each says it once", () => {
  const { people } = createPeople(seededRandom(4));
  const times = (you, traits) => {
    let n = 0;
    const random = seededRandom(9);
    for (let k = 0; k < 400; k++) {
      const buzz = createBuzz({}, () => 1);
      buzz.stir({ key: "x", text: "The apprentice did it.", heat: 3, you });
      n += Boolean(buzz.burning({ ...people[5], busyness: 40, traits: { ...people[5].traits, gossip: 50, extraversion: 50, ...traits } }, random));
    }
    return n / 400;
  };
  const [mine, others, gossip, quiet] = [times(true), times(false), times(true, { gossip: 90, extraversion: 80 }), times(true, { gossip: 10, extraversion: 20 })];
  assert.ok(mine > others * 1.5 && gossip > mine && mine > quiet * 1.4, `${mine} ${others} ${gossip} ${quiet}`);
  const buzz = createBuzz({}, () => 1);
  const topic = buzz.stir({ key: "x", text: "The apprentice did it.", heat: 3, you: true });
  buzz.raised(people[5], topic);
  assert.equal(buzz.burning(people[5], () => 0), null);
});

test("a complaint gets out once a boss has dealt with it, and again when the CEO decides", () => {
  const buzz = createBuzz({}, () => 1);
  const file = { kind: "leering", by: { id: 3, name: "Ruth Sutton" }, status: "open", outcome: null };
  buzz.follow([file]);
  assert.equal(buzz.going().length, 0);
  file.status = "heard";
  buzz.follow([file]);
  buzz.follow([file]);
  assert.equal(buzz.going().length, 1);
  file.outcome = "let_off";
  buzz.follow([file]);
  const [topic] = buzz.going();
  assert.ok(buzz.going().length === 1 && topic.doubt && topic.you);
  for (const neuroticism of [20, 90]) {
    const said = sayBuzz({ traits: { neuroticism, agreeableness: 50 } }, topic);
    assert.ok(!/apprentice|\{/.test(said) && /[Yy]ou were accused of leering at Ruth Sutton/.test(said), said);
  }
});

test("about 15% are heavily built, rather more of them old, and it costs them 10 in looks", () => {
  const by = { young: [0, 0], "middle-aged": [0, 0], old: [0, 0] };
  const beauty = { true: [], false: [] };
  for (let seed = 1; seed <= 150; seed++) {
    const crew = createPeople(seededRandom(seed));
    assert.equal(crew.people.filter((p) => p.heavy).length, 7);
    for (const p of crew.people) {
      by[p.age][0]++;
      by[p.age][1] += p.heavy;
      if (p.age === "middle-aged" && !p.job.senior && p.sex === "man") beauty[p.heavy].push(p.traits.beauty);
    }
    const [p] = crew.people.filter((q) => q.heavy);
    const look = lookOf(p, seededRandom(1));
    assert.ok(look.heavy && look.features[0] === "heavy");
  }
  const share = (age) => by[age][1] / by[age][0];
  assert.ok(share("old") > share("middle-aged") && share("middle-aged") > share("young") && share("young") > 0.04, JSON.stringify(by));
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  assert.ok(Math.abs(mean(beauty.false) - mean(beauty.true) - 10) < 2.5, `${mean(beauty.false)} against ${mean(beauty.true)}`);
  // Newcomers too.
  const crew = createPeople(seededRandom(2));
  let heavy = 0;
  for (let k = 0; k < 600; k++) heavy += crew.replace(crew.people[4 + (k % 30)], seededRandom(k + 50)).heavy;
  assert.ok(heavy > 50 && heavy < 140, `${heavy} of 600`);
});

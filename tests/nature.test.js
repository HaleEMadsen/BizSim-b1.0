// Run with:  node --test
// Whether traits show in what people write, say in meetings, tell the player and do about it after.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
const lists = require("node:fs").readFileSync(require("node:path").join(__dirname, "run.test.js"), "utf8");
// The same files as a whole run needs.
for (const [, list, dir] of lists.matchAll(/for \(const name of (\[[^\]]+\])\) require\(`\.\.\/src\/(library\/)?\$\{name\}\.js`\)/g)) for (const name of JSON.parse(list)) require(`../src/${dir ?? ""}${name}.js`);
const { Nature, TRAITS, createDice, createRandom, createRun, createPeople, createCompany, createDealings, seedFrom } = globalThis;

const plain = Object.fromEntries(TRAITS.map((trait) => [trait, 50]));
const someone = (traits, rest = {}) => ({ id: 1, name: "Ada Marsh", first: "Ada", sex: "man", regard: 0, job: { title: "Controller", rank: 2 }, ...rest, traits: { ...plain, ...traits } });
const dice = (word) => createDice(createRandom(seedFrom(7, word)));
const many = (n, make) => Array.from({ length: n }, (_, k) => make(dice(`x${k}`), k));
const bad = /undefined|NaN|null|\[object|\{\w+\}/;

function start({ seed = 1, saved, track } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook: "base" });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  return createRun({ seed, crew, company, saved, track });
}

test("the same news reads differently from different people, and is never lost", () => {
  const text = "The books are shut.\n\nAda";
  const from = (traits, rest) => many(60, (d) => Nature.mail(someone(traits, rest), text, d));
  for (const [trait, value] of TRAITS.filter((t) => t !== "beauty").flatMap((t) => [[t, 10], [t, 90]])) for (const mail of from({ [trait]: value })) {
    assert.ok(mail.includes("The books are shut."), mail);
    assert.ok(!bad.test(mail), mail);
    assert.ok(mail.split("\n\n").filter((x) => /^ada$/i.test(x)).length <= 1, "signed once");
  }
  const length = (list) => list.reduce((sum, mail) => sum + mail.length, 0) / list.length;
  assert.ok(length(from({ extraversion: 92 })) > length(from({ extraversion: 8 })) + 20, "the quiet write less");
  assert.ok(from({ agreeableness: 95 }, { regard: -50 }).every((mail) => /That's all\.|Nothing further\./.test(mail)), "nobody is warm to somebody they can't stand");
  for (const mail of many(40, (d) => Nature.mail(someone({ extraversion: 95, agreeableness: 90 }), text, d, { grave: true }))) assert.equal(mail, "The books are shut.\n\nAda");
});

test("help depends on who's giving it, and nobody makes anything up", () => {
  const view = "The price is small. The real cost is joining the two systems.";
  const how = (traits, rest = {}, more = {}) => many(400, (d) => Nature.counsel(someone(traits, rest), view, d, more));
  const share = (list, kind) => list.filter((x) => x.how === kind).length / list.length;
  assert.equal(share(how({}, { regard: 20 }), "full"), 1);
  assert.ok(share(how({ openness: 8, agreeableness: 12 }), "held") > 0.4);
  assert.ok(share(how({ openness: 8, agreeableness: 12 }, { regard: 60 }), "held") < 0.15, "they open up to somebody they like");
  assert.equal(share(how({ openness: 8, agreeableness: 12, integrity: 5 }, {}, { again: true }), "held"), 0, "asking twice is enough");
  assert.ok(share(how({ competence: 8 }), "vague") > 0.5);
  const sly = how({ integrity: 5 });
  assert.ok(share(sly, "shaded") > 0.4);
  for (const x of sly.filter((y) => y.how === "shaded")) assert.equal(`${x.text} ${x.left}`, view);
  const loose = how({ gossip: 95 }, {}, { other: { name: "Bo Tate", text: "Never." } });
  assert.ok(loose.some((x) => x.text.includes("Bo Tate")));
  assert.ok(how({ gossip: 10 }, {}, { other: { name: "Bo Tate", text: "Never." } }).every((x) => !x.text.includes("Bo Tate")));
});

test("the kind put up with more from the player than the touchy do", () => {
  assert.ok(Nature.breaking(someone({ agreeableness: 90 })) < Nature.breaking(someone({})));
  assert.ok(Nature.breaking(someone({ agreeableness: 10, neuroticism: 90 })) > -15);
});

test("in a meeting the quarrelsome break in, the quiet are drawn out, and no report is lost", () => {
  const crew = { isEnemy: () => false, isAlly: () => false };
  const chair = someone({}, { id: 9, first: "Zed" });
  const text = "Revenue was $6.16M. Costs were not.";
  const meet = (others, first = {}) => many(200, (d) => {
    const seats = [someone(first, { id: 1 }), someone(others, { id: 2, first: "Bo" }), someone(others, { id: 3, first: "Cy" })];
    return Nature.round([{ who: 9, text: "Begin." }, { who: 1, text }], { seats, chair, crew, d });
  });
  const breaks = (list) => list.filter((lines) => lines.some((l) => l.who === 2 || l.who === 3)).length;
  const [rough, soft] = [meet({ agreeableness: 5, extraversion: 85 }), meet({})];
  assert.equal(breaks(soft), 0);
  assert.ok(breaks(rough) > 70, `${breaks(rough)}`);
  assert.ok(breaks(meet({ agreeableness: 5, extraversion: 85 }, { beauty: 95 })) < breaks(rough), "the good-looking are let finish");
  const shy = meet({}, { extraversion: 10 });
  assert.ok(shy.filter((lines) => lines.filter((l) => l.who === 9).length > 1).length > 80);
  for (const lines of [...rough, ...shy]) {
    const said = lines.filter((l) => l.who === 1).map((l) => l.text).join(" ");
    for (const part of ["Revenue was $6.16M.", "Costs were not."]) assert.ok(said.includes(part), said);
    for (const l of lines) assert.ok(!bad.test(l.text), l.text);
  }
});

test("asked again, somebody who held back tells the rest, and it's noted once", () => {
  let found = 0;
  for (let seed = 1; seed < 40 && !found; seed++) {
    const run = start({ seed });
    run.begin();
    for (const p of run.crew.people) if (p.job.rank === 3) Object.assign(p.traits, { openness: 3, agreeableness: 5, extraversion: 10, integrity: 60 });
    for (const p of run.crew.people) for (const topic of run.topics(p)) {
      if (topic.how !== "held") continue;
      found++;
      run.hear(p, topic, "words");
      const again = run.topics(p).find((x) => x.key === topic.key);
      assert.equal(again.heard, false);
      assert.notEqual(again.how, "held");
      run.hear(p, again, "more words");
      const notes = run.state.work[topic.key].notes.filter((note) => note.who === p.id);
      assert.equal(notes.length, 1);
      assert.equal(notes[0].say, "more words");
      assert.equal(run.topics(p).find((x) => x.key === topic.key).heard, true);
    }
  }
  assert.ok(found, "somebody held back");
});

test("credit goes where people's honesty sends it", () => {
  const give = (traits, score, others = []) => {
    const run = start({ seed: 3 });
    run.begin();
    const heads = run.crew.people.filter((p) => p.job.rank === 3);
    const cast = [traits, ...others].map((t, k) => Object.assign(heads[k], { regard: 0, traits: { ...plain, ...t } }));
    const posts = [];
    const thoughts = [];
    const lent = { crew: { ...run.crew, think: (p, by) => thoughts.push([p, by]) }, boss: run.boss, career: { state: { trust: 50 } }, roll: () => ({ ...dice("a"), chance: (x) => x > 0.3 }), month: () => 4, buzz: { stir: (x) => posts.push(x) }, post: (x) => x };
    const dealings = createDealings({}, lent);
    const work = { key: "k", title: "The lease", result: { score }, notes: cast.map((p) => ({ who: p.id, name: p.name })) };
    dealings.handed(work);
    return { due: dealings.state.due.map((x) => x.kind), trust: lent.career.state.trust, letter: dealings.month(6), work };
  };
  assert.deepEqual(give({ integrity: 90 }, 90).due, ["credit"]);
  assert.ok(give({ integrity: 90 }, 90).trust > 50);
  assert.ok(give({ integrity: 3 }, 90).trust < 50, "a thief costs you a little");
  const saved = give({ integrity: 3 }, 90, [{ integrity: 80 }]);
  assert.deepEqual(saved.due, ["righted"]);
  assert.equal(saved.trust, 50, "unless somebody honest was asked as well");
  assert.deepEqual(give({ agreeableness: 5 }, 20).due, ["cross"]);
  assert.deepEqual(give({ agreeableness: 90 }, 20).due, ["kind"]);
  assert.ok(!bad.test(saved.letter.text), saved.letter.text);
});

test("a save from before any of this still opens and plays on", () => {
  const run = start({ seed: 5 });
  run.begin();
  const old = run.save();
  delete old.dealings;
  for (const scribe of Object.values(old.scribes ?? {})) delete scribe.marks;
  const back = start({ seed: 5, saved: old });
  assert.deepEqual(back.state.dealings.due, []);
  back.endMonth();
  assert.ok(back.goOn());
  assert.equal(back.boss.traits.neuroticism, run.boss.traits.neuroticism, "opening a save doesn't bend the CEO twice");
});

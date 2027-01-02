// Crises, being managed out (by you, and of you) and reading the room, all by rule.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "epilogue", "verdict"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, finalVerdict, CRISES, CRISIS_TURNS, CRISIS_CALLS, CRISIS_AMENDS, EASINGS, EASING_ASKS, EASING_COURSES, SIGNS, SIGN_REPLIES, UNDERCURRENTS, READING_ASKS, GLOSSARY, JOBS } = globalThis;
const { crisis, drama, after } = require("./play.js");

const bad = /undefined|NaN|null|\[object|Infinity/;
const clean = (text, where) => assert.ok(text && !bad.test(text), `${where}: ${text}`);
function start(seed = 5, saved = null, outlook = ["bull", "base", "bear"][seed % 3]) {
  const company = createCompany();
  company.open({ role: "apprentice", mentor: "ceo", outlook });
  const run = createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved });
  if (!saved) run.begin();
  return run;
}
/** A whole career. `mark` is how good each ordinary piece of work is, from 0 to 100. */
async function play(run, { mark = () => 70, well = () => true, each = () => {}, until = 60 } = {}) {
  while (run.state.month <= until) {
    await drama(run, well(run));
    for (const w of run.open()) {
      run.career.record({ key: w.key, title: w.title, area: w.area, score: mark(run), critical: w.critical, n: run.quarter() });
      Object.assign(w, { status: "done", answer: { text: "" }, done: run.state.month, result: { score: 60, parts: [], written: { score: 60 } } });
    }
    each(run);
    if (run.endMonth().meeting) {
      run.meeting();
      await after(run, well(run));
      await run.closeQuarter();
    }
    if (!run.goOn()) return run;
    if (run.sidelined.due()) {
      run.sidelined.talk().lines.forEach((l) => clean(l.text, "the talk"));
      if (run.leave("bargain").over) return run;
    }
  }
  return run;
}
/** Put one crisis in front of the player now. */
function stage(run, id) {
  Object.assign(run.state.crises, { waiting: { id, m: run.state.month, after: 1 }, now: null });
  assert.equal(run.tick(5), "breaks");
  return run.crises.view();
}

test("the crises are whole: known people, defined terms, and one best way at each turn", () => {
  const titles = new Set(JOBS.map((j) => j.title));
  const picks = [];
  for (const c of CRISES) {
    for (const term of c.teach) assert.ok(GLOSSARY[term], `${c.id}: ${term}`);
    for (const f of c.facts) {
      if (f.ask) assert.ok(titles.has(f.ask), `${c.id}: ${f.ask}`);
      if (!f.right) assert.ok(f.ask && f.bites && f.truth, `${c.id}/${f.id} is wrong, so it can be found out, and it bites`);
    }
    assert.ok(c.facts.some((f) => !f.right), `${c.id}: something is wrong at first`);
    picks.push([c.id, c.move.pick], [c.id, c.after.pick]);
  }
  picks.push(...CRISIS_TURNS.map((t) => [t.id, t.pick]), ...CRISIS_CALLS.map((t) => [t.id, t.pick]), ["amends", CRISIS_AMENDS]);
  let longest = 0;
  for (const [id, pick] of picks) {
    assert.equal(pick.filter((p) => p[1] === 3).length, 1, id);
    for (const [text, , why] of pick) assert.ok(text && why, id);
    if (pick.every((p) => p[0].length <= pick.find((q) => q[1] === 3)[0].length)) longest++;
  }
  assert.ok(longest < picks.length * 0.4, `${longest} of ${picks.length} can be told by their length`);
});

test("every crisis can be got through, well and badly, and it matters which", async () => {
  for (const c of CRISES) {
    const scores = [];
    for (const well of [true, false]) {
      const run = start(40 + CRISES.indexOf(c));
      const page = stage(run, c.id);
      clean(page.brief, c.id);
      page.facts.forEach((f) => clean(f.text, c.id));
      const result = await crisis(run, well);
      for (const text of [result.cause, result.ceo, ...result.facts.flatMap((f) => [f.first, f.truth, f.note]), ...result.echo.map((e) => e[1]), ...result.bites, ...result.picks.map((p) => p.why)]) clean(text, c.id);
      scores.push(result.score);
      assert.equal(result.bites.length > 0, !well, `${c.id}: only what's false comes back`);
      assert.equal(run.crises.active(), false);
    }
    assert.ok(scores[0] >= 70 && scores[1] < 35, `${c.id}: ${scores}`);
  }
});

test("finding out takes time, ringing takes longer, and a reporter doesn't wait for ever", async () => {
  const run = start(8);
  stage(run, "bucket");
  assert.equal(run.endMonth().crisis, true, "nobody goes home in the middle of it");
  const open = run.crises.view().facts.filter((f) => f.ask);
  run.crises.learn(open[0].id, "ask");
  const walked = run.crises.view().clock;
  run.crises.learn(open[1].id, "ring");
  assert.ok(run.crises.view().clock - walked > walked);
  assert.equal(run.crises.learn(open[1].id, "ring"), false, "not twice");
  const { now } = run.state.crises;
  Object.assign(now, { steps: ["call", "after"], step: 0, ringing: 75, marks: { truth: 1, words: 1, speed: 1 }, weighed: [] });
  assert.equal(run.tick(100), null, "it doesn't ring while nobody's looking");
  run.crises.watching(true);
  assert.equal(run.tick(100), "missed");
  assert.equal(now.picks.at(-1).points, 0);
});

test("a crisis survives being saved in the middle of it", async () => {
  const run = start(9);
  stage(run, "backup");
  run.crises.choose(0);
  const again = start(9, JSON.parse(JSON.stringify(run.save())));
  assert.deepEqual(again.crises.view(), run.crises.view());
  assert.ok((await crisis(again)).score > 0);
});

test("easing out reads as English whoever is in it, and each reason has its own best course", () => {
  assert.ok(new Set(EASINGS.map((e) => e.courses.indexOf(3))).size > 1);
  const people = start(3).crew.people;
  const r = { a: people[1], b: people[9], h: people[5], w: people[11], other: people[2], boss: people[0], n: {} };
  for (const e of EASINGS) {
    assert.equal(e.courses.filter((x) => x === 3).length, 1, e.id);
    for (const [id] of EASING_COURSES) for (const chance of [true, false]) {
      const [text, leaves] = e.ends[id](r, { chance: () => chance });
      clean(text, `${e.id}/${id}`);
      assert.equal(typeof leaves, "boolean");
    }
    for (const text of [e.mine(r), e.file(r), e.beside(r, true), e.beside(r, false), e.truth(r)]) clean(text, e.id);
  }
  for (const ask of EASING_ASKS) clean(ask(r), "ask");
  for (const [, text] of EASING_COURSES) clean(text(r), "course");
  for (const s of SIGNS) [s.text(r), s.fair, s.real].forEach((text) => clean(text, s.id));
  assert.ok(SIGN_REPLIES.length === 4);
});

test("undercurrents: lines, a truth, and somebody to have noticed", () => {
  const { crew } = start(3);
  const heads = crew.people.filter((p) => p.job.rank === 3);
  const d = globalThis.createDice(createRandom(3));
  for (const u of UNDERCURRENTS) for (let k = 0; k < 40; k++) {
    const cast = u.cast(heads, d, crew);
    assert.equal(new Set(Object.values(cast)).size, u.roles.length, `${u.id}: different people`);
    for (const script of u.lines) for (const [who, text] of script) { assert.ok(cast[who]); clean(text(cast), u.id); }
    clean(u.truth(cast), u.id);
  }
  assert.ok(READING_ASKS.length > 2);
});

test("a private opinion is remembered, and sometimes it gets out", async () => {
  let [asked, leaked, good, bad_] = [0, 0, [], []];
  for (let seed = 0; seed < 16; seed++) {
    const right = seed % 2 === 0;
    const run = start(300 + seed);
    await play(run, { well: () => right, mark: () => 72 });
    for (const item of run.state.reading.list) {
      asked++;
      leaked += item.leaks ? 1 : 0;
      if (item.result) (right ? good : bad_).push(item.result.score);
    }
    for (const { reading, text } of run.state.mail) if (reading !== undefined) clean(text, "reading", "numbers");
  }
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  console.log(`${(asked / 16).toFixed(1)} private questions a run, ${leaked} of ${asked} got out; right ${Math.round(mean(good))}, wrong ${Math.round(mean(bad_))}`);
  assert.ok(asked / 16 > 4 && asked / 16 < 9);
  assert.ok(leaked > 0 && leaked < asked * 0.45);
  assert.ok(mean(good) > mean(bad_) + 35);
});

test("over many careers: a few crises, a favour or two, and few are eased out themselves", async () => {
  const tally = { crises: [], favours: [], signs: [] };
  const eased = { good: 0, decent: 0, poor: 0 };
  const out = { good: 0, decent: 0, poor: 0 };
  const kinds = { good: () => 84, decent: () => 66, poor: () => 38 };
  const N = 40;
  for (const [kind, mark] of Object.entries(kinds)) for (let seed = 0; seed < N; seed++) {
    const run = start(1000 + seed);
    const d = globalThis.createDice(createRandom(seed));
    await play(run, { mark: () => mark() + d.int(-12, 12), well: () => kind !== "poor" });
    if (run.state.sidelined.was) eased[kind]++;
    if (run.state.parting) out[kind]++;
    if (run.state.parting) assert.equal(run.state.phase, "fired");
    if (kind === "decent" && !run.state.parting) {
      tally.crises.push(run.state.crises.past.length);
      tally.favours.push(run.state.sidelined.cases.length);
      tally.signs.push(run.state.sidelined.signs.filter((s) => !s.real).length);
    }
    for (const item of run.state.mail) clean(`${item.subject} ${item.text}`, item.kind);
  }
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  console.log(`crises ${mean(tally.crises).toFixed(1)} (${Math.min(...tally.crises)} to ${Math.max(...tally.crises)}), favours ${mean(tally.favours).toFixed(1)}, harmless signs ${mean(tally.signs).toFixed(1)}, being eased out begins in: ${Object.entries(eased).map(([k, x]) => `${k} ${x} of ${N}, and it ends ${out[k]}`).join(", ")}`);
  assert.ok(mean(tally.crises) > 2 && mean(tally.crises) < 4 && Math.max(...tally.crises) <= 4);
  assert.ok(mean(tally.favours) > 0.8 && mean(tally.favours) <= 2);
  assert.ok(eased.good <= N * 0.15 && eased.decent <= N * 0.3 && eased.poor > eased.decent && out.poor > out.good && out.decent <= N * 0.15);
});

/** Somebody has decided that the player has to go. */
function ease(run, cause) {
  const by = cause === "rival" ? run.headOf("coo") : run.boss;
  run.state.sidelined.was = true;
  run.state.sidelined.self = { cause, by: by.id, name: by.name, m0: run.state.month, heat: 5, notes: 0, seen: [], stage: "signs" };
}
test("the signs come first, good work and a word with the CEO turn it round, and bad work doesn't", async () => {
  const ends = { good: [], bad: [] };
  for (let seed = 0; seed < 14; seed++) for (const how of ["good", "bad"]) {
    const run = start(500 + seed);
    ease(run, seed % 2 ? "rival" : "slump");
    const began = run.state.month;
    await play(run, {
      until: began + 10, mark: () => (how === "good" ? 88 : 30), well: () => how === "good",
      each: (r) => {
        for (const s of r.state.sidelined.signs) if (!s.reply) clean(r.sidelined.respond(s.k, how === "good" ? "show" : "accuse"), "a reply");
      },
    });
    const end = run.state.sidelined.ends[0];
    ends[how].push(end?.how ?? "nothing");
    if (end?.how === "out") {
      assert.ok(end.signs.length >= 2, "never without warning");
      assert.ok(end.m - began >= 5);
    }
  }
  console.log(`good: ${ends.good.join(" ")}\nbad: ${ends.bad.join(" ")}`);
  assert.ok(ends.good.filter((x) => x === "thaw").length >= 11);
  assert.ok(ends.bad.filter((x) => x === "out").length >= 9);
});

test("dates on paper keep some people in their jobs, and leaving has its own verdict", async () => {
  const stay = (notes) => {
    let stayed = 0;
    for (let seed = 0; seed < 60; seed++) {
      const run = start(700 + seed);
      ease(run, "rival");
      Object.assign(run.state.sidelined.self, { stage: "talk", notes });
      const out = run.leave("contest");
      stayed += out.over ? 0 : 1;
      out.lines.forEach((l) => clean(l.text, "the end of the talk"));
    }
    return stayed;
  };
  const [without, with_] = [stay(0), stay(4)];
  console.log(`refusing works ${without} times in 60 without a record, and ${with_} with one`);
  assert.ok(with_ > without + 12 && with_ < 55);
  const run = start(3);
  ease(run, "slump");
  run.state.sidelined.self.stage = "talk";
  assert.ok(run.leave("bargain").terms.weeks > 8);
  assert.equal(run.goOn(), null);
  const { data } = await finalVerdict(run);
  assert.equal(data.rank, "Parted by mutual consent");
  assert.ok(data.parting.signs.every((s) => s.meant));
});

test("Claude is asked properly, and isn't told to give anything away", async () => {
  const prompts = [];
  const company = createCompany();
  company.open({ role: "apprentice", mentor: "ceo", outlook: "base" });
  const run = createRun({ seed: 77, crew: createPeople(createRandom(77)), company, ask: () => async ([{ content }]) => { prompts.push(typeof content === "string" ? content : JSON.stringify(content)); return { text: '{"score": 71, "remark": "Shorter, and it would be perfect.", "strong": "The first line.", "better": "The last one.", "found": []}' }; } });
  run.begin();
  stage(run, "phished");
  const result = await crisis(run);
  assert.equal(result.written.by, "claude");
  assert.match(prompts.at(-1), /stated? as certain/);
  run.state.pacing.events.push({ n: 1, m: 1, kind: "sidelining" });
  run.sidelined.plan(1);
  await run.sidelined.answer(0, 1, "Let's say it to their face, because it will come out later.");
  const { a } = run.state.sidelined.cases[0].cast;
  assert.ok(prompts.at(-1).includes(a.name));
  for (const text of prompts) clean(text, "a prompt");
});

// Trouble, the paper trail and promises, by rule: no Claude here.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, weighNote, MOMENTS, SIDES, PRESSURE, GLOSSARY } = globalThis;

const { drama } = require("./play.js");
const bad = /undefined|NaN|\[object|Infinity/;
const GOOD = (first) => `This morning by the printer ${first} said "I'd be careful if I were you". I said that I didn't know what they meant, and left. Nobody else was there.`;
const PROSE = "I spoke to both, and to a witness nearby. We can't know who is right, so treat them the same, put it in writing, keep it quiet, and make sure that nobody is punished for speaking up.";
function start(seed = 5, outlook = "bull", saved = null) {
  const company = createCompany();
  company.open({ role: "apprentice", mentor: "ceo", outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const run = createRun({ seed, crew, company, ask: () => null, saved });
  if (!saved) run.begin();
  return run;
}
/** On to a month. `note` writes something after each moment, and `answers` are for the lawyer. */
async function until(run, month, { note = null, answers = null, way = "refuse", pick = null } = {}) {
  while (run.state.month < month) {
    const now = run.trouble.pending();
    if (now) {
      assert.doesNotMatch(JSON.stringify(run.trouble.scene(now)), bad);
      run.trouble.answer(now, now.kind === "pressure" ? { way } : { text: "I don't know what you mean." });
      if (note) run.trail.add({ kind: note.kind ?? "self", who: now.who, event: run.trouble.list.indexOf(now), text: note.text(now.first) });
    }
    for (const item of run.trouble.called()) if (answers) {
      assert.doesNotMatch(JSON.stringify(run.trouble.interview(item)), bad);
      const out = await run.trouble.rule(item, answers(item));
      assert.doesNotMatch(JSON.stringify(out), bad);
    }
    for (const w of run.open()) {
      const t = run.task(w.key);
      assert.doesNotMatch(t.brief, bad, w.key);
      await run.submit(w.key, { calc: (t.calc ?? []).map((c) => String(c[1])), pick: pick && w.kind === "trouble" ? pick : t.pick?.findIndex((p) => p[1] === 3), text: PROSE });
    }
    await drama(run);
    const { meeting } = run.endMonth();
    if (meeting) {
      await run.speak(run.meeting(), PROSE);
      await run.closeQuarter();
    }
    if (!run.goOn()) return;
  }
}
const FAIR = () => ["First they stopped me, and then they said it. I told them that I didn't understand, and I left.", "I wrote it the same day. I've nothing to add to it.", "No. I don't know why they'd say so, and I can't speak for them.", "Only that I'm not sure what I should have done next. I told nobody."];

test("a note is weighed by its facts, and an insult is seen", () => {
  const good = weighNote(GOOD("Dana"));
  assert.ok(good.has.length >= 4 && !good.loaded && !good.admits);
  assert.equal(weighNote("Dana is a lunatic").loaded, "lunatic");
  assert.ok(weighNote("Delete this. It was my fault.").admits);
  assert.equal(weighNote("").words, 0);
});

test("careers have trouble in them, not too much, and never the same twice", async () => {
  const kinds = {};
  let runs = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const run = start(seed, ["bull", "base", "bear"][seed % 3]);
    await until(run, 99, { note: { text: GOOD }, answers: FAIR });
    runs++;
    const { list } = run.trouble;
    assert.ok(list.length < 13, `${list.length}`);
    for (const item of list) (kinds[item.kind] ??= []).push(item.status);
    assert.equal(new Set(list.map((x) => `${x.kind}-${x.id}`)).size, list.length);
    assert.ok(!list.some((x) => x.status === "called" || x.status === "now"));
    assert.doesNotMatch(JSON.stringify([run.trouble.untold(), run.state.mail.map((x) => x.text), run.buzz.going()]), bad);
    // No month had more than one thing of its own to deal out.
    assert.ok(run.state.pacing.events.length < 36, `${run.state.pacing.events.length}`);
  }
  for (const kind of ["moment", "sides", "pressure", "after"]) assert.ok(kinds[kind]?.length, `${kind} never came up in ${runs} careers`);
  console.log("#", JSON.stringify(Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, v.length / runs]))));
});

/** Each accusation, many times over, handled one way. Returns the share of each outcome. */
async function trials(note, answers, prepare = () => {}) {
  const out = { cleared: 0, open: 0, against: 0 };
  let n = 0;
  for (let seed = 1; seed <= 5; seed++) for (const c of MOMENTS) {
    const run = start(seed * 31 + n);
    const p = run.crew.people.filter((q) => q.job.rank < 4 && !q.remote).sort((a, b) => c.who(b) - c.who(a))[0];
    prepare(run);
    const { list } = run.trouble;
    list.push({ kind: "moment", n: 1, m: 1, id: c.id, title: c.title, who: p.id, name: p.name, first: p.first, near: { id: 0, name: run.person(0).name }, status: "now", erupts: true, due: 2, said: "" });
    const item = list.at(-1);
    run.trouble.answer(item, { text: "I don't know what you mean." });
    if (note) run.trail.add({ who: p.id, event: 0, kind: note.kind ?? "self", text: note.text });
    item.status = "called";
    const result = await run.trouble.rule(item, answers);
    out[result.outcome]++;
    assert.ok(result.text && !bad.test(JSON.stringify(result)));
    n++;
  }
  for (const key of Object.keys(out)) out[key] /= n;
  return out;
}

test("a dated note saves you, a sloppy one doesn't, and an innocent player seldom loses", async () => {
  const good = await trials({ text: GOOD("they") }, FAIR());
  const sent = await trials({ text: GOOD("they"), kind: "sent" }, FAIR());
  const none = await trials(null, FAIR());
  const sloppy = await trials({ text: "They are a complete lunatic and a liar and everyone knows it." }, FAIR());
  const worst = await trials({ text: "They are a lunatic. Delete this, it was my fault." }, ["", "", "", ""], (run) => { for (const p of run.crew.people) p.regard = -30; });
  console.log("#", JSON.stringify({ good, sent, none, sloppy, worst }));
  assert.ok(good.cleared > 0.85, `good ${good.cleared}`);
  assert.ok(sent.cleared >= good.cleared);
  assert.ok(none.cleared < good.cleared && none.against < 0.05, `none ${JSON.stringify(none)}`);
  assert.ok(sloppy.cleared < 0.1, `sloppy ${JSON.stringify(sloppy)}`);
  assert.ok(worst.against < 0.4 && worst.cleared === 0);
});

test("every way of taking the pressure ends somewhere, and paper changes how", async () => {
  for (const way of ["comply", "refuse", "stall", "report"]) for (const written of [false, true]) for (const c of PRESSURE) {
    const run = start(9);
    const p = run.crew.people.find((q) => q.job.rank === 3 && q.job.dept === c.dept);
    const { list } = run.trouble;
    list.push({ kind: "pressure", n: 1, m: 1, id: c.id, title: c.title, who: p.id, name: p.name, first: p.first, status: "now", way: null, due: 2, said: "" });
    assert.doesNotMatch(JSON.stringify(run.trouble.scene(list[0])), bad);
    run.trouble.answer(list[0], { way });
    if (written) run.trail.add({ who: p.id, event: 0, kind: "sent", text: `To confirm what you asked this morning: ${p.first} asked me to change the figure. I said that I'd leave it.` });
    await until(run, 3);
    assert.equal(list[0].status, "done", `${way} ${c.id}`);
    const want = { comply: ["found", "unnoticed"], refuse: ["held"], stall: [written ? "withdrawn" : "elsewhere"], report: [written ? "backed" : "word"] }[way];
    assert.ok(want.includes(list[0].outcome), `${way}: ${list[0].outcome}`);
  }
});

test("two sides: everyone can be asked, and the truth comes later or never", async () => {
  let [known, secret] = [0, 0];
  for (let seed = 1; seed <= 8; seed++) {
    const run = start(seed);
    await until(run, 99, { answers: FAIR, pick: (seed % 5) + 0 });
    for (const item of run.trouble.list.filter((x) => x.kind === "sides")) {
      assert.ok(new Set([item.a.id, item.b.id, item.keeper.id]).size === 3);
      assert.ok(SIDES.find((c) => c.id === item.id).truths.some(([side]) => side === item.truth));
      if (item.status === "known") known++;
      else secret++;
    }
  }
  assert.ok(known > 0 && secret > 0, `${known} known, ${secret} not`);
});

test("clues for a quarrel lead to the people in it", async () => {
  for (let seed = 1; seed < 12; seed++) {
    const run = start(seed);
    for (let m = 2; m < 40; m++) {
      await until(run, m);
      const w = run.open().find((x) => x.key.startsWith("trouble-sides"));
      if (!w) continue;
      const people = run.task(w.key).clues.map(([who]) => run.knower(who));
      assert.equal(new Set(people).size, 4);
      const told = run.topics(people[0]).find((t) => t.key === w.key);
      assert.ok(told.text || told.cold);
      run.hear(people[0], { ...told, text: told.text ?? "x" }, "words");
      assert.equal(run.state.work[w.key].notes.length, 1);
      return;
    }
  }
  assert.fail("no quarrel came up");
});

test("promises are noticed, kept, forgotten and forgiven", async () => {
  const run = start(12);
  const [p, q, r] = run.crew.people.filter((x) => x.job.rank === 1);
  const { trail } = run;
  assert.equal(trail.heard(p, "Hello, how are you?"), null);
  assert.equal(trail.heard(p, "I'll think about it."), null);
  assert.equal(trail.heard(p, "Will you find it?"), null);
  assert.equal(trail.heard(p, "I'll ask you something."), null);
  const made = trail.heard(p, "Right. I'll find out about the parking spaces for you.");
  assert.equal(made.status, "open");
  assert.equal(made.text, "I'll find out about the parking spaces for you.");
  run.state.played += 100;
  const before = p.regard;
  assert.equal(trail.heard(p, "I asked about the parking. They'll paint new lines on Monday."), made);
  assert.equal(made.status, "kept");
  assert.ok(p.regard > before);
  const forgot = trail.heard(q, "I promise I'll talk to your boss about the chair.");
  trail.heard(r, "I'll send you the report.");
  trail.strike(trail.promises.at(-1).id);
  assert.equal(trail.promises.filter((x) => x.to === r.id).length, 0);
  await until(run, 4);
  run.state.played += 100;
  if (q.name === forgot.name) {
    assert.equal(forgot.status, "broken");
    assert.ok(trail.cooled(q));
    trail.heard(q, "I'm sorry. I said I'd talk to your boss about the chair, and I've done it now.");
    assert.equal(forgot.status, "late");
    assert.ok(!trail.cooled(q));
  }
  const again = start(12, "bull", JSON.parse(JSON.stringify(run.save())));
  assert.deepEqual(again.trail.promises, trail.promises);
});

test("more time is a promise too", async () => {
  const run = start(3);
  await until(run, 2);
  const w = run.open()[0];
  w.due = 2;
  for (let k = 0; k < 1; k++) run.trail.promise({ to: run.boss.id, text: "I'll have it done.", due: 3, key: w.key });
  await run.submit(w.key, { text: PROSE, calc: [], pick: 0 });
  assert.equal(run.trail.promises.at(-1).status, "kept");
});

test("every word that trouble teaches is in the glossary", () => {
  for (const term of ["Paper trail", "Hearsay", "Whistleblower", "Due process", "Retaliation", "Constructive feedback"]) assert.ok(GLOSSARY[term], term);
});

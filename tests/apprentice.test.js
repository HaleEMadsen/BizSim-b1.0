// Run with:  node --test
// A whole year as the CFO's apprentice, in all three histories, without a screen or Claude.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "meetings", "journal", "buzz", "pacing", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "podium", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "verdict"]) require(`../src/${name}.js`);
for (const name of ["world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "trade", "concepts", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-office"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, createCalc, FINBOOKS, FINANCE_WORK, FINANCE_INCIDENTS, ONE_ON_ONES, CFO_STYLES, GLOSSARY, JOBS, AREAS, CONCEPTS, skillsOf } = globalThis;

const { presentations } = require("./play.js");

const bad = /undefined|NaN|null|\[object|Infinity|\{boss\}/;
const CASES = [["bear", 5], ["base", 6], ["bull", 7], ["base", 81], ["bull", 82]];

function start({ seed = 1, outlook = "base", seen = [], ask, saved, track = "cfo" } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track, outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  return createRun({ seed, crew, company, ask, seen, saved, track });
}

/** A piece of work done as the CFO would do it, or badly. */
function answer(run, key, well) {
  const t = run.task(key);
  const value = (v) => (typeof v === "function" ? v(t.x) : v);
  let paper = null;
  if (t.book && well) {
    const book = FINBOOKS[t.book].book(t.x, { ...run.who(), development: run.holder("Corporate Development Lead")?.name });
    const edits = FINBOOKS[t.book].solve(t.x);
    paper = { title: book.title, kind: "sheet", url: null, grid: createCalc(book.sheets, edits).grid(book.hand), text: "", edits, live: (more) => createCalc(book.sheets, { ...edits, ...more }).grid(book.hand) };
  }
  if (!well) return { calc: (t.calc || []).map(() => "-7777"), pick: t.pick?.findIndex((p) => p[1] < 2) ?? null, text: "Dunno, sorry about that really", spot: [], split: [] };
  return { paper, calc: (t.calc || []).map(([, v]) => String(value(v))), pick: t.pick?.findIndex((p) => p[1] === 3) ?? null, rank: t.rank?.items, spot: t.spot?.rows.map(([, wrong]) => Boolean(wrong)) ?? [], split: t.split?.buckets.map(([, low, high]) => String((low + high) / 2)) ?? [], text: `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(" ")}` };
}

async function year(run, { well = true, each = async () => {} } = {}) {
  const months = [run.state.month ? null : run.begin()].filter(Boolean);
  const report = { notes: [], ways: 0, talks: 0, promotions: [], lines: [] };
  while (true) {
    assert.equal(run.state.moment ?? null, null);
    const item = run.finance.pending();
    if (item) {
      const s = run.finance.incident(item);
      for (const text of [s.seen, ...s.lines]) assert.ok(text && !bad.test(text), `${s.id}: ${text}`);
      const best = s.ways.findIndex((w) => w[1] === (well ? 3 : 0));
      const out = run.finance.settle(item, best < 0 ? 0 : best);
      assert.ok(out.lesson && out.after);
      report.ways++;
    }
    while (run.finance.waiting().length && well) {
      const [one] = run.finance.waiting();
      const talk = run.finance.begin(one);
      for (const line of [...talk.lines, talk.ask]) assert.ok(line && !bad.test(line), line);
      const said = await run.finance.answer(one, "Because cash and profit part company, and the customers pay late.");
      assert.ok(said.say && said.view && !bad.test(said.view));
      assert.ok((await run.finance.question(one, "What is a covenant?")).say);
      run.finance.close(one);
      report.talks++;
    }
    for (const work of run.open()) {
      const t = run.task(work.key);
      for (const part of ["title", "brief", "ceo", "example", "hint", "master"]) assert.ok(t[part] && !bad.test(t[part]), `${work.key} ${part}: ${t[part]}`);
      await run.submit(work.key, answer(run, work.key, well));
    }
    await presentations(run, well);
    await each(run);
    const { meeting } = run.endMonth();
    if (meeting) {
      const plan = run.meeting();
      for (const line of [...plan.lines, plan.question]) {
        assert.ok(line.text && !bad.test(line.text), line.text);
        assert.ok(run.person(line.who ?? line.by), "somebody says it");
      }
      report.lines.push(plan);
      await run.speak(plan, well ? "Cash, because it falls behind the profit when customers pay late, and the forecast shows the week it runs short." : "");
      const words = await run.closeQuarter();
      assert.ok(words.note && !bad.test(words.note), words.note);
      report.notes.push(words);
      if (words.promotion) report.promotions.push(words.promotion.title);
      if (words.fired) return { ...report, months };
    }
    const next = run.goOn();
    if (!next) return { ...report, months };
    months.push(next);
  }
}

test("a good year ends with everything handed in and the run waiting for the next stage", async () => {
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const { months, talks, ways, notes } = await year(run);
    const label = `${outlook} ${seed}`;
    assert.equal(months.length, 12, label);
    assert.equal(run.state.phase, "paused", label);
    assert.equal(run.state.track, "cfo");
    assert.equal(run.boss.job.title, "Chief Financial Officer");
    assert.ok(CFO_STYLES[run.ceo.style]);
    assert.equal(talks, ONE_ON_ONES.length, label);
    assert.ok(ways >= 4, `${label}: ${ways} incidents`);
    assert.equal(notes.at(-1).review !== null, true, label);
    const works = Object.values(run.state.work);
    const big = works.filter((w) => FINANCE_WORK.find((t) => t.id === w.id).book);
    assert.equal(big.length, 4, label);
    assert.ok(works.length >= 13 && works.length <= 15, `${label}: ${works.length} pieces`);
    assert.equal(new Set(works.map((w) => w.id)).size, works.length, "nothing twice");
    assert.ok(works.every((w) => w.kind === "fin" && AREAS[w.area]));
    assert.ok(run.career.form() > 80, `${label}: ${run.career.form()}`);
    // Nothing of the CEO's apprentice turns up.
    assert.equal(run.hard.list.length + run.chairing.list.length + run.trouble.list.length, 0, label);
    assert.equal(run.state.surprise ?? null, null);
    assert.equal(run.analyst.me() ?? null, null);
  }
});

test("a good associate is promoted at the end of the year, and a hopeless one isn't", async () => {
  for (const [outlook, seed] of CASES) {
    const good = await year(start({ seed, outlook }));
    assert.deepEqual(good.promotions, ["FP&A Manager"], `${outlook} ${seed}`);
    const poor = await year(start({ seed, outlook }), { well: false });
    assert.deepEqual(poor.promotions, [], `${outlook} ${seed}`);
  }
});

test("a second go counts for part of what it gained, and the answer waits until then", async () => {
  const run = start({ seed: 9 });
  run.begin();
  const [work] = run.open();
  await run.submit(work.key, answer(run, work.key, false));
  assert.equal(run.sealed(work.key), true);
  assert.equal(run.mayRedo(work.key), true);
  const { score, raw } = run.state.work[work.key].result;
  const { trust } = run.career.state;
  assert.equal(run.redo(work.key), true);
  assert.equal(run.state.work[work.key].status, "open");
  const after = await run.submit(work.key, answer(run, work.key, true));
  assert.equal(after.score, Math.round(score + (after.raw - raw) * 0.6));
  assert.ok(after.score > score && after.score < after.raw);
  assert.ok(run.career.state.trust > trust);
  assert.equal(run.sealed(work.key), false);
  assert.equal(run.mayRedo(work.key), false);
  assert.equal(run.career.state.results.filter((r) => r.key === work.key).length, 1);
});

test("a second go that's never finished leaves the first as it was, and the month opens every answer", async () => {
  const run = start({ seed: 10 });
  run.begin();
  const [one, two] = run.open();
  await run.submit(one.key, answer(run, one.key, false));
  const first = structuredClone(run.state.work[one.key].result);
  run.redo(one.key);
  if (two) await run.submit(two.key, answer(run, two.key, false));
  const again = start({ seed: 10, saved: JSON.parse(JSON.stringify(run.save())) });
  for (const r of [run, again]) {
    r.endMonth();
    assert.deepEqual({ ...r.state.work[one.key].result, echo: null }, { ...first, echo: null });
    assert.equal(r.state.work[one.key].status, "done");
    assert.equal(r.sealed(one.key), false);
    if (two) assert.equal(r.sealed(two.key), false);
  }
});

test("a saved year goes on as it would have, and a CEO's save is still a CEO's", async () => {
  const run = start({ seed: 12, outlook: "bull" });
  run.begin();
  run.endMonth();
  run.goOn();
  const again = start({ seed: 12, outlook: "bull", saved: JSON.parse(JSON.stringify(run.save())), track: null });
  assert.equal(again.boss.id, run.boss.id);
  assert.deepEqual(again.open().map((w) => w.key), run.open().map((w) => w.key));
  const other = start({ seed: 12, outlook: "bull", track: null });
  other.begin();
  assert.equal(other.finance, null);
  assert.equal(other.state.track, undefined);
  assert.equal(other.boss.job.rank, 4);
  const kept = start({ seed: 12, outlook: "bull", saved: JSON.parse(JSON.stringify(other.save())), track: null });
  assert.equal(kept.boss.job.rank, 4);
});

test("incidents and one-on-ones are about people and words that exist", () => {
  const titles = new Set(JOBS.map((job) => job.title));
  for (const i of FINANCE_INCIDENTS) {
    assert.ok(titles.has(i.who), `${i.id}: ${i.who}`);
    assert.equal(i.ways.filter((w) => w[1] === 3).length, 1, i.id);
    for (const term of i.teach ?? []) assert.ok(GLOSSARY[term], `${i.id}: ${term}`);
  }
  for (const one of ONE_ON_ONES) for (const look of one.looks) for (const p of look.split("|").slice(1)) assert.doesNotThrow(() => new RegExp(p, "i"));
});

test("the CFO is asked as the CFO, and never told to give the answer to somebody who may try again", async () => {
  const prompts = [];
  const ask = () => async ([{ content }]) => {
    prompts.push(content);
    return { text: '{"score": 50, "remark": "Half of it.", "strong": "The layout.", "better": "Look at the second line.", "found": [], "fixes": [{"where": "B9", "what": "The sign is wrong", "why": "Cash went out"}], "say": "Good.", "good": 2}' };
  };
  const run = start({ seed: 21, ask });
  run.begin();
  while (!run.open().some((w) => run.task(w.key).book)) { run.endMonth(); if (run.state.phase === "meeting") break; run.goOn(); }
  const big = run.open().find((w) => run.task(w.key).book);
  const result = await run.submit(big.key, answer(run, big.key, true));
  assert.equal(result.written.fixes[0].where, "B9");
  assert.ok(prompts.every((p) => !/, CEO of a small/.test(p)));
  assert.ok(prompts.some((p) => /CFO of a small|Chief Financial Officer/.test(p)));
});

test("everything in finance practises an idea that exists, and each idea turns up more than once", () => {
  const count = {};
  for (const t of [...FINANCE_WORK, ...ONE_ON_ONES, ...FINANCE_INCIDENTS]) {
    assert.ok(t.concepts.length, t.id);
    for (const id of t.concepts) {
      const idea = CONCEPTS[id];
      assert.ok(idea?.name && idea.idea && idea.hint && idea.example && idea.read, `${t.id}: ${id}`);
      count[id] = (count[id] || 0) + 1;
    }
  }
  for (const id of ["the-right-month", "two-sides", "a-dollar-later", "worth-is-future-cash", "built-on-drivers", "big-enough-to-matter"]) assert.ok(count[id], id);
});

test("a lesson counts once the mark is final, comes with help, and shows on the skills page", async () => {
  const run = start({ seed: 31 });
  run.begin();
  const [one, two] = run.open();
  assert.equal(run.help(one.key).kind, "example");
  await run.submit(one.key, answer(run, one.key, false));
  assert.equal(Object.keys(run.recall.ideas).length, 0, "not while there's a second go to come");
  run.reveal(one.key);
  assert.equal(Object.keys(run.recall.ideas).length, 1);
  assert.equal((await run.master(one.key)).by, "book");
  await run.submit(two.key, answer(run, two.key, false));
  run.redo(two.key);
  await run.submit(two.key, answer(run, two.key, true));
  assert.equal(Object.keys(run.recall.ideas).length, 1, "got right the second time, so there's nothing to bring back");
  assert.ok(skillsOf(run).areas.length);
  assert.ok(skillsOf(run).study.every((s) => s.clep === null && s.read));
});

test("there's a presentation in the year, to people who are each in the room once, and the news may need explaining", async () => {
  let flashes = 0;
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const audience = run.podium.audience();
    assert.equal(new Set(audience).size, audience.length);
    assert.equal(audience[0], run.boss.id);
    await year(run);
    const talks = run.podium.list.filter((item) => item.kind === "capstone");
    assert.ok(talks.length >= 1 && talks.length <= 2, `${outlook} ${seed}: ${talks.length}`);
    for (const item of run.podium.list) {
      assert.equal(item.status, "done");
      assert.ok(item.terms.length && item.terms.every((term) => GLOSSARY[term]), item.title);
      assert.ok(!bad.test(run.podium.briefOf(item)) && item.qa.every((q) => !bad.test(q.text)), run.podium.briefOf(item));
    }
    flashes += run.podium.list.length - talks.length;
  }
  assert.ok(flashes > 0, "some news needs explaining");
});

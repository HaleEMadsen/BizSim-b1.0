// Run with:  node --test
// Five years as the CFO's apprentice, in all three histories, without a screen or Claude.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "epilogue", "verdict"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "primers", "primer-lessons", "asks", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "finance-office", "finance-office-talks", "finance-office-later"]) require(`../src/library/${name}.js`);
const { FINANCE_OUTSIDE, FINANCE_AFTER, createRun, createPeople, createCompany, createRandom, seedFrom, createCalc, FINBOOKS, FINANCE_WORK, FINANCE_INCIDENTS, ONE_ON_ONES, CFO_STYLES, GLOSSARY, JOBS, AREAS, CONCEPTS, skillsOf, FINANCE_AGENDAS, FINANCE_MEETING, NEGOTIATIONS, finalVerdict } = globalThis;

const { presentations } = require("./play.js");
const { haggle } = require("./talks.js");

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

/** The meetings that are the player's to run: with the right people and an owner for everything, or none of that. */
async function meetings(run, well) {
  for (const item of run.chairing.waiting()) {
    const a = FINANCE_AGENDAS.find((x) => x.id === item.id);
    const people = [...new Set(a.need.map((t) => run.holder(t).id))];
    const core = a.items.filter((x) => x.core).map((x) => x.id);
    run.chairing.begin(item, { items: well ? core : a.items.filter((x) => !x.core).map((x) => x.id), people });
    for (let k = 0; k < 3; k++) {
      if (well) item.talk = core[k];
      await run.chairing.turn(item, well ? `By the end today we need to decide this. ${run.person(people[k % people.length]).first}, will you take that on, by next Friday?` : "Hm.");
    }
    const out = run.chairing.finish(item, well ? `${item.people.map((p) => p.name).join(", ")}: each does their part by Friday.` : "");
    for (const part of out.parts) assert.ok(!bad.test(part.text), part.text);
  }
}

async function year(run, { well = true, until = Infinity, each = async () => {} } = {}) {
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
    const visitor = run.outside.pending();
    if (visitor) {
      assert.ok(!item, "nobody comes in a month when something's up in the department");
      const s = run.outside.scene(visitor);
      for (const line of [...s.lines, s.ask]) {
        assert.ok(line.text && !bad.test(line.text) && !/\bCEO\b/.test(line.text), `${visitor.id}: ${line.text}`);
        assert.ok(run.person(line.who), `${visitor.id}: somebody says it`);
      }
      const caller = FINANCE_OUTSIDE.find((c) => c.id === visitor.id);
      const ways = caller.pick;
      const out = await run.outside.answer(visitor, ways ? { pick: ways.findIndex((p) => p[1] === (well ? 3 : 0)) } : { text: well ? `${caller.ceo} ${caller.looks.map((l) => l.split("|")[1]).join(" ")}` : "" });
      assert.ok(out.score >= 0 && out.score <= 100);
      report.visits = (report.visits ?? 0) + 1;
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
    await meetings(run, well);
    for (const work of run.open().filter((w) => w.kind === "parley")) {
      assert.ok(!bad.test(run.task(work.key).brief), run.task(work.key).brief);
      await haggle(run.parley.sit(work.key), well);
      await run.parley.account(work.key, well ? "I asked what mattered to them first, and traded it in return for the price, because our limit left little room. Next time I'd ask earlier." : "Dunno.");
      assert.ok(!bad.test(work.result.line) && !/CEO's limit/.test(work.result.line), work.result.line);
      assert.ok(AREAS[work.area] && !["finance", "strategy", "operations"].includes(work.area), work.area);
    }
    for (const work of run.open()) {
      const t = run.task(work.key);
      for (const part of ["title", "brief", "ceo", "hint", "master"]) assert.ok(t[part] && !bad.test(t[part]), `${work.key} ${part}: ${t[part]}`);
      await run.submit(work.key, answer(run, work.key, well));
    }
    await presentations(run, well);
    await each(run);
    if (run.state.month >= until) return { ...report, months };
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

test("five good years: no big job twice, less of it later, and an ending", async () => {
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const { months, talks, ways, notes, promotions, lines } = await year(run);
    const label = `${outlook} ${seed}`;
    assert.equal(months.length, 60, label);
    assert.equal(run.state.phase, "over", label);
    assert.equal(run.state.track, "cfo");
    assert.equal(run.boss.job.title, "Chief Financial Officer");
    assert.ok(CFO_STYLES[run.ceo.style]);
    assert.equal(talks, ONE_ON_ONES.length, `${label}: every one-on-one is had`);
    assert.ok(ways >= 14 && ways <= 17, `${label}: ${ways} incidents`);
    assert.equal(notes.filter((w) => w.review).length, 5, label);
    assert.deepEqual(promotions, ["FP&A Manager", "Deputy CFO"], label);
    const works = Object.values(run.state.work).filter((w) => w.kind === "fin");
    const big = works.filter((w) => FINANCE_WORK.find((t) => t.id === w.id).book);
    assert.equal(big.length, 17, `${label}: ${big.map((w) => w.id)}`);
    for (const id of ["close", "plan", "budget", "three", "loan", "tree", "funding", "merger", "owner"]) assert.ok(big.some((w) => w.id === id) || id === "close", `${label}: ${id}`);
    assert.equal(new Set(works.map((w) => w.id)).size, works.length, "nothing twice");
    assert.equal(works.filter((w) => FINANCE_WORK.find((t) => t.id === w.id).year).length, 5, `${label}: a case a year`);
    const first = works.filter((w) => w.given <= 12).length;
    assert.ok(first >= 13 && first <= 15, `${label}: ${first} in the first year`);
    for (let n = 5; n <= 20; n++) {
      const count = Object.values(run.state.work).filter((w) => Math.ceil(w.given / 3) === n).length;
      assert.ok(count >= 1 && count <= 4, `${label}: ${count} in quarter ${n}`);
    }
    assert.ok(works.every((w) => AREAS[w.area]));
    assert.ok(run.career.form() > 78, `${label}: ${run.career.form()}`);
    // From the first promotion there are meetings to run, somebody to brief, and terms to agree.
    assert.equal(run.analyst.me().job.title, "Junior Analyst, Finance");
    assert.ok(run.chairing.list.length >= 3 && run.chairing.list.length <= 4, `${label}: ${run.chairing.list.length} meetings`);
    const terms = Object.values(run.state.work).filter((w) => w.kind === "parley" && !w.id.startsWith("own-pay"));
    assert.equal(terms.length, 4, label);
    assert.equal(Object.values(run.state.work).filter((w) => w.id?.startsWith?.("own-pay-cfo")).length, 2, label);
    // Nobody is asked the same thing at two staff meetings.
    const asked = lines.filter((p) => !p.annual).map((p) => p.question.id);
    assert.equal(asked.length, 15);
    assert.equal(new Set(asked).size, 15, `${label}: ${asked}`);
    // Nothing of the CEO's apprentice turns up.
    assert.equal(run.hard.list.length + run.trouble.list.length, 0, label);
    assert.equal(run.state.surprise ?? null, null);
    const { data, words, epilogue } = await finalVerdict(run);
    assert.ok(!bad.test(data.rank + data.meaning + words.letter) && epilogue.name, data.meaning);
    assert.ok(/chair|money/.test(data.rank), `${label}: ${data.rank}`);
    assert.ok(run.finance.kept().length === talks);
    for (const mail of run.state.mail) assert.ok(!bad.test(mail.text) && !bad.test(mail.subject), mail.text);
  }
});

test("somebody hopeless is never promoted, and still gets all five years of it, or the door", async () => {
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const { promotions, months } = await year(run, { well: false });
    assert.deepEqual(promotions, [], `${outlook} ${seed}`);
    assert.equal(run.chairing.list.length, 0);
    assert.equal(run.analyst.me() ?? null, null);
    assert.ok(run.state.phase === "fired" || months.length === 60, `${run.state.phase} ${months.length}`);
    assert.ok(["Shown the door", "Still learning the trade"].includes((await finalVerdict(run)).data.rank));
  }
});

test("a job kept from when there was only one year goes on into the second", async () => {
  const run = start({ seed: 14 });
  await year(run, { until: 12 });
  run.endMonth();
  await run.closeQuarter();
  const kept = JSON.parse(JSON.stringify(run.save()));
  kept.phase = "paused";
  kept.finance.booked = kept.finance.booked.filter((b) => b.m <= 12);
  delete kept.finance.terms;
  const again = start({ seed: 14, saved: kept });
  const now = again.goOn();
  assert.equal(now.month, 13);
  assert.equal(again.state.phase, "work");
  assert.ok(again.open().length || again.all().some((w) => w.status === "later"));
  const { months } = await year(again);
  assert.equal(months.length, 47, "the rest of the five years");
  assert.equal(again.state.phase, "over");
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
      assert.ok(idea?.name && idea.idea && idea.hint && idea.read, `${t.id}: ${id}`);
      count[id] = (count[id] || 0) + 1;
    }
  }
  for (const id of ["the-right-month", "two-sides", "a-dollar-later", "worth-is-future-cash", "built-on-drivers", "big-enough-to-matter"]) assert.ok(count[id], id);
});

test("a lesson counts once the mark is final, comes with help, and shows on the skills page", async () => {
  const run = start({ seed: 31 });
  run.begin();
  const [one, two] = run.open();
  assert.ok(run.primer(one.key).what && !run.primer(one.key).met);
  assert.ok(run.hint(one.key).text);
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

test("there's a presentation in each year, to people who are each in the room once, and the news may need explaining", async () => {
  let flashes = 0;
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const audience = run.podium.audience();
    assert.equal(new Set(audience).size, audience.length);
    assert.equal(audience[0], run.boss.id);
    await year(run);
    const talks = run.podium.list.filter((item) => item.kind === "capstone");
    assert.ok(talks.length >= 5 && talks.length <= 7, `${outlook} ${seed}: ${talks.length}`);
    for (const item of run.podium.list) {
      assert.equal(item.status, "done");
      assert.ok(item.terms.length && item.terms.every((term) => GLOSSARY[term]), item.title);
      assert.ok(!bad.test(run.podium.briefOf(item)) && item.qa.every((q) => !bad.test(q.text)), run.podium.briefOf(item));
    }
    flashes += run.podium.list.length - talks.length;
  }
  assert.ok(flashes > 0, "some news needs explaining");
});

test("the meetings a finance manager runs are about people and words that exist", () => {
  const run = start({ seed: 3 });
  run.begin();
  for (const a of FINANCE_AGENDAS) {
    assert.equal(a.items.filter((x) => x.core).length, 3, a.id);
    assert.ok(a.need.includes(a.quiet.title) && a.items.find((x) => x.id === a.quiet.item)?.core, a.id);
    for (const x of a.items) {
      new RegExp(x.words, "i");
      if (x.core) assert.ok(x.done && x.undone, `${a.id} ${x.id}`);
    }
    for (const t of [...a.need, ...a.extra]) assert.ok(run.holder(t), t);
    for (const t of a.teach) assert.ok(GLOSSARY[t], t);
  }
  for (const a of FINANCE_MEETING.asks) for (const look of a.looks) new RegExp(look.split("|").slice(1).join("|"), "i");
});

test("everybody who calls on the CFO, and everything that comes of the work, is about words and people that exist", () => {
  const run = start();
  for (const c of FINANCE_OUTSIDE) {
    for (const term of c.terms) assert.ok(GLOSSARY[term], `${c.id}: ${term}`);
    assert.ok(["books", "costs", "cash", "capital", "conduct"].includes(c.area), c.id);
    if (c.pick) assert.equal(c.pick.filter((p) => p[1] === 3).length, 1, c.id);
    else for (const look of c.looks) for (const pattern of look.split("|").slice(1)) new RegExp(pattern, "i");
    for (const m of [4, 20, 40, 60]) {
      const x = { o: "Ann", x: "Bob", hr: "Cid", c: run.ledger.facts(m), $: globalThis.dollars };
      for (const text of [c.place(x), c.after(x), c.ceo, ...c.lines(x).map(([, words]) => words)]) assert.ok(text && !bad.test(text) && !text.includes("\u2014"), `${c.id}: ${text}`);
    }
  }
  for (const [id, story] of Object.entries(FINANCE_AFTER)) {
    const task = FINANCE_WORK.find((t) => t.id === id);
    assert.ok(task, id);
    assert.ok(run.holder(story.who), `${id}: ${story.who}`);
    assert.ok(task.pick || story.did, `${id}: says what was done`);
    assert.ok(story.well && story.badly, id);
  }
});

test("a finance career has visitors, advice that comes back, and a letter at the end", async () => {
  const sums = { visits: 0, advice: 0, asked: 0 };
  for (const [outlook, seed] of CASES) {
    const run = start({ seed, outlook });
    const { visits = 0 } = await year(run, {
      each(r) {
        for (const item of r.state.mail) if (item.m === r.state.month && item.kind === "trade", "trades") r.outside.reply(item.trade, "watch");
      },
    });
    sums.visits += visits;
    sums.asked += run.outside.state.trade.filter((x) => x.ask).length;
    for (const x of run.aftermath.all()) {
      sums.advice++;
      for (const text of [x.told, ...x.why, x.lesson]) assert.ok(text && !bad.test(text) && !text.includes("\u201c\u201d"), `${x.title}: ${text}`);
      assert.equal(run.state.work[x.key].result.after, x.k);
      if (process.env.SHOW) console.log(`${x.title} [${x.how}] ${x.told}\n   ${x.why.join("\n   ")}\n   = ${x.lesson}`);
    }
    assert.ok(run.exit.due());
    run.exit.begin();
    for (const q of run.exit.questions()) assert.ok(run.exit.answer(q.id, q.who ? q.who[0]?.[0] ?? null : "Fewer meetings, and somebody who writes down what was agreed in them."), q.id);
    const letter = await run.exit.reference();
    assert.ok(/Chief Financial Officer/.test(letter.text) && !bad.test(letter.text) && !/CEO/.test(letter.text + letter.means), letter.text);
    if (process.env.SHOW) console.log(letter.text);
    run.exit.finish();
    assert.ok(!run.exit.due());
  }
  if (process.env.SHOW) console.log(sums);
  assert.ok(sums.visits >= 12 && sums.visits <= 30, `${sums.visits} visits in five careers`);
  assert.ok(sums.advice >= 10 && sums.advice <= 30, `${sums.advice} pieces of advice came back in five careers`);
  assert.ok(sums.asked >= 10);
});

test("nothing comes of a piece of work until its mark is final", async () => {
  const run = start({ seed: 3 });
  await year(run, { until: 60, each(r) {
    for (const x of r.aftermath.state.list) assert.ok(!r.state.work[x.key].sealed && !r.state.work[x.key].first, x.title);
  } });
});

// Run with:  node --test
// Whole playthroughs, all 60 months, in all three histories, without a screen or Claude.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "welcome", "apps", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { haggle } = require("./talks.js");
const { createRun, createPeople, createCompany, createRandom, seedFrom, SURPRISES, LIBRARY } = globalThis;

const { drama, after } = require("./play.js");

const bad = /undefined|NaN|null|\[object|Infinity/;

function start({ seed = 1, outlook = "base", seen = [], ask, saved } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  return createRun({ seed, crew, company, ask, seen, saved });
}

/** A perfect answer, or one that is wrong everywhere. */
function answer(run, key, well) {
  const t = run.task(key);
  const value = (v) => (typeof v === "function" ? v(t.x) : v);
  if (!well) return { calc: (t.calc || []).map(() => "-7777"), pick: t.pick?.findIndex((p) => p[1] < 2), text: "Dunno, sorry about that really" };
  return {
    calc: (t.calc || []).map(([, v]) => String(value(v))), pick: t.pick?.findIndex((p) => p[1] === 3), rank: t.rank?.items, split: t.split?.buckets.map(([, low, high]) => { const middle = t.split.buckets.reduce((s, [, a, b]) => s + (a + b) / 2, 0); return String((((low + high) / 2) * 100) / middle); }),
    spot: t.spot?.rows.map(([, wrong]) => Boolean(wrong)), text: `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(" ")}`,
  };
}

async function play(run, { well = () => true, skip = () => false, each = () => {} } = {}) {
  if (!run.state.month) run.begin();
  const report = { outcomes: [], counts: [] };
  while (true) {
    for (let t = 0; t < 700; t += 5) {
      if (run.tick(5) === "starts") for (const [title] of SURPRISES.find((s) => s.id === run.state.surprise.id).clues) {
        const p = run.holder(title);
        const topic = run.topics(p).find((x) => x.key === "surprise");
        run.hear(p, topic, topic.text);
      }
      if (run.state.surprise && !skip(run)) run.report(SURPRISES.find((s) => s.id === run.state.surprise.id).pick.findIndex((p) => p[1] === (well(run) ? 3 : 0)));
    }
    for (const work of run.open().filter((w) => w.kind === "parley")) if (!skip(run)) {
      await haggle(run.parley.sit(work.key), well(run));
      await run.parley.account(work.key, well(run) ? "I wanted a lower figure because of our limit. What they really needed was something else, so I traded it in return for the price. Next time I would ask earlier." : "Dunno.");
    }
    for (const work of run.open()) if (!skip(run)) await run.submit(work.key, answer(run, work.key, well(run)));
    await drama(run, well(run));
    each(run);
    const { meeting } = run.endMonth();
    if (meeting) {
      const plan = run.meeting();
      for (const line of [...plan.lines, plan.question]) {
        assert.ok(line.text && !bad.test(line.text), line.text);
        assert.ok(run.person(line.who ?? line.by), "somebody says it");
      }
      await run.speak(plan, well(run) ? "I would watch the pipeline, because it shows revenue before revenue does. If it falls below three we should act." : "");
      await after(run, well(run));
      const outcome = await run.closeQuarter();
      report.outcomes.push(outcome);
      // Not counting what an old favour or an old opinion turned out to be worth, nor the
      // second mark on a presentation, for how it was said.
      report.counts.push(run.career.inQuarter(outcome.n).filter((r) => !/^(ease|reading)-|-said$/.test(r.key)).length);
      assert.ok(outcome.note && !bad.test(outcome.note));
      if (outcome.fired) break;
    }
    if (!run.goOn()) break;
    if (run.sidelined.due() && run.leave("bargain").over) break;
  }
  return report;
}

for (const outlook of ["bull", "base", "bear"]) test(`a good run lasts 60 months and ends with a record: ${outlook}`, async () => {
  const run = start({ seed: 7, outlook });
  const { outcomes, counts } = await play(run);
  assert.equal(run.state.phase, "over");
  assert.equal(outcomes.length, 20);
  assert.equal(run.career.state.promotions.length, 2);
  assert.equal(run.career.state.reviews.length, 5);
  // These are marks and not tasks: a meeting that you ran, or a debrief, counts beside the work.
  assert.ok(Math.min(...counts) >= 4 && Math.max(...counts) <= 11, counts.join(" "));
  const mean = counts.reduce((a, b) => a + b) / 20;
  assert.ok(mean > 5.5 && mean < 8, `${mean} a quarter`);
  for (const item of run.state.mail) assert.ok(!bad.test(`${item.subject} ${item.text}`), item.text);
  assert.equal(run.state.order.filter((key) => key.startsWith("lib-case-")).length, 5, "a case a year");
  const areas = new Set(run.career.state.results.map((r) => r.area));
  assert.equal(areas.size, 8, "every subject comes up");
  assert.ok(run.state.terms.length > 150, `${run.state.terms.length} terms`);
  assert.ok(run.state.left.length > 5, `${run.state.left.length} people left`);
  assert.ok(run.state.knowledge.used.length >= 4, `${run.state.knowledge.used.length} dramas`);
  assert.equal(new Set(run.state.order).size, run.state.order.length, "nothing comes up twice");
});

test("two runs share less than half their work, even in the same history", async () => {
  const general = (run) => new Set([...run.state.used, ...run.state.usedSurprises.map((s) => `!${s}`)]);
  const one = start({ seed: 11 });
  await play(one);
  const two = start({ seed: 12, seen: [...general(one)] });
  await play(two);
  const [a, b] = [general(one), general(two)];
  const shared = [...b].filter((id) => a.has(id)).length;
  assert.ok(shared / b.size < 0.5, `${shared} of ${b.size}`);
  assert.notDeepEqual(one.state.order.slice(0, 8), two.state.order.slice(0, 8));
  console.log(`${a.size} and ${b.size} general assignments, ${shared} shared, of ${LIBRARY.length + SURPRISES.length}`);
});

test("saving in the middle and coming back changes nothing", async () => {
  const run = start({ seed: 21, outlook: "bear" });
  let [kept, names] = [null, null];
  const who = (r) => r.crew.people.map((p) => `${p.name} ${p.traits.competence} ${Math.round(p.regard)}`).join();
  await play(run, { each: (r) => { if (r.state.month === 25) [kept, names] = [JSON.parse(JSON.stringify(r.save())), who(r)]; } });
  const again = start({ seed: 21, outlook: "bear", saved: kept });
  assert.equal(again.state.month, 25);
  assert.equal(again.career.title(), "Associate to the CEO");
  assert.equal(who(again), names, "the same people at the same desks, thinking the same of you");
  await play(again);
  assert.equal(again.state.phase, "over");
  const stories = (r) => r.state.order.filter((key) => key.startsWith("story")).join();
  assert.equal(stories(run), stories(again));
});

test("refusing to work ends it at once, and doing it badly doesn't, or not at once", async () => {
  const idle = start({ seed: 31 });
  const { outcomes } = await play(idle, { skip: () => true });
  assert.equal(idle.state.phase, "fired");
  assert.equal(outcomes.length, 3);
  const hopeless = start({ seed: 32 });
  await play(hopeless, { well: () => false });
  // Somebody hopeless for long enough may be eased out: see sidelined.js. Nobody sacks them.
  assert.ok(hopeless.state.phase === "over" || hopeless.state.parting, hopeless.state.phase);
  assert.ok(hopeless.state.month > 20);
  assert.equal(hopeless.career.state.promotions.length, 0);
});

test("the CEO can be asked for more time, once, and seldom moves on what matters", () => {
  let [granted, urgent, asked, askedUrgent] = [0, 0, 0, 0];
  for (let seed = 0; seed < 120; seed++) {
    const run = start({ seed, outlook: ["bull", "base", "bear"][seed % 3] });
    run.begin();
    for (const work of run.open()) {
      const heavy = work.critical >= 3;
      const said = run.negotiate(work.key, "more");
      assert.equal(run.negotiate(work.key, "more"), null, "no second go");
      if (heavy) [urgent, askedUrgent] = [urgent + said.granted, askedUrgent + 1];
      else [granted, asked] = [granted + said.granted, asked + 1];
    }
  }
  assert.ok(granted / asked > 0.35 && granted / asked < 0.7, `${granted} of ${asked}`);
  assert.ok(urgent / askedUrgent < granted / asked, `${urgent} of ${askedUrgent}`);
});

test("people know what they would, and no more", async () => {
  const run = start({ seed: 41, outlook: "bear" });
  const about = {};
  await play(run, { each: (r) => {
    for (const p of r.crew.people) {
      const facts = r.lore.known(p, 99);
      const cash = facts.some((f) => f.text.startsWith("Cash stands") && f.hops === 0);
      if (!r.state.left.some((x) => x.id === p.id && x.n === r.state.month)) assert.equal(cash, p.job.dept === "cfo", p.job.title);
      for (const f of facts) assert.ok(!bad.test(f.text), f.text);
      if (facts.some((f) => f.secret && f.hops > 0)) about[p.job.title] = true;
    }
  } });
  assert.ok(Object.keys(about).length > 8, "gossip gets round");
});

test("Claude's private decisions and odd ideas are taken in, and rubbish is ignored", async () => {
  const ask = () => async ([{ content }]) => ({ text: content.includes("Decide privately")
    ? '{"tell":[{"name":"nobody","what":"x"}],"twist":{"title":"A bench","brief":"Where should we put a bench, and who would sit on it?","looks":["who it is for"],"view":"By the door.","area":"people"}}'
    : content.includes("yearly review") ? '{"overall":"Good","summary":"You did well.","strengths":["a"],"improve":["b"],"people":"Fine.","goal":"More."}' : content.includes("marking one piece") ? '{"score":80,"found":[1],"remark":"Good.","strong":"s","better":"b"}' : "certainly not JSON" });
  const run = start({ seed: 51, ask });
  await play(run);
  assert.ok(Object.keys(run.state.twists).length >= 1 && Object.keys(run.state.twists).length <= 3);
  assert.ok(run.all().some((w) => w.kind === "twist" && w.status === "done"));
  assert.equal(run.career.state.reviews[0].by, "claude");
});

test("negotiations come up about every second quarter, and promotion brings one about pay", async () => {
  const counts = [];
  const kinds = {};
  for (let seed = 0; seed < 12; seed++) {
    const run = start({ seed: 900 + seed, outlook: ["bull", "base", "bear"][seed % 3] });
    await play(run, { well: () => seed % 4 !== 3 });
    const talks = run.all().filter((w) => w.kind === "parley");
    const own = talks.filter((w) => w.id.startsWith("own-pay"));
    assert.equal(own.length, run.career.state.promotions.filter((p) => p.n < 20).length);
    counts.push(talks.length - own.length);
    for (const w of talks) {
      if (run.state.parting && w.status === "open") continue; // eased out before they could sit down
      assert.equal(w.status, "done");
      assert.ok(!bad.test(`${w.talks.brief} ${w.result.line}`), `${w.talks.brief} ${w.result.line}`);
      kinds[w.talks.result.kind] = (kinds[w.talks.result.kind] ?? 0) + 1;
    }
    if (own.length) assert.ok(run.career.pay() >= 74);
  }
  const mean = counts.reduce((a, b) => a + b) / counts.length;
  assert.ok(mean > 6 && mean < 11, counts.join(" "));
  assert.ok(kinds.deal > 30 && kinds.stormed > 5, JSON.stringify(kinds));
});

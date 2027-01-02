// Run with:  node --test
// The three lengths of a game, both careers, played to the end: what each holds, what a quick one is
// sure to show, and that a second game isn't the first one again.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "welcome", "apps", "cues", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "epilogue", "verdict"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "primers", "primer-lessons", "asks", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "finance-office", "finance-office-talks", "finance-office-later"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, createCalc, createCues, CUES, FINBOOKS, PACES, PRIMERS, PRIMER_LESSONS, paceOf, usedBy, remembered } = globalThis;
const { drama, after } = require("./play.js");
const { haggle } = require("./talks.js");

const bad = /undefined|NaN|null|\[object|Infinity/;

function start({ seed = 1, outlook = "base", seen = [], saved, track = null, pace }) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, seen, saved, track, pace });
}

function answer(run, key) {
  const t = run.task(key);
  const value = (v) => (typeof v === "function" ? v(t.x) : v);
  let paper = null;
  if (t.book) {
    const book = FINBOOKS[t.book].book(t.x, { ...run.who(), development: run.holder("Corporate Development Lead")?.name });
    const edits = FINBOOKS[t.book].solve(t.x);
    paper = { title: book.title, kind: "sheet", url: null, grid: createCalc(book.sheets, edits).grid(book.hand), text: "", edits, live: (more) => createCalc(book.sheets, { ...edits, ...more }).grid(book.hand) };
  }
  return { paper, calc: (t.calc || []).map(([, v]) => String(value(v))), pick: t.pick?.findIndex((p) => p[1] === 3) ?? null, rank: t.rank?.items, spot: t.spot?.rows.map(([, wrong]) => Boolean(wrong)) ?? [], split: t.split?.buckets.map(([, low, high]) => String((low + high) / 2)) ?? [], text: `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(" ")}` };
}

/** Do everything well until the end, or until the month `until`. */
async function play(run, until = Infinity) {
  if (!run.state.month) run.begin();
  while (true) {
    const incident = run.finance?.pending();
    if (incident) run.finance.settle(incident, Math.max(0, run.finance.incident(incident).ways.findIndex((w) => w[1] === 3)));
    for (const work of run.open().filter((w) => w.kind === "parley")) {
      await haggle(run.parley.sit(work.key), true);
      await run.parley.account(work.key, "I wanted a lower figure because of our limit, so I traded it in return for the price.");
    }
    for (const { key } of run.open()) {
      const primer = run.primer(key);
      if (primer) assert.ok(primer.how.length > 1 && primer.here && !bad.test(primer.here), `${key}: ${primer.here}`);
      await run.submit(key, answer(run, key));
    }
    await drama(run);
    if (run.state.month >= until) return run;
    const { meeting } = run.endMonth();
    if (meeting) {
      await run.speak(run.meeting(), "I would watch the pipeline, because it shows revenue before revenue does.");
      if (!run.finance) await after(run);
      const words = await run.closeQuarter();
      if (words.fired) return run;
    }
    if (!run.goOn()) return run;
  }
}

/** What they were given to do, by what it is rather than by when. */
const duties = (run) => new Set([
  ...run.state.order.filter((key) => !key.includes("own-pay")).map((key) => (key.startsWith("story-") ? `${run.ledger.history}:${key}` : key)),
  ...(run.finance?.state.incidents ?? []).map((i) => `i!${i.id}`), ...run.chairing.list.map((i) => `@${i.id}`),
  ...run.podium.list.filter((i) => i.kind === "capstone").map((i) => `P${i.theme}`),
]);

for (const track of [null, "cfo"]) {
  const name = track ?? "ceo";
  for (const pace of ["quick", "normal"]) test(`${name}, ${pace}: it ends when it should, and the next one is mostly different`, async (t) => {
    const shares = [];
    for (const first of [1, 2]) {
      let seen = [];
      let before = null;
      for (const [k, outlook] of ["base", "bull", "bear"].entries()) {
        const run = await play(start({ seed: first * 10 + k, outlook, seen, track, pace }));
        assert.equal(run.state.phase, "over", `${outlook}: ${run.state.phase}`);
        assert.equal(run.state.month, PACES[pace].months);
        const now = duties(run);
        if (before) shares.push([...now].filter((id) => before.has(id)).length / now.size);
        if (pace === "quick") {
          assert.ok(run.all().filter((w) => w.kind === "parley").length, `${outlook}: a negotiation`);
          assert.ok(run.podium.list.some((i) => i.kind === "capstone"), `${outlook}: a presentation`);
          assert.ok(run.state.order.length < 22, `${outlook}: ${run.state.order.length} jobs is more than an afternoon`);
          if (track) assert.equal(run.state.order.filter((key) => run.task(key).book).length, 1);
        }
        before = now;
        seen = remembered(seen, usedBy(run));
      }
    }
    t.diagnostic(`shared with the game before: ${shares.map((s) => `${Math.round(s * 100)}%`).join(", ")}`);
    for (const share of shares) assert.ok(share < 0.5, `${Math.round(share * 100)}% the same`);
  });

  test(`${name}: the length is saved with the game, and an old game is a long one`, async () => {
    const run = await play(start({ track, pace: "normal" }), 7);
    const saved = JSON.parse(JSON.stringify(run.state));
    const again = start({ track, saved });
    assert.equal(again.pace.id, "normal");
    assert.deepEqual(again.state.order, run.state.order);
    delete saved.pace;
    assert.equal(start({ track, saved }).pace.id, "long");
  });
}

test("no pace is the long one", () => {
  assert.equal(paceOf(undefined).months, 60);
  assert.equal(start({}).pace.id, "long");
});

test("every primer has a lesson to go with it, and a short one", () => {
  assert.deepEqual(Object.keys(PRIMERS).filter((id) => !PRIMER_LESSONS[id]), []);
  for (const [id, { how }] of Object.entries(PRIMER_LESSONS)) {
    assert.ok(PRIMERS[id], `a lesson on nothing: ${id}`);
    assert.ok(how.length > 1 && how.length < 5 && how.join(" ").split(" ").length < 70, id);
  }
});

test("cues come one at a time, once each, and never while they're busy", () => {
  const state = {};
  const said = [];
  let now = { month: 1, rooms: 1, talks: 0, open: true, free: false, known: [] };
  const cues = createCues({ state, say: (text) => said.push(text), at: () => now });
  const pass = (seconds) => { for (let t = 0; t < seconds; t++) cues.update(1); };
  pass(300);
  assert.equal(said.length, 0);
  now = { ...now, free: true, known: [] };
  pass(60);
  assert.equal(said.length, 1);
  assert.match(said[0], /press C/);
  now = { ...now, month: 9, rooms: 5, talks: 3 };
  pass(3000);
  assert.equal(new Set(said).size, CUES.length);
  assert.equal(said.length, CUES.length);
});

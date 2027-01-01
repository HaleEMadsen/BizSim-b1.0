// Run with:  node --test
// The scrapbook: what goes in it, in which order, and above all what stays out.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
// Whatever the page loads that needs no screen, in the page's own order.
const page = require("node:fs").readFileSync(`${__dirname}/../index.html`, "utf8");
const from = [...page.matchAll(/src="(src\/[^"]+\.js)"/g)].map(([, path]) => path);
for (const path of from.slice(0, from.indexOf("src/store.js"))) if (!/\/(furniture|boards|orgchart|scenery|sound|earshot|staff|manners|printing|desks|looks|remarks|talk|whispers|gossip)\.js/.test(path)) require(`../${path}`);
require("../src/takeaway.js");
const { createRun, createPeople, createCompany, createRandom, seedFrom, scrapbookOf } = globalThis;
const { drama, after } = require("./play.js");

function start({ seed = 1, track = null, saved = null } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook: "base" });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track });
}
const poorly = (t) => ({ calc: (t.calc || []).map(() => "-7777"), pick: t.pick?.findIndex((p) => p[1] < 2), text: "Dunno, sorry about that really" });
function well(t) {
  const value = (v) => (typeof v === "function" ? v(t.x) : v);
  return { calc: (t.calc || []).map(([, v]) => String(value(v))), pick: t.pick?.findIndex((p) => p[1] === 3), rank: t.rank?.items, split: t.split?.buckets.map(([, low, high]) => String((low + high) / 2)), spot: t.spot?.rows.map(([, wrong]) => Boolean(wrong)), text: `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(". ")}` };
}
/** So many months: the first half done poorly and the rest well. */
async function play(run, months) {
  run.begin();
  while (true) {
    for (const work of run.open().filter((w) => w.kind !== "parley")) await run.submit(work.key, (run.state.month <= months / 2 ? poorly : well)(run.task(work.key)));
    await drama(run);
    if (run.state.month >= months) return run;
    if (run.endMonth().meeting) {
      await run.speak(run.meeting(), "Cash, because it falls behind the profit.");
      await after(run, false);
      if ((await run.closeQuarter()).fired) return run;
    }
    if (!run.goOn()) return run;
  }
}

test("an empty career has an empty scrapbook", () => {
  const run = start();
  run.begin();
  const book = scrapbookOf(run);
  assert.equal(book.any, false);
  assert.deepEqual([book.best, book.worst, book.habits, book.rules, book.moments], [[], [], [], [], []]);
});

for (const track of [null, "cfo"]) test(`it fills itself from the marks, for ${track ?? "ceo"}`, async () => {
  const run = await play(start({ track }), 12);
  const book = scrapbookOf(run);
  assert.ok(book.best.length > 0 && book.best.length <= 5 && book.worst.length > 0 && book.worst.length <= 5);
  for (const x of book.best) assert.ok(x.score >= 75, x.title);
  for (const x of book.worst) assert.ok(x.score === null || x.score < 55, x.title);
  for (const x of [...book.best, ...book.worst]) {
    assert.ok(run.ledger.nameOf(x.m), x.title);
    assert.doesNotMatch(`${x.title} ${x.text}`, /undefined|NaN|\[object|\bnull\b/);
    if (x.link && !/^(crisis|podium):/.test(x.link)) assert.ok(run.state.work[x.link].result, `${x.link} leads nowhere`);
  }
  assert.ok(book.habits.some((x) => x.kind === "up" && /Better than it was/.test(x.text)), "doing better shows");
  // Reading the book changes nothing, and it's the same book after a save.
  const saved = JSON.stringify(run.career.state);
  assert.deepEqual(JSON.parse(JSON.stringify(scrapbookOf(run))), JSON.parse(JSON.stringify(book)));
  assert.equal(JSON.stringify(run.career.state), saved);
});

test("what nobody has told the player stays out", async () => {
  const run = await play(start({ seed: 3 }), 4);
  run.career.moment(1, "bad", "Three people are still waiting for things that you said you'd do. None of them has said a word about it.");
  run.career.record({ key: "motive-9", title: "A mark nobody mentioned", area: "law", score: 99, critical: 3, n: 1 });
  run.career.moment(1, "good", "Promoted to somewhere.");
  Object.assign(run.lessons.state, { years: [], checks: [{ year: 1, quote: "You kept it when it was easy.", list: [{ text: "Ask first", kept: 0.2, worth: 1, why: "You never asked." }], moved: 0 }] });
  const all = () => JSON.stringify(scrapbookOf(run));
  assert.doesNotMatch(all(), /still waiting|nobody mentioned|when it was easy|never asked/);
  assert.match(all(), /Promoted to somewhere/);
  // Once the review has been held, what was said there goes in, and the rest of the check doesn't.
  run.lessons.write(1, ["Ask first"]);
  assert.match(all(), /when it was easy/);
  assert.doesNotMatch(all(), /never asked/);
});

test("work that may still be tried again gives no answers away", async () => {
  const run = start({ track: "cfo" });
  run.begin();
  let sealed = null;
  while (!sealed && run.state.month < 8) {
    for (const work of run.open().filter((w) => w.kind !== "parley")) {
      await run.submit(work.key, poorly(run.task(work.key)));
      if (run.sealed(work.key)) sealed = work;
    }
    await drama(run);
    if (!sealed) { run.endMonth(); run.goOn(); }
  }
  assert.ok(sealed);
  const found = scrapbookOf(run).worst.find((x) => x.link === sealed.key);
  assert.equal(found.text, globalThis.takeaway(sealed.result, { sealed: true }).fix);
});

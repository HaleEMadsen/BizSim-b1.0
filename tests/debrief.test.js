// Run with:  node --test
// The end: resigning, what is revealed, and the Oracle once it may say everything.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
// Whatever the page loads that needs no screen, in the page's own order.
const page = require("node:fs").readFileSync(`${__dirname}/../index.html`, "utf8");
const from = [...page.matchAll(/src="(src\/[^"]+\.js)"/g)].map(([, path]) => path);
for (const path of from.slice(0, from.indexOf("src/store.js"))) if (!/\/(furniture|boards|orgchart|scenery|sound|earshot|staff|manners|printing|desks|looks|remarks|talk|whispers|gossip)\.js/.test(path)) require(`../${path}`);
require("../src/takeaway.js");
require("../src/vantage.js");
require("../src/oracle.js");
const { createRun, createPeople, createCompany, createRandom, seedFrom, finalVerdict, openFile, tellFile, createOracle, oracleParts, debriefParts, EPILOGUE } = globalThis;
const { drama, after } = require("./play.js");
const bad = /undefined|NaN|\[object|Infinity|\bnull\b/;

function start({ seed = 1, outlook = "base", track = null, saved = null, ask } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track, ask });
}
/** So many months, with everything handed in, though not well. */
async function play(run, months) {
  run.begin();
  while (true) {
    for (const work of run.open().filter((w) => w.kind !== "parley")) {
      const t = run.task(work.key);
      await run.submit(work.key, { calc: (t.calc || []).map(() => "1"), pick: t.pick ? 0 : undefined, text: "I'd wait, because the cost is certain and the gain isn't, though I might be wrong about the customers." });
    }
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
const about = async (run) => ({ ...(await finalVerdict(run)), epilogue: EPILOGUE[run.ledger.history], file: openFile(run) });

test("resigning ends the run at once, once, and is still so after a reload", async () => {
  const run = start();
  assert.equal(run.resign(), false, "not before it has begun");
  run.begin();
  assert.equal(run.resign(), true);
  assert.equal(run.resign(), false);
  assert.equal(run.goOn(), null);
  const { data, words } = await finalVerdict(start({ saved: run.save() }));
  assert.deepEqual([data.resigned, data.fired, data.rank, data.months], [true, false, "Resigned", 1]);
  assert.doesNotMatch(JSON.stringify([words, data.meaning]), bad);
  assert.match(words.letter, /^One month\. You never handed anything in\./);
});

test("the file has something to say at any point, in both careers, and all of it is words", async () => {
  for (const [seed, outlook, track, months] of [[1, "base", null, 1], [2, "bull", null, 22], [3, "bear", null, 40], [4, "base", "cfo", 7]]) {
    const run = await play(start({ seed, outlook, track }), months);
    run.resign();
    const it = await about(run);
    const text = tellFile(it.file);
    assert.doesNotMatch(text, bad, `${seed}`);
    assert.equal(it.file.people.length, run.crew.people.length);
    assert.ok(it.file.groups.every((group) => group.items.length && group.items.every((x) => x.head && x.text)));
    if (months > 20) for (const id of ["boss", "flaw", "wants", "dramas", "behind", "envelopes"]) assert.ok(it.file.groups.some((group) => group.id === id), `${seed}: ${id}`);
    const all = oracleParts.dossier(run, it, [{ role: "user", content: "Why?" }]);
    assert.doesNotMatch(all, bad, `${seed}`);
    assert.ok(all.length < 150001);
    assert.ok(all.includes(it.epilogue.name));
  }
});

test("a drama keeps the names of those who were in it, even after they've left", async () => {
  const run = await play(start({ seed: 2, outlook: "bull" }), 30);
  const { plots } = run.lore.state;
  assert.ok(plots.length);
  const [plot] = plots;
  const { name } = plot.names.a;
  run.crew.replace(run.crew.people[plot.cast.a], createRandom(9));
  assert.notEqual(run.crew.people[plot.cast.a].name, name);
  assert.ok(run.lore.reveal()[0].text.includes(name));
  delete plot.names; // as in an older save
  assert.equal(run.lore.reveal([plot.cast.a]).some((x) => x.id === plot.id), false, "better nothing than the wrong name");
});

test("the Oracle is given the lot, the talk so far, and in full whatever is asked about", async () => {
  const calls = [];
  const run = await play(start({ seed: 2, outlook: "bull" }), 9);
  run.resign();
  const it = await about(run);
  const oracle = createOracle({ ask: () => async (messages) => (calls.push(messages), { text: " Because you never asked. " }) });
  const work = run.finished().find((w) => w.kind === "story" && w.result);
  const turns = [{ role: "user", content: "Hello" }, { role: "assistant", content: "Well?" }, { role: "user", content: `What went wrong with ${work.title}?` }];
  assert.deepEqual(await oracle.debrief(run, it, turns), { say: "Because you never asked.", failed: null });
  const [first, ...rest] = calls[0];
  assert.deepEqual(rest, turns);
  assert.match(first.content, /the game is now OVER/i);
  assert.doesNotMatch(first.content.slice(0, 3000), /You do NOT know anyone's character/);
  assert.ok(first.content.includes(`A piece of work: "${work.title}"`));
  assert.ok(first.content.includes(it.file.people[5].name));
});

test("without Claude the Oracle reads out what the file says, and owns up when it says nothing", async () => {
  const run = await play(start({ seed: 2, outlook: "bull" }), 9);
  const it = await about(run);
  const oracle = createOracle({ ask: () => null });
  const [, somebody] = it.file.people;
  const found = await oracle.debrief(run, it, [{ role: "user", content: `What did ${somebody.name} think of me?` }]);
  assert.ok(found.say.startsWith(somebody.name) && !found.failed);
  assert.equal((await oracle.debrief(run, it, [{ role: "user", content: "Zzzyx?" }])).failed, "absent");
  const broken = createOracle({ ask: () => async () => { throw { code: "rate_limited" }; } });
  assert.equal((await broken.debrief(run, it, [{ role: "user", content: "Why?" }])).failed, "rate_limited");
  assert.deepEqual(debriefParts.wordsOf("What did they think about Pricing?"), ["pricing"]);
});

test("no two parts of the game lay out the same class of box, which squeezes the words of one of them", () => {
  const css = require("node:fs").readFileSync(`${__dirname}/../src/style.css`, "utf8").replace(/\/\*[^]*?\*\//g, "").replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
  const seen = new Map();
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/display: (flex|grid)/.test(body)) continue;
    for (const s of selectors.split(",").map((x) => x.trim())) if (/^\.[\w-]+$/.test(s)) seen.set(s, (seen.get(s) ?? 0) + 1);
  }
  assert.ok(seen.size > 20);
  assert.deepEqual([...seen].filter(([, n]) => n > 1), []);
  // The last page's own names, which Quill and the lessons once took.
  assert.ok(!seen.has(".asking"));
});

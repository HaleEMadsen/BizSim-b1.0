// Run with:  node --test
// Every piece of work has to make sense in every quarter of every history that can draw it.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "people", "nature", "relations", "repute", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files"]) require(`../src/${name}.js`);
for (const name of ["world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "surprises", "glossary"])
  require(`../src/library/${name}.js`);
const { LIBRARY, SURPRISES, STORIES, GLOSSARY, WORLD_EVENTS, JOBS, createLedger, createDice, createRandom, dollars, percent, createPapers } = globalThis;

const HISTORIES = ["winner", "plodder", "cautionary-tale"];
const UNITS = ["%", "$K", "$M", "$", "months", "x", "", "people", "weeks", "days"];
const text = (value, x) => (typeof value === "function" ? value(x) : value);
const bad = /undefined|NaN|null|Infinity|\[object/;

function check(task, x, label) {
  const brief = text(task.brief, x);
  assert.ok(brief && !bad.test(brief), `${label}: ${brief}`);
  assert.ok(!bad.test(text(task.ceo, x)), `${label}: ${text(task.ceo, x)}`);
  assert.ok(task.title && task.ceo && task.teach.length && task.looks.length, label);
  for (const term of task.teach) assert.ok(GLOSSARY[term], `${label}: no meaning for ${term}`);
  const table = text(task.table, x);
  if (table) for (const row of table) assert.ok(row.length === table[0].length && !bad.test(row.join("|")), `${label}: ${row}`);
  for (const [name, value, unit] of task.calc || []) {
    const answer = text(value, x);
    assert.ok(Number.isFinite(answer), `${label}: ${name} is ${answer}`);
    assert.ok(UNITS.includes(unit), `${label}: ${unit}`);
  }
  for (const look of task.looks) for (const pattern of look.split("|").slice(1)) assert.doesNotThrow(() => new RegExp(pattern, "i"), label);
  assert.ok(task.calc || task.pick || task.rank || task.split || task.spot || task.make || task.write, `${label}: nothing to do`);
}

test("every general task works wherever it can come up", () => {
  const ids = new Set();
  for (const task of LIBRARY) {
    assert.ok(!ids.has(task.id), task.id);
    ids.add(task.id);
    let places = 0;
    for (const history of HISTORIES) {
      const ledger = createLedger(history);
      for (let n = 1; n <= 20; n++) {
        const c = ledger.facts(n * 3 - 1);
        const [from, to] = task.q || [1, 20];
        if (n < from || n > to || (task.fit && !(task.fit(c) > 0))) continue;
        places++;
        const x = { c, q: (k) => ledger.quarter(k), $: dollars, pct: percent, n: {}, v: task.roll ? task.roll(createDice(createRandom(n)), c) : {}, papers: createPapers({ ledger, seed: n, closed: n - 1, month: n * 3 - 1 }) };
        check(task, x, `${task.id} in ${history} Q${n}`);
      }
    }
    assert.ok(places, `${task.id} never comes up`);
    if (task.pick) assert.equal(Math.max(...task.pick.map((p) => p[1])), 3, task.id);
  }
});

test("every story decision works in its own quarter", () => {
  for (const history of HISTORIES) {
    const ledger = createLedger(history);
    STORIES[history].forEach((task, i) => {
      const x = { c: ledger.facts(i * 3 + task.place), q: (k) => ledger.quarter(k), $: dollars, pct: percent, n: {}, v: {} };
      check(task, x, `${history} Q${i + 1}`);
    });
  }
});

test("someone in the building always knows the answer to a surprise", () => {
  const titles = new Set(JOBS.map((job) => job.title));
  for (const s of SURPRISES) {
    assert.ok(s.clues.length >= 2 && s.minutes >= 4, s.id);
    for (const [title] of s.clues) assert.ok(titles.has(title), `${s.id}: ${title}`);
    for (const term of s.teach) assert.ok(GLOSSARY[term], `${s.id}: ${term}`);
    assert.equal(s.pick.filter((p) => p[1] === 3).length, 1, s.id);
  }
});

test("news terms are explained too", () => {
  for (const event of WORLD_EVENTS) for (const term of event.terms) assert.ok(GLOSSARY[term], term);
});

test("the best choice can't be told by its length", () => {
  const all = [...LIBRARY, ...SURPRISES, ...Object.values(STORIES).flat()].filter((t) => t.pick);
  const longest = all.filter((t) => t.pick.reduce((a, b) => (b[0].length > a[0].length ? b : a))[1] === 3).length;
  const share = longest / all.length;
  assert.ok(share > 0.15 && share < 0.45, `the longest choice is the best one in ${Math.round(share * 100)}% of ${all.length}`);
});

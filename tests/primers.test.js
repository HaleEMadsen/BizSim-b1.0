// Run with:  node --test
// What comes with every assignment: a plain list of what to hand in, and a primer on its subject.
const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "concepts", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "primers", "primer-lessons", "asks"]) require(`../src/library/${name}.js`);
require("../src/mentoring.js");
const { CONCEPTS, conceptsOf, LIBRARY, STORIES, FINANCE_WORK, PRIMERS, ASKS, primerFor, whatToHandIn } = globalThis;

test("every assignment says plainly what to hand in, and has a primer", () => {
  const stories = Object.entries(STORIES).flatMap(([history, list]) => Object.entries(list).map(([n, t]) => ({ ...t, id: `${history}:${n}`, idea: conceptsOf({ kind: "story", id: n }, history, t)[0] })));
  const all = [...stories, ...[...LIBRARY, ...FINANCE_WORK].map((t) => ({ ...t, idea: conceptsOf({ kind: "lib", id: t.id }, "winner", t)[0] }))];
  assert.ok(all.length > 270);
  const ids = new Set(all.map((t) => t.id));
  for (const id of Object.keys(ASKS)) assert.ok(ids.has(id), `no such assignment: ${id}`);
  for (const id of Object.keys(PRIMERS)) assert.ok(ids.has(id) || CONCEPTS[id], `a primer on nothing: ${id}`);
  for (const t of all) {
    const primer = primerFor(t.id, t.idea);
    for (const part of ["title", "what", "why", "who", "learn"]) assert.ok(primer?.[part], `${t.id}: ${part}`);
    assert.ok(["what", "why", "who", "learn"].map((part) => primer[part]).join(" ").split(" ").length < 140, `${t.id}: a short primer`);
    const whole = { ...t, ...ASKS[t.id] };
    assert.ok(whole.write || whole.ask, `${t.id} doesn't say what to write about`);
    if (t.book || t.make) assert.ok(whole.steps.length > 1, t.id);
    const list = whatToHandIn(whole);
    assert.ok(list.at(-1)[1] === (whole.write || whole.ask), t.id);
    for (const [verb, rest] of list) assert.ok(/[.?!\u201d)]$/.test(rest) && !/undefined|null|\[object/.test(rest), `${t.id}: ${verb} ${rest}`);
  }
});

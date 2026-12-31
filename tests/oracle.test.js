// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
globalThis.GLOSSARY = { Churn: "Customers leaving." };
for (const name of ["journal", "buzz", "oracle", "helper"]) require(`../src/${name}.js`);
const { createJournal, createOracle, createHelper, oracleParts, quillParts } = globalThis;
const ruth = { name: "Ruth Vaughn", job: { title: "Controller", rank: 2, dept: "cfo", team: "Accounting" }, traits: { neuroticism: 91 }, regard: -37 };

function talked(grave = 0) {
  const journal = createJournal({}, () => 3);
  journal.begin({ who: ruth, line: "Yes?", mood: null, room: "the Finance department", doing: "working at their desk", first: false, refused: false });
  journal.said("Why is the close so slow?");
  journal.heard("Because it is.", "irritated", { grave });
  journal.incident({ kind: "queue", who: ruth, text: "Ruth Vaughn stood waiting to speak to you.", grave: 1 });
  return { journal, entry: journal.end("They ended it.") };
}

test("the journal keeps words and faces, and never a trait or an opinion", () => {
  const { journal, entry } = talked(2);
  const kept = JSON.stringify(entry);
  assert.doesNotMatch(kept, /neurotic|regard|91|-37/);
  assert.match(kept, /an irritated look/);
  assert.equal(journal.flagged(), entry);
  journal.settle();
  assert.equal(journal.flagged(), null);
  assert.match(oracleParts.retell(entry), /RUTH: "Because it is\." \[with an irritated look\]/);
});

test("a pleasant chat raises no flag, and a talk that never began isn't kept", () => {
  const journal = createJournal({}, () => 1);
  const begin = () => journal.begin({ who: ruth, line: "Yes?", room: "here", doing: "working", refused: false });
  begin();
  assert.equal(journal.end("You ended it."), null);
  begin();
  journal.said("How long have you been here?");
  journal.heard("Six years, and every one of them in March.", "happy");
  journal.end("You ended it.");
  assert.equal(journal.entries.filter((e) => !e.minor).length, 1);
  assert.equal(journal.flagged(), null);
});

test("what others say to you stays in their words", () => {
  const journal = createJournal({}, () => 1);
  const entry = journal.incident({ kind: "told-off", who: ruth, text: "Ruth said to you: \u201cYou again?\u201d", grave: 1 });
  assert.match(oracleParts.retell(entry), /said to the player: \u201cYou again\?\u201d/);
});

test("the Oracle answers by rule without Claude, and reads what Claude sends", async () => {
  const { entry } = talked(1);
  const silent = await createOracle({ ask: () => null }).judge({}, { kind: "entry", item: entry });
  assert.equal(silent.by, "rule");
  assert.ok(silent.verdict && silent.awkward.length && silent.awkward.every((p) => p.what && p.why && p.instead));
  let prompt = "";
  const claude = async (messages) => ((prompt = messages[0].content), { text: 'Here: {"verdict":"Brisk.","good":[],"awkward":[{"what":"a","why":"b","instead":"c"}],"lesson":"d"}' });
  const wise = await createOracle({ ask: () => claude }).judge({}, { kind: "entry", item: entry });
  assert.deepEqual([wise.by, wise.verdict, wise.awkward.length], ["claude", "Brisk.", 1]);
  assert.doesNotMatch(prompt, /neurotic|regard/);
  const broken = await createOracle({ ask: () => async () => ({ text: "no" }) }).judge({}, { kind: "entry", item: entry });
  assert.equal(broken.by, "rule");
});

test("Quill knows who reports to whom, no figures, and is shown the latest pictures", async () => {
  const boss = { name: "Dennis York", job: { title: "Chief Executive Officer", rank: 4, dept: "executive", team: null } };
  const head = { name: "Frank Osborne", job: { title: "Chief Financial Officer", rank: 3, dept: "cfo", team: null } };
  const calls = [];
  const claude = async (messages, options) => (calls.push({ messages, options }), { text: "Well." });
  const quill = createHelper({ ask: () => claude, people: () => [boss, head, ruth] });
  const pictures = [1, 2, 3, 4].map((n) => ({ n }));
  await quill.answer("What is this?", { images: pictures.slice(0, 2) });
  await quill.answer("And these?", { images: pictures.slice(2) });
  await quill.answer("So what?");
  const [first, , last] = calls;
  assert.match(first.messages[0].content, /Frank Osborne \(Chief Financial Officer\) reports to the CEO\. Ruth Vaughn \(Controller\) leads Accounting/);
  assert.doesNotMatch(first.messages[0].content, /\{facts\}|\$\d/);
  assert.deepEqual(last.options.images.map((p) => p.n), [2, 3, 4]);
  assert.match(last.messages[0].content, /can no longer see/);
  assert.match(last.messages[2].content, /picture 2 and 3 of the 3/);
  assert.equal(last.messages.at(-1).content, "So what?");
  quill.forget();
  await quill.answer("Plain");
  assert.equal("images" in calls.at(-1).options, false);
  assert.match(quillParts.RULES, /hierarchy/);
});

test("what is only said to you is remembered, without crowding out what you did", async () => {
  const journal = createJournal({}, () => 2);
  journal.begin({ who: ruth, line: "I've made a mess of the invoices.", room: "here", doing: "working", first: true });
  assert.equal(journal.end("You ended it."), null);
  assert.match(oracleParts.retell(journal.entries[0]), /made a mess of the invoices/);
  for (let n = 0; n < 200; n++) journal.note({ title: `Ruth came to your desk ${n}`, who: ruth, lines: [{ by: "them", text: `n${n}` }], seen: ["The player said not now."] });
  journal.scene({ who: ruth, room: "here", seen: [], lines: [] });
  assert.equal(journal.entries.length, 161);

  let prompt = "";
  const claude = async (messages) => ((prompt = messages[0].content), { text: "Hear them out." });
  const run = { state: { month: 2, mail: [{ m: 2, from: 1, by: "Ruth Vaughn", subject: "About the invoices", text: "I sent forty twice.", kind: "note", read: false }] }, ledger: { nameOf: () => "February" }, journal };
  const oracle = createOracle({ ask: () => claude });
  const { say } = await oracle.counsel(run, [{ role: "user", content: "What do I do about Ruth?" }]);
  assert.equal(say, "Hear them out.");
  assert.match(prompt, /I sent forty twice/);
  assert.match(prompt, /came to your desk|came to the player's desk/);
  assert.doesNotMatch(prompt, /neurotic|regard/);
});

test("something from long ago is brought back in full when it's asked about", async () => {
  require("../src/debrief.js");
  const journal = createJournal({}, () => 2);
  journal.note({ title: "Ruth came to your desk", who: ruth, lines: [{ by: "them", text: "The supplier ledger is out by forty thousand." }] });
  for (let n = 0; n < 100; n++) journal.note({ title: `Something ${n}`, seen: ["Nothing much."] });
  let prompt = "";
  const oracle = createOracle({ ask: () => async (messages) => ((prompt = messages[0].content), { text: "Yes." }) });
  const run = { state: { month: 2 }, ledger: { nameOf: () => "February" }, journal };
  await oracle.counsel(run, [{ role: "user", content: "Hello" }]);
  assert.doesNotMatch(prompt, /out by forty thousand/);
  await oracle.counsel(run, [{ role: "user", content: "What did Ruth tell me?" }]);
  assert.match(prompt, /out by forty thousand/);
});

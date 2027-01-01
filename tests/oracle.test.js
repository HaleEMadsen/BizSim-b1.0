// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
globalThis.GLOSSARY = { Churn: "Customers leaving." };
for (const name of ["journal", "buzz", "vantage", "oracle", "helper"]) require(`../src/${name}.js`);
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

const connor = { name: "Connor Quinn", job: { title: "Accountant", rank: 1, dept: "cfo", team: "Accounting" }, traits: { neuroticism: 12 }, regard: 9 };
const walkedIn = (journal) => journal.incident({ kind: "meeting", who: null, text: "You walked in on the Finance department meeting, and everyone stopped and looked at you.", grave: 0, room: "the conference room", present: [ruth, connor] });
const sorry = (who, more) => ({ kind: "apology", who, text: `You apologised to ${who.name}, at once. They accepted it.`, grave: 0, forgiven: true, ...more });

test("an apology joins what it was for, with the words, and the Oracle is told of both", async () => {
  const journal = createJournal({}, () => 1);
  const slip = walkedIn(journal);
  assert.equal(journal.incident(sorry(connor, { cause: "meeting" })), slip, "one story");
  journal.replied("Connor Quinn", "You: \u201cForgive me, everyone.\u201d\n\u201cIt happens. Once.\u201d");
  assert.equal(journal.entries.length, 1);
  const told = oracleParts.retell(slip);
  assert.match(told, /in the conference room/);
  assert.match(told, /Ruth Vaughn \(Controller\), Connor Quinn \(Accountant\)/);
  assert.match(told, /PLAYER: "Forgive me, everyone\."\nCONNOR: "It happens\. Once\."/);
  assert.doesNotMatch(JSON.stringify(slip), /neurotic|regard/);
  const byRule = oracleParts.plainly(slip);
  assert.match(byRule.awkward[0].what, /held up a meeting/);
  assert.match(byRule.good[0].what, /apologised/);
  // For something else, or to somebody else, it stands alone, and still says what it was for.
  const other = journal.incident(sorry(ruth, { cause: "bump" }));
  assert.notEqual(other, slip);
  assert.match(oracleParts.plainly(other).awkward[0].what, /walked into/);
});

test("the Oracle sees a small moment with what led to it, and the player's history with those people", async () => {
  let month = 1;
  const journal = createJournal({}, () => month);
  journal.scene({ who: ruth, room: "here", seen: [], lines: [{ by: "you", text: "How does the close work?" }, { by: "them", text: "Slowly." }] });
  month = 2;
  walkedIn(journal);
  // As an older save has it: nothing says what it was for.
  const apology = journal.incident(sorry(connor));
  journal.scene({ who: connor, room: "here", seen: [], lines: [{ by: "you", text: "No hard feelings?" }, { by: "them", text: "None." }] });
  month = 3;
  walkedIn(journal);
  const run = { state: { month: 3 }, ledger: { nameOf: (m) => `month ${m}` }, journal };
  const { text } = oracleParts.threadOf(run, apology);
  assert.match(text, /JUST BEFORE IT[^]*walked in on the Finance department meeting[^]*AFTER IT[^]*No hard feelings/);
  assert.match(text, /Connor Quinn \(Accountant\), known since month 2\. In all, the player disturbed a meeting twice, apologised once, talked once/);
  let prompt = "";
  const oracle = createOracle({ ask: () => async (messages) => ((prompt = messages[0].content), { text: '{"verdict":"Small."}' }) });
  await oracle.judge(run, { kind: "entry", item: apology });
  assert.equal(prompt.split("No hard feelings").length, 2, "told once");
  assert.match(text, /disturbed a meeting: twice, lately in month 2, month 3/);
});

test("cards and habits outlast the entries, count courtesies, and are made for an older save", () => {
  const state = {};
  const journal = createJournal(state, () => 4);
  walkedIn(journal);
  journal.incident(sorry(connor, { cause: "meeting" }));
  for (let n = 0; n < 3; n++) assert.equal(journal.incident({ kind: "greeted", who: connor, text: "", grave: 0 }), null);
  assert.equal(journal.entries.length, 1);
  assert.match(journal.card("Connor Quinn").moments[0].text, /apology followed, and was accepted/);
  for (let n = 0; n < 130; n++) journal.scene({ who: ruth, room: "here", seen: [], lines: [{ by: "you", text: `Question ${n}?` }] });
  assert.ok(!journal.entries.some((e) => e.tag === "meeting"), "the entry itself has gone");
  const run = { state: { month: 4 }, ledger: { nameOf: (m) => `month ${m}` }, journal };
  assert.match(oracleParts.cardFor(run, "Connor Quinn"), /disturbed a meeting once, had an apology accepted once, said hello 3 times\.\n\* month 4: the player walked in on/i);
  assert.match(oracleParts.habitsOf(run), /said hello: 3 times/);
  assert.equal(journal.card("Ruth Vaughn").moments.length, 6);
  assert.ok(oracleParts.around(run, "What about Connor?").includes("WHOM THEY'RE ASKING ABOUT\nConnor Quinn"));
  assert.ok(JSON.stringify(state.people).length < 4000);
  assert.doesNotMatch(JSON.stringify(state), /neurotic|regard/);
  const { people, habits, ...older } = JSON.parse(JSON.stringify(state));
  const again = createJournal(older, () => 4);
  assert.equal(again.card("Ruth Vaughn").counts.talk, journal.entries.length);
});

/** A talk of `turns` turns, the player's being `said(n)`. */
function longTalk(journal, turns, said = (n) => `Line ${n}, just so you know.`) {
  journal.begin({ who: ruth, line: "Yes?", room: "here", doing: "working", refused: false });
  for (let n = 0; n < turns; n++) {
    journal.said(said(n));
    journal.heard(`Answer ${n}.`, null);
  }
  return journal.end("You ended it.");
}

test("the latest conversation is kept word for word, and the one before it is cut short", async () => {
  const journal = createJournal({}, () => 2);
  const first = longTalk(journal, 60);
  assert.equal(journal.latest(), first);
  assert.equal(first.lines.length, 121);
  journal.incident({ kind: "bump", who: connor, text: "You walked into Connor Quinn.", grave: 0 });
  assert.equal(first.lines.length, 121, "a collision isn't a conversation");
  let prompt = "";
  const oracle = createOracle({ ask: () => async (messages) => ((prompt = messages[0].content), { text: "Yes." }) });
  await oracle.counsel({ state: { month: 2 }, ledger: { nameOf: () => "February" }, journal }, [{ role: "user", content: "How did that go?" }]);
  for (const n of [0, 30, 59]) assert.match(prompt, new RegExp(`Line ${n}, just`));
  const second = longTalk(journal, 2, () => "x".repeat(900));
  assert.equal(journal.latest(), second);
  assert.equal(second.lines[1].text.length, 900);
  assert.equal(first.lines.length, 24);
});

test("a debrief quotes only what was said, gives one thing to practice, and looks for it next time", async () => {
  const journal = createJournal({}, () => 2);
  const run = { state: { month: 2 }, ledger: { nameOf: () => "February" }, journal };
  const prompts = [];
  const say = { verdict: "You let them off.", moments: [{ said: "\u201cLine 1, just so\u2026\u201d", good: false, landed: "They shrugged.", better: "I need it by Friday." }, { said: "I never said this.", good: true, landed: "Well." }], tips: [{ skill: "firm", tip: "Say it once." }], practice: "Ask for one thing with a date.", did: "" };
  const oracle = createOracle({ ask: () => async (messages) => (prompts.push(messages[0].content), { text: JSON.stringify(say) }) });
  const reading = await oracle.judge(run, { kind: "entry", item: longTalk(journal, 3) });
  assert.deepEqual(reading.moments.map((x) => x.said), ["Line 1, just so\u2026"]);
  assert.match(prompts[0], /HOLD THE LINE/);
  assert.match(prompts[0], /haven't given them anything to practice/);
  assert.equal(journal.drillFor().drill, "Ask for one thing with a date.");
  Object.assign(say, { practice: "Ask, then wait.", did: "partly" });
  const next = await oracle.judge(run, { kind: "entry", item: longTalk(journal, 3) });
  assert.match(prompts[1], /LAST TIME \(after talking to Ruth Vaughn\): Ask for one thing with a date\./);
  assert.equal(next.before, "Ask for one thing with a date.");
  assert.deepEqual(journal.drills().map((x) => x.did), ["partly", null]);
});

test("without Claude, a debrief goes by what can be counted", async () => {
  const journal = createJournal({}, () => 2);
  const item = longTalk(journal, 4, () => "Sorry, I just wanted to say maybe that it's late.");
  const { tips, note } = await createOracle({ ask: () => null }).judge({ state: { month: 2 }, ledger: { nameOf: () => "" }, journal }, { kind: "entry", item });
  assert.ok(note);
  assert.match(tips[0].tip, /sorry 4 times/);
  assert.equal(journal.drillFor(), null);
});

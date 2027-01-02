// Run with:  node --test
// Presentations: when they come, what's asked, how they're marked, and that old saves survive.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "cases", "numbers", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives"]) require(`../src/library/${name}.js`);
const { haggle } = require("./talks.js");
for (const name of ["speech"]) require(`../src/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, createLedger, seedFrom, CAPSTONES, CAPSTONE_TURNS, GLOSSARY, AREAS, SURPRISES, dollars, percent, podiumParts, createSpeech, voiceOf, googleParts, speechParts } = globalThis;

const bad = /undefined|NaN|null|\[object|Infinity/;
function start({ seed = 1, outlook = "base", ask, saved } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, ask, saved });
}
const TALK = { parts: ["We should stop the weekly report, because it costs us forty hours a month and nobody reads it.", "I'd rather put the time into answering customers. If they miss it by June we bring it back."], seconds: 200, spoken: true, pages: [{ text: "Stop the report" }, { text: "40 hours a month" }] };
/** Forward to the first month with something to present. */
function untilAsked(run) {
  run.begin();
  while (!run.podium.waiting().length && run.state.month < 24) {
    while (run.crises.active()) run.crises.state.now = null;
    run.endMonth();
    run.state.phase = "work";
    run.goOn();
  }
  return run.podium.waiting()[0];
}

test("every capstone makes sense whenever it can come up", () => {
  const ids = new Set();
  for (const c of CAPSTONES) {
    assert.ok(!ids.has(c.id));
    ids.add(c.id);
    assert.ok(AREAS[c.area] && c.ceo && c.title, c.id);
    assert.ok(new Set(c.pool).size >= 10, c.id);
    for (const term of c.pool) assert.ok(GLOSSARY[term], `${c.id}: ${term}`);
    for (const look of c.looks) for (const p of look.split("|").slice(1)) assert.doesNotThrow(() => new RegExp(p, "i"));
    for (const history of ["winner", "plodder", "cautionary-tale"]) {
      const ledger = createLedger(history);
      for (let n = c.q[0]; n <= c.q[1]; n++) for (const m of [n * 3 - 2, n * 3 - 1]) {
        const text = c.brief({ c: ledger.facts(m), $: dollars, pct: percent });
        assert.ok(text.length > 100 && !bad.test(text) && !/\(\$|-\d/.test(text), `${c.id} ${history} Q${n}: ${text}`);
      }
    }
  }
  for (const turn of Object.values(CAPSTONE_TURNS)) assert.ok(!bad.test(turn("the flood")));
});

test("there's about one presentation a year", () => {
  let [talks, briefings] = [0, 0];
  const games = 12;
  for (let seed = 1; seed <= games; seed++) {
    const run = start({ seed });
    run.begin();
    for (let guard = 0; guard < 80 && run.state.month < 60; guard++) {
      const s = run.state.waiting && SURPRISES.find((x) => x.id === run.state.waiting.id);
      if (s) run.podium.after(s);
      run.crises.state.now = null;
      run.endMonth();
      run.state.phase = "work";
      if (!run.goOn()) break;
    }
    talks += run.podium.list.filter((x) => x.kind === "capstone").length;
    briefings += run.podium.list.filter((x) => x.kind === "briefing").length;
    const themes = run.podium.list.filter((x) => x.theme).map((x) => x.theme);
    assert.equal(new Set(themes).size, themes.length, "none comes twice");
  }
  assert.ok(talks / games >= 3.8 && talks / games <= 6.2, `${talks / games} in five years`);
  for (const s of SURPRISES) assert.ok(GLOSSARY[s.teach[0]], s.id);
  assert.ok(briefings / games >= 0.5 && briefings / games <= 5, `${briefings / games} briefings`);
});

test("without Claude it's asked, answered, marked and remembered", async () => {
  const run = start({ seed: 3 });
  const item = untilAsked(run);
  assert.equal(item.kind, "capstone");
  assert.equal(item.terms.length, 3);
  assert.ok(run.state.mail.some((m) => m.podium === item.id && !bad.test(m.text)));
  const qa = [];
  for (let n = 0; n < run.podium.asked(item); n++) {
    const q = await run.podium.question(item, TALK, qa);
    assert.ok(q.text && !bad.test(q.text), q.text);
    assert.ok(q.who !== run.boss.id && !qa.some((x) => x.who === q.who), "a different head each time");
    qa.push({ ...q, answer: `${item.terms[0]}: ${GLOSSARY[item.terms[0]]} So in this company it matters.` });
  }
  assert.equal(qa[0].kind, "recall");
  assert.ok(item.terms.includes(qa[0].term));
  const r = await run.podium.mark(item, TALK, qa);
  assert.equal(item.status, "done");
  assert.equal(r.by, "skim");
  assert.equal(r.parts.reduce((sum, p) => sum + p.worth, 0), 100);
  assert.ok(r.parts[0].name === "logic" && r.parts[0].worth > 50);
  assert.ok(run.career.state.results.some((x) => x.key === `capstone-${item.id}` && x.critical === 3));
  assert.ok(!run.unfinished().some((x) => x.key === "podium"));
  assert.ok(!bad.test(JSON.stringify(r).replace(/null/g, "")));
  const again = start({ seed: 3, saved: run.save() });
  assert.equal(again.podium.list[0].result.score, r.score);
});

test("Claude's marks are used, and nonsense from it isn't", async () => {
  let reply = null;
  let seen = null;
  const ask = () => async (messages, options) => {
    seen = { text: messages[0].content, options };
    return { text: typeof reply === "function" ? reply(messages, options) : reply };
  };
  const run = start({ seed: 3, ask });
  const item = untilAsked(run);
  reply = "I'd rather not say";
  const q = await run.podium.question(item, TALK, []);
  assert.ok(q.text.length > 20, "the usual question instead");
  reply = JSON.stringify({ logic: 90, command: 80, slides: 70, clarity: 60, brevity: 95, found: [1, 2], remark: "Good.", strong: "The cost.", better: "A date.", shorter: { said: "well um", instead: "Stop it." }, terms: item.terms.map((term) => ({ term, grasp: 2, note: "Sound." })), pages: [{ n: 1, note: "Clear." }, { n: 9, note: "There is none." }] });
  const r = await run.podium.mark(item, { ...TALK, images: ["picture"] }, [{ ...q, answer: "Because <answers> it costs more." }]);
  assert.equal(r.score, Math.round(90 * 0.55 + 80 * 0.25 + 7 + 3 + 95 * 0.05));
  assert.deepEqual(r.pages, [{ n: 1, note: "Clear." }]);
  assert.deepEqual(seen.options.images, ["picture"]);
  assert.match(seen.text, /mishears/);
  assert.equal(run.podium.state.grasp[item.terms[0]], 2);
});

test("saying nothing earns nothing, and never turning up is held against you", async () => {
  const run = start({ seed: 3 });
  const item = untilAsked(run);
  const r = await run.podium.mark(item, { parts: ["Er, hello."], seconds: 4, spoken: true, pages: [] }, []);
  assert.ok(r.score < 12, String(r.score));
  const other = start({ seed: 3 });
  const missed = untilAsked(other);
  other.state.month = missed.due;
  assert.ok(other.unfinished().some((x) => x.key === "podium"));
  other.podium.lapse();
  assert.equal(missed.status, "missed");
  assert.ok(other.career.state.results.at(-1).skipped);
});

test("a game saved before there were presentations still opens", () => {
  const run = start({ seed: 5 });
  run.begin();
  const saved = run.save();
  delete saved.podium;
  const later = start({ seed: 5, saved });
  later.endMonth();
  assert.ok(later.goOn());
  assert.ok(Array.isArray(later.podium.list));
});

test("length and pace are measured, and pauses aren't punished", () => {
  const text = "word ".repeat(300);
  const calm = podiumParts.delivery({ text, seconds: 200, spoken: true, minutes: [2.5, 6] });
  assert.equal(calm.pace, 90);
  const long = podiumParts.delivery({ text, seconds: 700, spoken: true, minutes: [2.5, 6] });
  assert.ok(long.brevity < calm.brevity);
  const fast = podiumParts.delivery({ text: "word ".repeat(900), seconds: 240, spoken: true, minutes: [2.5, 6] });
  assert.match(fast.notes.join(" "), /quick/);
  assert.equal(podiumParts.delivery({ text, minutes: [2.5, 6] }).pace, null, "typed words have no pace");
});

// ---- voices

test("voices fit the people", () => {
  assert.equal(voiceOf({ sex: "man", age: "old", name: "A" }).voice, "buttery");
  assert.equal(voiceOf({ sex: "man", age: "young", name: "A" }).voice, "buttery");
  const women = ["young", "middle-aged", "old"].map((age) => voiceOf({ sex: "woman", age, name: "A" }));
  assert.equal(new Set(women.map((v) => v.voice)).size, 3);
  assert.ok(!women.some((v) => v.voice === "buttery"));
  assert.ok(women[0].rate > women[2].rate);
});

const settle = () => new Promise((done) => setTimeout(done, 5));
function pretend() {
  const on = {};
  const mic = { onPartial: (f) => (on.partial = f), onFinal: (f) => (on.final = f), onState: (f) => (on.state = f), start: async () => on.state({ state: "listening" }), stop: async () => on.state({ state: "idle", reason: "stopped" }) };
  const said = [];
  let fail = null;
  const tts = { onLine: (f) => (on.line = f), add: async (lines) => { if (fail) throw { code: fail }; said.push(...lines); on.line({ id: lines[0].id }); }, stop: async () => {} };
  return { on, said, mic, tts, failWith: (code) => (fail = code), use: async (name) => ({ dictation: mic, tts })[name] ?? null, store: { getItem: () => null, setItem() {} } };
}

test("four seconds of silence end a turn, and a shorter pause doesn't", async (t) => {
  const p = pretend();
  const speech = createSpeech(p);
  await settle();
  t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  let done = null;
  speech.listen({ onWords() {} }).then((it) => (done = it));
  p.on.final({ text: "First, the cost. " });
  t.mock.timers.tick(3900);
  await null;
  p.on.partial({ text: "And then" });
  t.mock.timers.tick(3900);
  for (let n = 0; n < 5; n++) await null;
  assert.equal(done, null);
  p.on.final({ text: "and then the gain." });
  t.mock.timers.tick(4001);
  for (let n = 0; n < 10; n++) await null;
  assert.equal(done.text, "First, the cost. and then the gain.");
  assert.equal(done.reason, "stopped");
});

test("while presenting, silence never ends it", async (t) => {
  const p = pretend();
  const speech = createSpeech(p);
  await settle();
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let done = false;
  speech.listen({ onWords() {}, patience: 0 }).then(() => (done = true));
  p.on.final({ text: "Look at this figure." });
  t.mock.timers.tick(60000);
  for (let n = 0; n < 10; n++) await null;
  assert.equal(done, false);
});

test("a tired or refused voice leaves the words, and doesn't ask again at once", async () => {
  const p = pretend();
  const speech = createSpeech(p);
  await settle();
  assert.equal(await speech.say({ sex: "man", age: "old", name: "Tom" }, "Good morning."), true);
  assert.equal(p.said[0].voice, "buttery");
  p.failWith("rate_limited");
  assert.match((await speech.say({ sex: "man", age: "old", name: "Tom" }, "Good morning.")).trouble, /rest/);
  assert.equal(speech.willSpeak(), false);
  const none = createSpeech({ use: async () => null, store: p.store });
  await settle();
  assert.equal(none.canSpeak() || none.canHear(), false);
});

test("slides are found however the file comes wrapped", () => {
  const data = Buffer.from("%PDF-1.4 a small file that stands for a deck of slides").toString("base64");
  for (const result of [{ payload: { id: "1", content: data } }, { content: [{ type: "text", text: JSON.stringify({ content: data }) }] }, { content: [{ type: "resource", resource: { uri: "x", blob: data } }] }])
    assert.equal(Buffer.from(googleParts.bytesIn(result)).toString().slice(0, 4), "%PDF");
  assert.equal(googleParts.bytesIn({ content: [{ type: "text", text: "No such file" }] }), null);
});

test("closing the game after the talk doesn't buy a second one", async () => {
  require("../src/speaking.js");
  globalThis.slidePictures = async () => [];
  const run = start({ seed: 2 });
  const item = untilAsked(run);
  Object.assign(item, { floor: { parts: TALK.parts, seconds: 200, spoken: true }, answered: [] });
  const heard = [];
  const stage = { line: async (who, text) => heard.push(text), ponder() {}, ask: async () => "Because it costs forty hours a month." };
  let kept = 0;
  await playPodium({ stage, speech: {}, run, item, keep: () => kept++ }); // there's no floor to stand on here: it would throw
  assert.equal(item.status, "done");
  assert.ok(item.said.includes("weekly report") && item.qa.length === run.podium.asked(item) && kept > item.qa.length);
  assert.ok(!item.floor && !item.answered && !heard.some((text) => /Phones away/.test(text)));
});

test("Claude is told to make allowances for words that were spoken, and only for those", async () => {
  const p = pretend();
  const speech = createSpeech(p);
  await settle();
  const asked = [];
  const plain = Object.assign(async (messages) => (asked.push(messages), { text: "" }), { limits: async () => ({ images: 1 }) });
  const claude = speech.forgive(plain);
  assert.equal(speech.forgive(null), null);
  assert.deepEqual(await claude.limits(), { images: 1 });
  const say = (content) => [{ role: "user", content: "You are Tom." }, { role: "user", content }];
  await claude(say("Hello there, I am the new apprentice"));
  assert.equal(asked.at(-1)[1].content, "Hello there, I am the new apprentice"); // typed
  speech.listen({ onWords() {} });
  p.on.final({ text: "hello there i'm the knew a prentice " });
  await speech.finish();
  const mine = say(`The apprentice says: ${JSON.stringify("Hello there, I'm the knew a prentice.")}`);
  await claude(mine);
  assert.match(asked.at(-1)[1].content, /written down by a machine/);
  assert.equal(asked.at(-1)[0].content, "You are Tom.");
  assert.doesNotMatch(mine[1].content, /machine/); // the record isn't touched
  await claude("They said: So, hello there. I'm the new apprentice!"); // put right by hand
  assert.match(asked.at(-1), /machine/);
  await claude(say("What's the price?"));
  assert.doesNotMatch(asked.at(-1)[1].content, /machine/);
});
test("A short answer counts as spoken only while it's fresh, and every computer has its own dictation", () => {
  const { holds, otherWay } = speechParts;
  assert.ok(holds("They answered: Yes, please.", ["yes please"]));
  assert.ok(!holds("They answered: Yes, please.", ["yes please", "one", "two"]));
  assert.ok(!holds("Yesterday", ["yes"]));
  assert.match(otherWay("Mozilla (Windows NT 10.0)"), /Windows key and H/);
  assert.match(otherWay("iPhone; like Mac OS X"), /keyboard/);
});

// Run with:  node --test
// The small frictions of a day: half-said instructions, owed figures, people with a second, clashes and bunting.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "epilogue", "verdict"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "finance-office", "finance-office-talks", "finance-office-later"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, VAGUE, WAITS, CLASHES, SECONDS, OCCASIONS, LIBRARY, FINANCE_WORK, JOBS, weighQuestion } = globalThis;

const bad = /undefined|NaN|\bnull\b|\[object|Infinity|\{\w+\}|\|/;

function start({ seed = 1, outlook = "base", saved, track = null, ask } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  return createRun({ seed, crew, company, saved, track, ask });
}
/** Put a piece of work on the desk, as if it had just been sent. */
function hand(run, id, kind = "lib") {
  const from = (kind === "fin" ? FINANCE_WORK : LIBRARY).find((t) => t.id === id);
  const key = `${kind}-${id}`;
  const work = { kind, id, key, given: run.state.month, due: run.state.month, size: 1, area: from.area, title: from.title, critical: 1, status: "open", notes: [], questions: [] };
  run.state.work[key] = work;
  if (!run.state.order.includes(key)) run.state.order.push(key);
  return work;
}
/** Go through the months without doing any of the work. */
function pass(run, months, each = () => {}) {
  if (!run.state.month) run.begin();
  for (let k = 0; k < months; k++) {
    each(run);
    for (const work of run.open()) work.status = "done", work.result = { score: 60, parts: [], written: {} };
    run.state.phase = "work";
    if (run.goOn() === null) return;
  }
}

test("every half-said instruction and every owed figure belongs to a real assignment", () => {
  for (const id of Object.keys(VAGUE)) {
    const list = id.startsWith("f-") ? FINANCE_WORK : LIBRARY;
    assert.ok(list.some((t) => t.id === id), id);
    assert.equal(VAGUE[id].length, 2, id);
  }
  for (const [id, wait] of Object.entries(WAITS)) if (wait) assert.ok(JOBS.some((j) => j.title === wait.who), `${id}: ${wait.who}`);
  for (const c of CLASHES) {
    for (const who of [c.a, c.b]) assert.ok(who === "boss" || JOBS.some((j) => j.title === who), `${c.id}: ${who}`);
    assert.deepEqual(c.ways.map((w) => w[1]).filter((x) => x === 3), [3], c.id);
  }
});

test("the missing figure is found in every brief, whatever was rolled", () => {
  const missed = new Set();
  for (const seed of [1, 2, 3, 4]) for (const track of [null, "cfo"]) {
    const run = start({ seed, track, outlook: ["bull", "base", "bear"][seed % 3] });
    run.begin();
    run.state.month = 5 + seed * 3;
    for (const [id, wait] of Object.entries(WAITS)) {
      if (!wait || id.startsWith("f-") !== Boolean(track)) continue;
      const work = hand(run, id, track ? "fin" : "lib");
      const cut = run.waiting.cut(work.key);
      if (!cut) { missed.add(id); continue; }
      work.wait = { who: run.holder(wait.who).id, name: run.holder(wait.who).name, what: wait.what, left: 5, chased: [], over: false };
      const seen = run.waiting.brief(work.key);
      assert.match(seen, /is sending this figure/);
      assert.equal(cut.join(""), run.task(work.key).brief);
      assert.ok(!bad.test(cut[1]), cut[1]);
    }
  }
  assert.deepEqual([...missed], []);
});

test("asking what it's for beats asking what they mean", () => {
  const aim = VAGUE["cost-cuts"][1];
  assert.ok(weighQuestion("What?", aim) < 30);
  assert.ok(weighQuestion("Can you explain this please?", aim) < 55);
  assert.ok(weighQuestion("I have no idea what you want from me here, sorry.", aim) < 55);
  assert.ok(weighQuestion("What is it for, and what would a good result look like?", aim) >= 55);
  assert.ok(weighQuestion("So you want me to find savings in the monthly bill that customers won't notice?", aim) >= 55);
  assert.ok(weighQuestion("What decision are you trying to make with this, and who will read it?", aim) >= 70);
});

test("a vague instruction hides the brief until it's asked about, and is marked once", async () => {
  const run = start();
  run.begin();
  const work = hand(run, "cost-cuts");
  work.fuzzy = { turns: [], left: null };
  assert.ok(run.intent.isVague(work.key));
  for (const p of run.crew.people) assert.ok(!run.topics(p).some((t) => t.key === work.key), "nobody has a view on what nobody understands");
  const first = await run.intent.question(work.key, "What do you mean?");
  assert.equal(first.clear, false);
  const mails = run.state.mail.length;
  const second = await run.intent.question(work.key, "What is it for? What does done look like to you?");
  assert.ok(second.clear);
  assert.equal(run.intent.isVague(work.key), false);
  assert.equal(run.state.mail.length, mails + 1);
  assert.ok(run.state.mail.at(-1).text.includes(run.task(work.key).brief));
  const marks = run.career.state.results.filter((r) => r.key === `intent-${work.key}`);
  assert.equal(marks.length, 1);
  assert.ok(marks[0].score >= 55 && marks[0].score < 90);
  assert.equal(await run.intent.question(work.key, "And why?"), null);
});

test("Claude weighs the question when it's there, and the rules do when it isn't up to it", async () => {
  const replies = ['{"score": 88, "say": "Fair. It\'s for the board."}', "I'd rather not"];
  const run = start({ ask: () => async () => ({ text: replies.shift() }) });
  run.begin();
  for (const id of ["cost-cuts", "moat"]) hand(run, id).fuzzy = { turns: [], left: null };
  const answer = await run.intent.question("lib-cost-cuts", "Hm, tell me more");
  assert.deepEqual([answer.clear, answer.say], [true, "Fair. It's for the board."]);
  const other = await run.intent.question("lib-moat", "What is it for, and who will read it?");
  assert.ok(other.clear && other.failed);
});

test("some bosses notice by themselves, and time brings it", () => {
  const run = start();
  run.begin();
  const work = hand(run, "moat");
  work.fuzzy = { turns: [], left: 30 };
  for (let t = 0; t < 40; t += 5) run.tick(5);
  assert.equal(work.fuzzy.over, "self");
  assert.match(run.arrivals()[0], /thought again/);
  assert.ok(!run.career.state.results.some((r) => r.key.startsWith("intent-")), "their mistake isn't marked against you");
});

test("chasing: a reason works better than a nudge, copying the boss works at once and costs", () => {
  const tally = { nudge: 0, why: 0, boss: 0 };
  const cost = { nudge: 0, why: 0, boss: 0 };
  for (let seed = 1; seed <= 40; seed++) for (const how of Object.keys(tally)) {
    const run = start({ seed });
    run.begin();
    const work = hand(run, "receivables");
    const p = run.holder("Accountant");
    work.wait = { who: p.id, name: p.name, what: WAITS.receivables.what, left: null, chased: [], over: false };
    const before = p.regard;
    const answer = run.waiting.chase(work.key, how, 100);
    assert.ok(!bad.test(answer.say), answer.say);
    tally[how] += answer.soon;
    cost[how] += p.regard - before;
    for (let t = 0; t < 200; t += 5) run.tick(5);
    assert.equal(work.wait.over, "sent");
    assert.equal(run.waiting.brief(work.key), run.task(work.key).brief);
  }
  assert.ok(tally.boss === 40 && tally.why > tally.nudge, JSON.stringify(tally));
  assert.ok(cost.boss < -80 && cost.why > 0, JSON.stringify(cost));
});

test("you can go and get it yourself, unless they can't stand you", () => {
  const run = start();
  run.begin();
  const work = hand(run, "receivables");
  const p = run.holder("Accountant");
  work.wait = { who: p.id, name: p.name, what: WAITS.receivables.what, left: null, chased: [], over: false };
  const mine = () => run.topics(p).find((t) => t.key === `wait:${work.key}`);
  p.regard = -90;
  assert.ok(mine().cold && !mine().text);
  p.regard = 5;
  run.hear(p, mine(), "It's a lot.");
  assert.equal(work.wait.over, "told");
  assert.equal(mine(), undefined);
});

test("a figure that never came moves the work on a month, and only silence costs trust", () => {
  for (const chased of [true, false]) {
    const run = start();
    run.begin();
    const work = hand(run, "receivables");
    const p = run.holder("Accountant");
    work.wait = { who: p.id, name: p.name, what: WAITS.receivables.what, left: null, chased: chased ? [{ how: "nudge", say: "", t: 0 }] : [], over: false };
    for (const other of run.open()) if (other !== work) other.status = "moved";
    const { trust } = run.career.state;
    run.endMonth();
    assert.equal(work.status, "open");
    assert.equal(work.due, 2);
    assert.equal(run.career.state.trust < trust, !chased);
  }
});

test("who wants a second depends on what they're like, and so does how they take a no", () => {
  const kinds = {};
  for (let seed = 1; seed <= 30; seed++) {
    const run = start({ seed });
    run.begin();
    run.interruptions.state.next = 1;
    assert.equal(run.disturb(2), "comes");
    const { p, kind, ask } = run.interruptions.now();
    assert.ok(ask && !bad.test(ask));
    (kinds[kind] ??= []).push(p.traits);
    const before = p.regard;
    const how = ["now", "later", "no"][seed % 3];
    const text = run.interruptions.answer(how);
    assert.ok(text && !bad.test(text), text);
    assert.ok(how === "now" ? p.regard > before : how === "no" ? p.regard <= before : p.regard === before);
    assert.equal(run.interruptions.now(), null);
  }
  assert.ok(Object.keys(kinds).length > 3, Object.keys(kinds).join());
  for (const t of kinds.fret ?? []) assert.ok(t.neuroticism > 50);
  for (const t of kinds.chat ?? []) assert.ok(t.extraversion > 50);
  for (const s of SECONDS) assert.ok(s.ask.length > 1);
});

test("ten minutes: the shy don't come back, and going to see them makes up for it", () => {
  const run = start({ seed: 3 });
  run.begin();
  const p = run.crew.people.find((q) => !q.remote && q.job.rank === 1);
  p.traits.extraversion = 10;
  run.interruptions.state.now = { id: p.id, name: p.name, kind: "fret", ask: "Sorry?", left: 40 };
  run.interruptions.answer("later");
  assert.equal(run.interruptions.state.owed.length, 1);
  const before = p.regard;
  run.wrote(p, [["you", "You wanted a word?"]]);
  assert.equal(run.interruptions.state.owed.length, 0);
  assert.ok(p.regard > before);
});

test("frictions are rare over whole careers, and never in a month with something bigger", () => {
  let [vague, waits, clashes, months, on] = [0, 0, 0, 0, 0];
  const styles = {};
  const runs = 16;
  for (let seed = 1; seed <= runs; seed++) {
    const track = seed % 4 ? null : "cfo";
    const run = start({ seed, track, outlook: ["bull", "base", "bear"][seed % 3] });
    pass(run, 60, () => {
      for (const w of run.open()) assert.ok(!(w.fuzzy && w.wait), "one trouble at a time");
      const item = run.clashes.pending();
      if (item) {
        assert.ok(!run.pacing.busy(run.state.month));
        const v = run.clashes.view(item);
        for (const text of [v.title, ...v.notes, ...v.ways]) assert.ok(!bad.test(text), text);
        const out = run.clashes.settle(item, seed % 4);
        for (const text of [out.after, out.sore ?? "", out.best ?? "", out.lesson]) assert.ok(!bad.test(text), text);
        clashes++;
      }
      months++;
      on += Boolean(run.occasions.now());
    });
    for (const mail of run.state.mail) assert.ok(!/undefined|NaN|\[object/.test(mail.text), mail.text);
    const n = Object.values(run.state.work).filter((w) => w.fuzzy).length;
    (styles[run.ceo.style] ??= []).push(n);
    vague += n;
    waits += Object.values(run.state.work).filter((w) => w.wait).length;
  }
  assert.ok(vague / runs > 1.5 && vague / runs < 9);
  assert.ok(waits / runs > 1 && waits / runs < 5);
  assert.ok(clashes / runs > 0.8 && clashes / runs <= 4);
  assert.ok(on / months > 0.3 && on / months < 0.65);
});

test("the office's calendar: the same for a save, different each year, sober in bad times", () => {
  const run = start({ seed: 5 });
  run.begin();
  const all = Array.from({ length: 60 }, (_, k) => run.occasions.of(k + 1)?.id ?? null);
  const again = start({ seed: 5 });
  assert.deepEqual(Array.from({ length: 60 }, (_, k) => again.occasions.of(k + 1)?.id ?? null), all);
  const years = [0, 1, 2, 3, 4].map((y) => all.slice(y * 12, y * 12 + 12).join());
  assert.equal(new Set(years).size, 5);
  for (const o of OCCASIONS) assert.ok(o.note && o.talk && o.title && !bad.test(o.note + o.talk + o.title));
  const m = all.indexOf("crunch") + 1;
  assert.ok(m > 0);
  run.state.month = m;
  run.occasions.month();
  assert.equal(run.occasions.dusk(), 0);
  let told = 0;
  for (let t = 0; t < 420; t += 5) told += run.occasions.tick(5) === "late";
  assert.equal(told, 1);
  assert.equal(run.occasions.dusk(), 1);
});

test("a save from before any of this opens and goes on", () => {
  const run = start({ seed: 2 });
  pass(run, 5);
  const saved = run.save();
  for (const name of ["intent", "owing", "seconds", "clashes", "occasions"]) delete saved[name];
  const again = start({ seed: 2, saved });
  assert.equal(again.clashes.pending(), null);
  assert.equal(again.disturb(5), null);
  pass(again, 4);
  assert.ok(again.state.month > 8);
});

test("the Oracle hears of whoever came to the desk, and of what they said", () => {
  const run = start({ seed: 3 });
  run.begin();
  run.interruptions.state.next = 1;
  run.state.phase = "work";
  run.state.surprise = null;
  assert.equal(run.disturb(2), "comes");
  const { p, ask } = run.interruptions.now();
  const said = run.interruptions.answer("now");
  const entry = run.journal.entries.at(-1);
  assert.equal(entry.title, `${p.name} came to your desk`);
  assert.equal(entry.lines[0].text, ask);
  assert.ok(entry.seen.some((line) => line.includes(said)));
});

test("the Oracle hears of an email answered and a question sent back", async () => {
  const run = start({ seed: 4 });
  run.begin();
  const work = run.open()[0];
  await run.askAbout(work.key, "What is this for?");
  assert.match(run.journal.entries.at(-1).title, /Writing back to/);
  assert.equal(run.journal.entries.at(-1).lines[0].text, "What is this for?");
  await run.askAbout(work.key, "And by when?");
  assert.equal(run.journal.entries.filter((e) => /Writing back/.test(e.title)).length, 1);
});

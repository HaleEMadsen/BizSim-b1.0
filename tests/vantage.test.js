// Run with:  node --test
// What the Oracle knows of the player's choices: the tasks, the papers, who could help, and who was there.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
for (const name of ["rng", "ledger", "relations", "repute", "people", "nature", "company", "ceo", "judge", "career", "knowledge", "knowhow", "meetings", "journal", "buzz", "pace", "pacing", "turnover", "welcome", "apps", "happenings", "disaster", "orgplan", "zip", "papers", "workbooks", "reports", "formula", "finbooks", "bookmaker", "finbooks-manager", "finbooks-deputy", "google", "files", "confidence", "analyst", "hard", "trail", "trouble", "negotiation", "parley", "blindspot", "chairing", "lessons", "sitdown", "crisis", "sidelined", "reading", "numbers", "podium", "followup", "ownwords", "recall", "mentoring", "master", "skills", "finance", "tells", "routines", "smalltalk", "almanac", "library/friction", "library/lapses", "library/tokens", "library/occasions", "intent", "waiting", "interruptions", "clashes", "lapses", "tokens", "offices", "occasions", "ambitions", "aftermath", "dealings", "inbox", "outside", "exit", "run", "epilogue", "verdict", "debrief", "takeaway", "scrapbook", "vantage", "oracle"]) require(`../src/${name}.js`);
for (const name of ["odds", "turnover", "happenings", "disaster", "world", "story-winner", "story-plodder", "story-bear", "finance", "people", "strategy", "operations", "assistance", "paperwork", "disputes", "board", "tempers", "hard", "trouble", "flaws", "agendas", "surprises", "negotiations", "glossary", "intrigue", "crises", "sidelining", "capstones", "undercurrents", "ambitions", "inbox", "outside", "finance-outside", "trade", "trades", "concepts", "mannerisms", "routines", "lives", "finance-ideas", "finance-work", "finance-work-manager", "finance-work-deputy", "finance-work-small", "finance-work-firm", "cases", "numbers", "finance-office", "finance-office-talks", "finance-office-later"]) require(`../src/library/${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, LIBRARY, FINANCE_WORK, createOracle, vantage } = globalThis;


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

/** What Claude is sent when the Oracle is asked. */
async function sent(run, act) {
  let prompt = "";
  await act(createOracle({ ask: () => async (messages) => ((prompt = messages[0].content), { text: '{"verdict": "Yes."}' }) }));
  return prompt;
}
const ask = (run, text) => sent(run, (oracle) => oracle.counsel(run, [{ role: "user", content: text }]));

test("for every assignment, the Oracle sees the task and who could help, and never the answer", () => {
  for (const [track, list, kind] of [[null, LIBRARY, "lib"], ["cfo", FINANCE_WORK, "fin"]]) {
    const run = start({ track });
    run.begin();
    for (const { id, q } of list) {
      const work = hand(run, id, kind);
      work.given = Math.max(14, ((q?.[0] ?? 1) - 1) * 3 + 2); // some need a few closed quarters
      const t = run.task(work.key);
      const text = vantage.openWork(run, work);
      assert.doesNotMatch(text, /undefined|NaN|\[object|Infinity/, id);
      assert.ok(text.length < 3200, `${id}: ${text.length}`);
      if (t.ceo) assert.ok(!text.includes(t.ceo.slice(0, 50)), id);
      for (const view of [...Object.values(t.views ?? {}), ...(t.clues ?? []).map(([, clue]) => clue)]) assert.ok(!text.includes(String(view).slice(0, 50)), `${id}: ${view}`);
      delete run.state.work[work.key];
    }
  }
});

test("asked how to go about it, the Oracle knows the papers, who's been seen and where, and who hasn't", async () => {
  const run = start();
  run.begin();
  const [room, near] = ["the break room", []];
  run.journal.around(() => ({ room, near, desk: false }));
  const work = hand(run, LIBRARY.find((t) => t.papers?.[0] === "customers" && Object.keys(t.views ?? {}).length > 1).id);
  let text = await ask(run, "How do I go about this?");
  assert.match(text, /customer workbook[^;]*\), which they haven't opened/);
  assert.match(text, /don't do it for them/);
  const [dept] = Object.keys(run.task(work.key).views).filter((d) => run.headOf(d) !== run.boss);
  const p = run.headOf(dept);
  near.push({ name: p.name, title: p.job.title, doing: "working at their desk", far: 30 });
  assert.match(text, new RegExp(`not asked yet, by the notebook:[^\\n]*${p.name}`));
  run.hear(p, { key: work.key, text: "It depends on who counts." }, "Depends who's counting.");
  run.journal.looked(`files/customers@${work.key}`);
  text = await ask(run, "And now?");
  assert.match(text, /\), which they opened/);
  assert.match(text, new RegExp(`${p.name} \\([^)]*asked in [^)]*in the break room\\): "Depends who's counting."`));
  assert.match(text, new RegExp(`In the same room: ${p.name}`));
});

test("a moment keeps who else was there, and says if they could have helped", async () => {
  const run = start();
  run.begin();
  const work = hand(run, LIBRARY.find((t) => Object.keys(t.views ?? {}).includes("coo")).id);
  const [coo, other] = [run.headOf("coo"), run.crew.people.find((p) => p.job.rank === 1)];
  run.journal.around(() => ({ room: "the lobby", desk: false, near: [other, coo].map((p) => ({ name: p.name, title: p.job.title })) }));
  const entry = run.journal.incident({ kind: "bump", who: other, text: `You walked into ${other.name}.`, grave: 0, room: "the lobby" });
  assert.deepEqual(entry.near, [coo.name]);
  const text = await sent(run, (oracle) => oracle.judge(run, { kind: "entry", item: entry }));
  assert.match(text, new RegExp(`Others in the room at the time: ${coo.name}`));
  assert.match(text, new RegExp(`${coo.name} is worth asking about it, and hasn't been asked`));
  assert.ok(text.includes(work.title));
});

test("while work may still be handed in again, the Oracle isn't told the answers", async () => {
  const run = start();
  run.begin();
  const work = hand(run, LIBRARY.find((t) => t.pick && t.calc && Object.keys(t.views ?? {}).length).id);
  await run.submit(work.key, { text: "I'd wait, because the cost is certain.", pick: 0, calc: ["1"], split: [], spot: [], rank: null });
  const t = run.task(work.key);
  const view = Object.entries(t.views).find(([dept]) => run.headOf(dept) !== run.boss)[1];
  const look = () => sent(run, (oracle) => oracle.judge(run, { kind: "work", item: work }));
  work.sealed = true;
  const before = await look();
  for (const secret of [t.ceo.slice(0, 40), view.slice(0, 40), "would have chosen", "GOOD ANSWERS", ", it was "]) assert.ok(!before.includes(secret), secret);
  work.sealed = false;
  const after = await look();
  for (const known of [t.ceo.replace(/\s+/g, " ").slice(0, 40), view.slice(0, 40), "GOOD ANSWERS"]) assert.ok(after.includes(known), known);
});

test("what has been opened is remembered by month, and not without end", () => {
  const run = start();
  run.begin();
  for (let n = 0; n < 200; n++) run.journal.looked(`files/report:${n}:cfo`);
  run.journal.looked("files/report:199:cfo");
  const { pages } = run.journal.looks();
  assert.equal(Object.keys(pages).length, 90);
  assert.deepEqual(pages["files/report:199:cfo"], [1]);
});

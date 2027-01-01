// Run with:  node --test
// Whether colleagues know their own jobs, the company, and who to send you to, and nothing they shouldn't.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
require("../assets/ledger.js");
require("../assets/detail.js");
const page = require("node:fs").readFileSync(require("node:path").join(__dirname, "../index.html"), "utf8");
const scripts = [...page.matchAll(/<script src="(src\/[^"]+)"/g)].map((m) => m[1]);
for (const file of scripts.slice(0, scripts.indexOf("src/run.js") + 1)) require(`../${file}`);
if (!globalThis.createTalk) require("../src/talk.js");
const { createRun, createPeople, createCompany, createRandom, seedFrom, createTalk, TRADES, JOBS, BEATS, WARES, knowhowParts, HISTORIES } = globalThis;

const bad = /undefined|NaN|null|\[object|Infinity|\{beat\}|somebody does/;

function start({ seed = 1, outlook = "base", role = "ceo", month = 1 } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role, outlook });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const run = createRun({ seed, crew, company, ask: () => null, role });
  run.begin();
  while (run.state.month < month) {
    run.endMonth();
    run.state.phase = "work";
    run.goOn();
  }
  return { company, crew, run, holder: (title) => crew.people.find((p) => p.job.title === title) };
}
const office = ({ run }, who) => () => ({
  known: run.lore.known(who, 7), job: run.knowhow.brief(who), answer: (text, n) => run.knowhow.answer(who, text, n), works: knowhowParts.aboutWork, asks: run.topics(who),
});
/** Ask somebody something. `says` is Claude's part, or null for none. Returns the answer and the brief. */
async function put(game, who, text, says = '{"say":"Hm."}') {
  let brief = "";
  const claude = says && (async (input) => ((brief = input[0].content), { text: says }));
  const talk = createTalk({ who, patience: 9, opener: "Yes?", crew: game.crew, company: game.company, spare: () => "Hm.", random: () => 0.99, ask: () => claude, scene: () => ({ room: "lobby", doing: "waiting", mood: null, events: [], close: false }), office: office(game, who) });
  return { ...(await talk.reply(text)), brief };
}

test("every job on the org chart has a trade behind it, and none is left over", () => {
  const titles = [...new Set(JOBS.map((j) => j.title))];
  assert.deepEqual(Object.keys(TRADES).sort(), titles.sort());
  for (const [title, t] of Object.entries(TRADES)) {
    assert.ok(t.days.length > 40 && t.desk.length >= 3 && t.knows.length >= 4 && t.snag, title);
    const sharers = JOBS.filter((j) => j.title === title).length;
    assert.equal(t.days.includes("{beat}"), sharers > 1, title);
    if (sharers > 1) assert.equal(BEATS[title].length, sharers, title);
    for (const line of [t.days, t.snag, ...t.knows]) assert.ok(line.length < 330, `${title}: ${line}`);
  }
  for (const [, title] of knowhowParts.DESKS) assert.ok(titles.includes(title), title);
});

test("all 46 have a job, a desk and an org chart in their heads, in every history and both careers", () => {
  for (const [outlook, role, month] of [["bear", "ceo", 1], ["base", "ceo", 14], ["bull", "ceo", 33], ["bear", "ceo", 58], ["base", "cfo", 7]]) {
    const game = start({ outlook, role, month, seed: month });
    for (const p of game.crew.people) {
      const { work, chart } = game.run.knowhow.brief(p);
      assert.ok(!bad.test(work + chart), `${p.job.title}, month ${month}: ${(work + chart).match(new RegExp(`.{60}(${bad.source}).{20}`, "s"))?.[0]}`);
      assert.ok(game.run.knowhow.trade(p).desk.length >= 2, p.job.title);
      for (const q of game.crew.people) if (q.job.rank === 3 && q !== p) assert.ok(chart.includes(q.name), `${p.job.title} knows ${q.job.title}`);
    }
  }
});

test("their figures are the company's own", () => {
  const game = start({ month: 14 });
  const { run, holder } = game;
  const facts = run.ledger.facts(14);
  assert.ok(run.knowhow.brief(holder("Chief Financial Officer")).work.includes(globalThis.dollars(facts.rev)));
  assert.ok(run.knowhow.brief(holder("Customer Success Lead")).work.includes(`About ${run.ledger.month(14).tickets} tickets`));
  const reps = game.crew.people.filter((p) => p.job.title === "Account Executive");
  const large = run.papers().customers(14);
  reps.forEach((p, k) => assert.ok(run.knowhow.brief(p).work.includes(large.find((c) => c.rep === k).name), "each knows their own biggest customer, as in the workbook"));
  // And what isn't theirs to know isn't there.
  assert.ok(!run.knowhow.brief(holder("Content Writer")).work.includes(globalThis.dollars(facts.cash)));
});

test("ask anybody who does what, and they send you to the right person", () => {
  const game = start({ month: 3 });
  const asked = [
    ["Who runs payroll?", "Billing & Payroll Specialist"], ["Who do I see about a contract?", "Legal Counsel"], ["Who fixes laptops?", "IT Support"], ["Who's in charge of the budget?", "Financial Planning Analyst"],
    ["Who handles hiring here?", "Recruiter"], ["Who should I talk to about the servers?", "DevOps Engineer"], ["Who does the advertising?", "Growth Specialist"], ["Who decides on new features?", "Product Manager"],
  ];
  for (const p of game.crew.people) for (const [text, title] of asked) {
    const said = game.run.knowhow.answer(p, text);
    const q = game.holder(title);
    assert.ok(q === p ? said.startsWith("That's me") : said.includes(q.name), `${p.job.title}, ${text}: ${said}`);
  }
});

test("without Claude they still answer a question about the work, and only that", async () => {
  const game = start({ month: 5 });
  const p = game.holder("Controller");
  p.regard = 0;
  assert.equal((await put(game, p, "What do you do here?", null)).say, TRADES.Controller.days);
  assert.equal((await put(game, p, "What does the company sell?", null)).say, `${WARES.what} ${WARES.how}`);
  assert.equal(game.run.knowhow.answer(p, "Nice weather"), null);
  assert.equal(game.run.knowhow.answer(p, "How are you?"), null);
  p.regard = -70;
  assert.notEqual((await put(game, p, "What do you do here?", null)).say, TRADES.Controller.days, "nobody owes an answer to somebody they can't stand");
});

test("Claude is given all of it, with room to answer", async () => {
  const game = start({ month: 5 });
  const p = game.holder("Paralegal");
  const long = "Well, an NDA only covers what it says is confidential, so you want to read that line first. ".repeat(4).trim();
  const { brief, say } = await put(game, p, "How do NDAs work?", JSON.stringify({ say: long }));
  for (const part of ["YOUR WORK", "WHO DOES WHAT HERE", TRADES.Paralegal.days, WARES.what]) assert.ok(brief.includes(part), part);
  assert.equal(say, long);
  assert.ok(!bad.test(brief));
});

test("nobody has a firm opinion of somebody they've hardly met", async () => {
  const firm = /capable|not up to the job|to be trusted|honest|forgets|unpleasant|\bnice\b|strung|gossip|good at|hard work/;
  let near = 0;
  for (const seed of [1, 2, 3]) {
    const game = start({ seed, month: 4 });
    for (const p of game.crew.people) {
      const q = game.crew.people.find((x) => x !== p && game.crew.familiar(p, x) < 0.25);
      if (!q) continue;
      const { brief } = await put(game, p, `What do you think of ${q.name}?`);
      const line = brief.slice(brief.indexOf("PEOPLE YOU MIGHT")).split("\n").find((l) => l.startsWith(`- ${q.name} (`));
      assert.ok(line.includes("never worked with them"), line);
      if (firm.test(line)) assert.match(line, /says that they're .*all you have to go on/, line);
      near++;
    }
  }
  assert.ok(near > 100, `${near} strangers`);
});

test("they know this month's figure, not three of them, and aren't told their own news", () => {
  const game = start({ month: 20, seed: 4 });
  for (const p of game.crew.people) {
    const known = game.run.lore.known(p, 50).map((f) => f.text);
    for (const kind of [/^Cash stands/, /^Customers owe us/, /customers signed this month/, /tickets this month/]) assert.ok(known.filter((t) => kind.test(t)).length < 2, `${p.job.title}: ${known.filter((t) => kind.test(t))}`);
    assert.ok(!known.some((t) => t.includes(`${p.name} has taken over as`)), "their own arrival isn't news to them");
  }
});

test("somebody new knows the trade and not yet the place", () => {
  const game = start({ month: 40, seed: 6, outlook: "bear" });
  const { run, crew } = game;
  const fresh = crew.people.filter((p) => run.knowhow.tenure(p).months < 3);
  assert.ok(fresh.length, "somebody has just come");
  for (const p of fresh) assert.match(run.knowhow.brief(p).work, /still learning the names/);
  const old = crew.people.find((p) => run.knowhow.tenure(p).years);
  assert.match(run.knowhow.brief(old).work, /You've been here \d+ years/);
});

test("nothing they know gives away which company it was, or differs between the three", () => {
  const words = JSON.stringify(Object.values(TRADES).map((t) => [t.days, t.knows, t.snag, t.desk.map(String)])) + JSON.stringify(WARES);
  assert.ok(!/hubspot|liveperson|\bbox\b,? inc|aaron levie|bear case|bull case/i.test(words));
  assert.ok(!/\.history|outlook/.test(words));
  assert.equal(Object.keys(HISTORIES).length, 3);
});

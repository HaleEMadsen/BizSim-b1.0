// Run with:  node --test
// What goes on behind the player's back: what the heads are after, advice that comes home, the
// inbox, people from outside, the trade paper and the way out.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
const lists = require("node:fs").readFileSync(require("node:path").join(__dirname, "run.test.js"), "utf8");
// The same files as run.test.js, from its own lists, so that there's one place to add one.
for (const [, list, dir] of lists.matchAll(/for \(const name of (\[[^\]]+\])\) require\(`\.\.\/src\/(library\/)?\$\{name\}\.js`\)/g)) for (const name of JSON.parse(list)) require(`../src/${dir ?? ""}${name}.js`);
const { createRun, createPeople, createCompany, createRandom, createDice, createLedger, seedFrom, dollars, AMBITIONS, FAVOURS, INBOX, OUTSIDE, TRADE, TRADE_ANSWERS, GLOSSARY, JOBS } = globalThis;
const { drama, after } = require("./play.js");

const bad = /undefined|NaN|null|\[object|Infinity/;
const clean = (text, label) => assert.ok(typeof text === "string" && text && !bad.test(text) && !text.includes("\u2014"), `${label}: ${text}`);

function start({ seed = 1, outlook = "base", ask, saved } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, ask, saved });
}

/** Sixty months, without fuss. `each(run)` comes before the end of every month. */
async function play(run, { good = () => true, each = () => {}, until = 99 } = {}) {
  if (!run.state.month) run.begin();
  while (true) {
    const visitor = run.outside.pending();
    if (visitor) {
      const s = run.outside.scene(visitor);
      for (const line of [...s.lines, s.ask]) {
        clean(line.text, visitor.id);
        assert.ok(run.person(line.who), `${visitor.id}: somebody says it`);
      }
      assert.ok(s.present.every((id) => run.person(id)));
      const out = await run.outside.answer(visitor, s.choices ? { pick: OUTSIDE.find((c) => c.id === visitor.id).pick.findIndex((p) => p[1] === 3) } : { text: "I'd ask why, tell them the truth, and call the lawyer before anything is changed." });
      assert.ok(out.score >= 0 && out.score <= 100);
      if (s.choices) assert.ok(out.score > 85);
    }
    for (const work of run.open()) {
      const t = run.task(work.key);
      if (work.kind === "parley") continue;
      const yes = good(run);
      await run.submit(work.key, { calc: (t.calc || []).map(([, v]) => String(yes ? (typeof v === "function" ? v(t.x) : v) : 1)), pick: t.pick?.findIndex((p) => (yes ? p[1] === 3 : p[1] === 1)), text: yes ? `${t.ceo} ${t.looks.map((l) => l.split("|")[1]).join(" ")}` : `I'd do it. ${t.looks[0].split("|")[1]}` });
    }
    await drama(run);
    each(run);
    if (run.state.month >= until) return run;
    if (run.endMonth().meeting) {
      await run.speak(run.meeting(), "I would watch the pipeline, because it shows revenue before revenue does.");
      await after(run);
      if ((await run.closeQuarter()).fired) return run;
    }
    if (!run.goOn()) return run;
    if (run.sidelined.due()) run.leave("bargain");
    if (run.state.phase === "fired") return run;
  }
}

test("ambitions: every word, for every way of going about it", () => {
  const run = start();
  const who = (p) => ({ id: p.id, name: p.name, first: p.first, sex: p.sex, title: p.job.title });
  const [a, b, c] = [run.headOf("cfo"), run.headOf("sales"), run.holder("Controller")].map(who);
  const r = { a, b, c, o: run.boss.first, boss: run.boss };
  for (const x of AMBITIONS) {
    clean(x.lesson, x.id);
    clean(x.label, x.id);
    for (const term of x.terms) assert.ok(GLOSSARY[term], `${x.id}: ${term}`);
    for (const way of ["straight", "grey", "crooked"]) {
      if (x.truth[way]) clean(x.truth[way](r), `${x.id} ${way}`);
      for (const step of x[way] ?? []) {
        for (const [, text, garbled] of step.tell ?? []) {
          clean(text(r), x.id);
          if (garbled) clean(garbled(r), x.id);
        }
        if (step.mail) step.mail(r).forEach((text) => clean(text, x.id));
        if (step.ask) assert.ok(FAVOURS[step.ask], step.ask);
      }
    }
  }
  for (const f of Object.values(FAVOURS)) {
    clean(f.subject, "favour");
    clean(f.text(r), "favour");
    clean(f.done(r), "favour");
  }
});

test("the inbox, the visitors and the trade paper make sense everywhere", () => {
  const titles = new Set(JOBS.map((j) => j.title));
  const ids = [...Object.values(INBOX).flat(), ...OUTSIDE, ...TRADE].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length, "no id is used twice");
  for (const x of Object.values(INBOX).flat()) {
    clean(x.subject, x.id);
    clean(x.text, x.id);
    if (typeof x.who === "string") assert.ok(titles.has(x.who), `${x.id}: ${x.who}`);
    for (const [title, text] of x.thread ?? []) {
      assert.ok(titles.has(title), `${x.id}: ${title}`);
      clean(text, x.id);
    }
    for (const [, text, back, , terms] of x.replies ?? []) {
      clean(text, x.id);
      clean(back, x.id);
      for (const term of terms ?? []) assert.ok(GLOSSARY[term], term);
    }
  }
  for (const c of OUTSIDE) {
    for (const term of c.terms) assert.ok(GLOSSARY[term], `${c.id}: ${term}`);
    clean(c.ceo, c.id);
    if (c.pick) assert.equal(c.pick.filter((p) => p[1] === 3).length, 1, c.id);
    else for (const look of c.looks) for (const pattern of look.split("|").slice(1)) new RegExp(pattern, "i");
    for (const history of ["winner", "plodder", "cautionary-tale"]) for (let m = 4; m <= 60; m++) {
      const x = { o: "Ann", x: "Bob", hr: "Cid", c: createLedger(history).facts(m), $: dollars };
      if (m % 9 === 4) for (const [, text] of c.lines(x)) clean(text, c.id);
      assert.ok(c.chance(x.c) > 0);
    }
  }
  for (const t of TRADE) {
    clean(`${t.title} ${t.text}`, t.id);
    if (t.ask) {
      assert.ok(TRADE_ANSWERS.some(([id]) => id === t.ask.best), t.id);
      clean(`${t.ask.why} ${t.ask.later}`, t.id);
    }
  }
});

test("whole careers: something is always going on, and never too much of it", async () => {
  const sums = { visits: 0, trade: 0, asked: 0, advice: 0, noise: 0, wants: 0, crooked: 0, favours: 0, caught: 0, hows: {} };
  const count = 8;
  for (let seed = 1; seed <= count; seed++) {
    const run = await play(start({ seed, outlook: ["bull", "base", "bear"][seed % 3] }), {
      good: (r) => (r.state.month + seed) % 3 > 0,
      each(r) {
        for (const item of r.state.mail) if (item.m === r.state.month) {
          clean(item.subject, item.kind);
          clean(item.text, `${item.kind} ${item.subject}`);
          clean(r.inbox.addressOf(item), "address");
          const [first] = r.inbox.replies(item);
          if (first) clean(r.inbox.reply(item.id, first[0]), item.noise);
          if (item.kind === "favour") clean(r.ambitions.favour(item.want, ["along", "ask", "no"][seed % 3]), "favour");
          if (item.kind === "trade") clean(r.outside.reply(item.trade, "watch"), "trade");
        }
        assert.ok(r.state.mail.filter((x) => x.m === r.state.month && ["noise", "stranger", "buried"].includes(x.kind)).length <= 1);
      },
    });
    if (run.state.phase !== "over") continue;
    sums.visits += run.outside.state.list.filter((x) => x.status === "done").length;
    sums.trade += run.outside.state.trade.length;
    sums.asked += run.outside.state.trade.filter((x) => x.ask).length;
    sums.noise += run.inbox.state.used.length;
    sums.wants += run.ambitions.state.list.length;
    sums.crooked += run.ambitions.state.list.filter((x) => x.way === "crooked").length;
    sums.favours += run.ambitions.state.favours;
    sums.caught += run.ambitions.state.list.filter((x) => x.over?.how === "caught").length;
    for (const x of run.aftermath.all()) {
      sums.advice++;
      sums.hows[x.how] = (sums.hows[x.how] ?? 0) + 1;
      clean([x.told, ...x.why, x.lesson].join(" "), x.title);
      assert.ok(x.m >= x.given + 3, "it takes a while");
      assert.ok(run.state.work[x.key].result.after === x.k);
    }
    for (const x of run.ambitions.reveal()) clean([x.name, x.truth, x.lesson, x.guessed, x.end].join(" "), x.id);

    // The way out.
    assert.ok(run.exit.due());
    run.exit.begin();
    for (const q of run.exit.questions()) {
      clean(q.text, q.id);
      clean(run.exit.answer(q.id, q.who ? q.who[0]?.[0] ?? null : "Fewer meetings, and somebody who writes down what was agreed in them."), q.id);
    }
    const letter = await run.exit.reference();
    clean(`${letter.text} ${letter.means}`, "reference");
    run.exit.finish();
    assert.ok(!run.exit.due());
    JSON.stringify(run.save());
  }
  const each = Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, typeof v === "number" ? v / count : v]));
  console.log(each);
  assert.ok(each.visits >= 2 && each.visits <= 6, `${each.visits} visits and calls in a career`);
  assert.ok(each.advice >= 3 && each.advice <= 9, `${each.advice} pieces of advice come back`);
  assert.ok(each.noise > 20 && each.noise < 45, `${each.noise} silly messages`);
  assert.ok(each.trade > 10 && each.trade < 24, `${each.trade} clippings`);
  assert.ok(each.asked >= 3 && each.asked <= 7);
  assert.ok(Object.keys(sums.hows).length === 3, "it goes well, badly and in between");
});

test("integrity decides how they go about it", () => {
  const ways = { high: [], low: [] };
  for (let seed = 1; seed <= 30; seed++) for (const kind of ["high", "low"]) {
    const run = start({ seed });
    for (const dept of ["cfo", "coo", "sales", "hr"]) run.headOf(dept).traits.integrity = kind === "high" ? 85 : 15;
    for (let m = 1; m < 16; m++) { run.state.month = m; run.ambitions.month(m); }
    ways[kind].push(...run.ambitions.state.list.map((x) => x.way));
  }
  assert.ok(ways.high.every((w) => w === "straight"));
  assert.ok(ways.low.every((w) => w !== "straight") && ways.low.filter((w) => w === "crooked").length > ways.low.length / 2);
});

test("a cheat: a feeling gets nowhere, two witnesses do, and the player hears of it later", async () => {
  let done = 0;
  for (let seed = 1; seed < 40 && done < 3; seed++) {
    const run = start({ seed });
    const a = run.headOf("sales");
    a.traits.integrity = 12;
    for (const p of run.crew.people) if (p !== a) p.regard = 40;
    run.begin();
    let item = null;
    for (let m = 2; m < 40 && !(item?.seen.flatMap((x) => x.who).length > 2); m++) {
      run.state.month = m;
      run.ambitions.month(m);
      item = run.ambitions.current("sales");
    }
    if (item?.way !== "crooked") continue;
    const { ambitions } = run;
    assert.equal(run.crew.people.flatMap((p) => run.topics(p)).filter((t) => t.key.startsWith("odd:")).length, 0, "nobody says anything until the player wonders");
    ambitions.guess("sales", item.id);
    const tell = (most) => {
      for (const p of run.crew.people) {
        const topic = run.topics(p).find((t) => t.key === "odd:sales" && t.text && t.step !== null);
        if (topic && ambitions.evidence("sales").notes.length < most) run.hear(p, topic, topic.text);
      }
    };
    tell(1);
    if (ambitions.evidence("sales").notes.length !== 1) continue;
    assert.equal(ambitions.raise("sales", "boss").title.includes("waits"), true);
    tell(4);
    if (ambitions.evidence("sales").notes.length < 2) continue;
    clean(ambitions.raise("sales", "boss").text, "raised");
    const m = run.state.month;
    const gone = [1, 2, 3].flatMap((k) => { run.state.month = m + k; return ambitions.month(m + k); });
    assert.ok(gone.includes(a.id), "they have to go");
    assert.equal(ambitions.reveal().find((x) => x.n === item.n).end, "It came out because of you.");
    done++;
  }
  assert.ok(done >= 2, `${done} were caught`);
});

test("a game saved before all this goes on, and so does one saved in the middle", async () => {
  let kept = null;
  await play(start({ seed: 5 }), { until: 20, each: (r) => { if (r.state.month === 20) kept = JSON.parse(JSON.stringify(r.save())); } });
  const old = structuredClone(kept);
  for (const key of ["ambitions", "aftermath", "inbox", "outside", "exit"]) delete old[key];
  for (const item of old.mail) { delete item.by; delete item.folder; }
  const again = await play(start({ seed: 5, saved: old }));
  assert.equal(again.state.phase, "over");
  assert.ok(again.ambitions.state.list.length && again.aftermath.state.list.length && again.inbox.state.used.length);
  assert.ok(again.exit.due());
  const middle = start({ seed: 5, saved: structuredClone(kept) });
  assert.deepEqual(JSON.parse(JSON.stringify(middle.save().ambitions)), kept.ambitions);
  await play(middle);
  assert.equal(middle.state.phase, "over");
});

test("Claude finds the words, and what happened stays as it was", async () => {
  const asked = [];
  const ask = () => async ([{ content }]) => {
    asked.push(content);
    if (content.includes("tell them how it turned out")) return { text: JSON.stringify({ told: "It went into two offices first, and then into all of them.", why: ["The first reason.", "The second."], lesson: "Write the date down." }) };
    if (content.includes("Write their reference")) return { text: `To whoever reads this,\n\n${"They did the work. ".repeat(15)}` };
    throw Object.assign(new Error("no"), { code: "busy" });
  };
  const run = await play(start({ seed: 3, ask }));
  const told = run.aftermath.all();
  assert.ok(told.length && told.some((x) => x.told.startsWith("It went into two offices")));
  assert.ok(asked.some((x) => x.includes("don't say that it moved the company's revenue")));
  run.exit.begin();
  const letter = await run.exit.reference();
  assert.ok(letter.by === "claude" || letter.tone === "cool");
});

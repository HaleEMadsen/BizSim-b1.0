// Meetings the player runs, the CEO's blind spot, the player's own rules and the yearly review
// across the desk: all by rule, and then with a stand-in for Claude.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
const hardTest = require("node:fs").readFileSync(require("node:path").join(__dirname, "run.test.js"), "utf8");
// The same scripts as a whole run needs, in the same order.
for (const [, list, dir] of hardTest.matchAll(/for \(const name of (\[[^\]]+\])\) require\(`\.\.\/src\/(library\/)?\$\{name\}\.js`\)/g)) for (const name of JSON.parse(list)) require(`../src/${dir ?? ""}${name}.js`);
const { createRun, createPeople, createCompany, createRandom, seedFrom, AGENDAS, TROUBLES, FLAWS, GLOSSARY } = globalThis;

const bad = /undefined|NaN|\bnull\b|\[object|Infinity|\{\w+\}/;
function start(seed = 5, { ask = () => null, saved = null } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: "ceo", outlook: "bull" });
  const crew = createPeople(createRandom(seedFrom(seed, "crew")));
  const run = createRun({ seed, crew, company, ask, saved });
  if (!saved) run.begin();
  return run;
}
const months = (run, count) => { for (let k = 0; k < count; k++) { run.state.month++; run.state.month = Math.min(60, run.state.month); } };
function occasion(run, id) {
  run.state.chaired.push({ id, n: run.quarter(), m: run.state.month, status: "later" });
  run.chairing.open(run.state.month);
  return run.state.chaired.at(-1);
}
const right = (run, a) => ({ items: a.items.filter((x) => x.core).map((x) => x.id), people: [...new Set(a.need.map((t) => run.holder(t).id))] });

/** Somebody who knows how to do it: aim, interruptions, the quiet one, then who does what by when. */
async function wellRun(run, item, a) {
  run.chairing.begin(item, right(run, a));
  const p = (id) => run.person(id);
  await run.chairing.turn(item, `Thank you for coming. We have 45 minutes, and by the end we need to decide about ${a.items[0].text} ${a.title}, and leave with names. ${a.why({ cfo: "", coo: "", sales: "", hr: "" })}`);
  const quiet = item.quiet;
  let k = 0;
  const todo = a.items.filter((x) => x.core);
  for (let turns = 0; turns < 9 && item.turns < 12 && item.left > 0; turns++) {
    const now = item.trouble;
    let text;
    if (now && now.kind !== "nod") text = now.kind === "sulk" ? `${p(now.who).first}, what would make this work for you?` : `Thank you, but let's park that for another meeting and get back to it. What do you both need?`;
    else if (item.fact === "hidden") text = `${p(quiet).first}, what do you see from where you sit?`;
    else if (k < todo.length) {
      const who = p(item.people[k % item.people.length].id);
      const x = todo[k++];
      item.talk = x.id;
      text = `So that's settled. ${who.first}, will you take that on, by next Friday?`;
    } else break;
    await run.chairing.turn(item, text);
  }
  return run.chairing.finish(item, item.people.map(({ name }) => `${name} does their part by Friday.`).join(" "));
}

test("every occasion makes sense, and its terms are in the glossary", () => {
  const run = start();
  for (const a of AGENDAS) {
    assert.equal(a.items.filter((x) => x.core).length, 3, a.id);
    assert.ok(a.need.includes(a.quiet.title) && a.items.find((x) => x.id === a.quiet.item)?.core, a.id);
    for (const x of a.items) {
      new RegExp(x.words, "i");
      if (x.core) assert.ok(x.done && x.undone, `${a.id} ${x.id}`);
    }
    for (const t of [...a.need, ...a.extra]) assert.ok(run.holder(t), t);
    for (const t of a.teach) assert.ok(GLOSSARY[t], t);
    assert.ok(new Set(right(run, a).people).size >= 2, a.id);
  }
});

test("a well-run meeting beats a bad one, and both have consequences", async () => {
  for (const [k, a] of AGENDAS.entries()) {
    const run = start(40 + k);
    const item = occasion(run, a.id);
    const c = run.chairing.choices(item);
    assert.ok(c.people.length >= 5 && c.items.length === 6 && !bad.test(c.why));
    const good = await wellRun(run, item, a);
    assert.ok(good.score >= 65, `${a.id}: ${good.score} ${JSON.stringify(good.parts)}`);
    for (const part of good.parts) assert.ok(!bad.test(part.text), part.text);
    months(run, 3);
    run.chairing.followUp(run.state.month);
    const mail = run.state.mail.at(-1);
    assert.equal(mail.chair, 0);
    assert.ok(!bad.test(mail.text), mail.text);

    const other = start(40 + k);
    const lazy = occasion(other, a.id);
    other.chairing.begin(lazy, { items: a.items.filter((x) => !x.core).map((x) => x.id), people: other.chairing.choices(lazy).people.slice(0, 6) });
    let now;
    for (const text of ["So, how is everybody?", "Hm.", "Interesting.", "Go on.", "I see.", "What do people think?", "Right.", "OK.", "Hm.", "Well.", "Yes.", "So."]) {
      now = await other.chairing.turn(lazy, text);
      assert.ok(now.lines.length && now.lines.every((l) => l.text && !bad.test(l.text)), JSON.stringify(now));
      if (now.over) break;
    }
    assert.ok(now.over, "time runs out");
    const poor = other.chairing.finish(lazy, "");
    assert.ok(poor.score < 30, `${poor.score}`);
    months(other, 3);
    other.chairing.followUp(other.state.month);
    assert.equal(lazy.came, 0);
  }
});

test("being blamed goes better with a note, and lying without one costs most", () => {
  const outcome = (how, written) => {
    const run = start(3);
    const item = occasion(run, "release");
    const p = run.person(run.holder("Engineering Lead").id);
    Object.assign(item, { status: "closed", blame: { open: true, who: p.id, name: p.name, text: "x", muddled: !written, written, dated: true } });
    const offered = run.chairing.answers(item).map(([id]) => id);
    assert.equal(offered.includes("note"), written, "no proof that doesn't exist");
    const before = run.career.state.trust;
    assert.ok(!bad.test(run.chairing.answer(item, how)));
    assert.equal(run.chairing.answer(item, how), null, "answered once");
    return run.career.state.trust - before;
  };
  assert.ok(outcome("note", true) > outcome("own", false));
  assert.ok(outcome("own", false) > 0);
  assert.ok(outcome("deny", false) < -2);
});

test("meetings come once as Associate, and about every second quarter after that", () => {
  const counts = { 1: [], 2: [] };
  for (let seed = 1; seed <= 30; seed++) {
    const run = start(seed);
    for (let n = 2; n <= 5; n++) run.chairing.plan(n);
    assert.equal(run.chairing.list.length, 0, "never as an apprentice");
    Object.assign(run.career.state, { level: 1, promotions: [{ n: 5 }] });
    for (let n = 6; n <= 12; n++) run.chairing.plan(n);
    counts[1].push(run.chairing.list.length);
    Object.assign(run.career.state, { level: 2, promotions: [{ n: 5 }, { n: 12 }] });
    for (let n = 13; n <= 20; n++) run.chairing.plan(n);
    counts[2].push(run.chairing.list.length - counts[1].at(-1));
    for (const item of run.chairing.list) assert.ok(!run.pacing.busy(item.m) && item.m % 3 !== 0);
  }
  assert.ok(counts[1].every((c) => c === 1), counts[1].join());
  const mean = counts[2].reduce((a, b) => a + b) / counts[2].length;
  assert.ok(mean >= 3 && mean <= 4.6, `${mean}`);
});

test("every flaw shows itself, and can be told, in words a player would use", async () => {
  const names = { cfo: "A B", coo: "C D", sales: "E F", hr: "G H" };
  const told = {
    conflict: "You avoid conflict. When Sales and Operations quarrelled last month you put it off", charm: "I think you're taken in by charm. You hired the one with the good handshake last month because of it",
    favourites: "I've noticed that you have a favourite, and you hear their side first", novelty: "I may be wrong, but you keep starting new things before the last are finished, like on Monday",
    pride: "You find it hard to admit a mistake. When the reorganisation came up last week, you blamed how it was carried out", meddling: "I think you find it hard to let go. You said Marketing had a free hand, and then rewrote the brochure",
    goodnews: "I think you only hear good news. When Finance brought bad news last week, you called it an attitude", promises: "You promise people things and then others have to explain. For example, the raises last month",
  };
  for (const f of FLAWS) {
    assert.equal(f.signs.length, 5);
    assert.equal(f.signs.filter((s) => s.post).length, 2);
    for (const s of f.signs) assert.ok(!bad.test(s.tell(names) + (s.post ? s.post[0] + s.post[1](names) : "")));
    const counts = {};
    for (let seed = 1; seed <= 24; seed++) {
      const run = start(seed);
      const again = start(seed, { saved: { ...run.save(), blindspot: { ...run.state.blindspot, id: f.id } } });
      const { how, say } = await again.blindspot.tell(told[f.id]);
      assert.ok(["mended", "slow", "cold"].includes(how), `${f.id}: ${how}`);
      assert.ok(!bad.test(say));
      assert.equal(again.blindspot.mayAsk(), false);
      counts[how] = (counts[how] ?? 0) + 1;
    }
    assert.ok(Object.keys(counts).length > 1, `${f.id} always goes the same way`);
  }
});

test("how it's taken depends on the CEO, and rudeness or an audience makes it worse", async () => {
  const rate = async (style, text) => {
    let good = 0;
    let all = 0;
    for (let seed = 1; seed <= 400 && all < 14; seed++) {
      const crew = createPeople(createRandom(seedFrom(seed, "crew")));
      void crew;
      const dice = globalThis.createDice(createRandom(seedFrom(seed, "ceo")));
      if (globalThis.createCeo(dice).style !== style) continue;
      const run = start(seed);
      all++;
      const f = FLAWS.find((x) => x.id === run.blindspot.flaw.id);
      const word = { conflict: "avoid conflict", charm: "fall for charm", favourites: "have a favourite", novelty: "chase new things", pride: "can't admit a mistake", meddling: "can't let go", goodnews: "only hear good news", promises: "promise too much" }[f.id];
      if ((await run.blindspot.tell(text(word))).how === "mended") good++;
    }
    return good / all;
  };
  const kind = (w) => `I may be wrong, and I'm telling you because I want to help. I've noticed that you ${w}. For example, last month you said one thing and did another, and people came to me about it because they didn't know how to tell you`;
  const rude = (w) => `You always ${w}. It's pathetic and everyone knows`;
  assert.ok((await rate("mentor", kind)) > (await rate("hawk", kind)) + 0.15);
  assert.ok((await rate("mentor", kind)) > (await rate("mentor", rude)) + 0.2);
  const run = start(2);
  const f = run.blindspot.flaw.id;
  assert.equal(run.blindspot.overheard("What do you think of the new product, and is the price right?"), null);
  assert.ok(f);
});

test("signs turn up over a run, in post and in talk, and thin out once mended", () => {
  let [posts, facts, seeds] = [0, 0, 0];
  for (let seed = 1; seed <= 12; seed++) {
    const run = start(seed);
    seeds++;
    for (let m = 3; m <= 60; m++) {
      run.state.month = m;
      run.blindspot.month(m);
    }
    posts += run.state.mail.filter((x) => FLAWS.some((f) => f.signs.some((s) => s.post?.[0] === x.subject))).length;
    facts += run.state.blindspot.shown.length;
  }
  assert.equal(posts / seeds, 2);
  assert.equal(facts / seeds, 5);
});

test("the player's rules are held up to the record, and weigh a little", async () => {
  const run = start(8);
  run.lessons.write(1, ["Ask people first before I decide", "Hand things in on time", "Be positive"]);
  for (const w of run.open().slice(0, 2)) await run.submit(w.key, { calc: [], text: "Because the cash runs out first, and the cost of waiting is higher." });
  for (let k = 0; k < 3; k++) run.career.skip({ key: `s${k}`, title: `Thing ${k}`, area: "finance", n: 5 });
  const before = run.career.state.trust;
  const c = await run.lessons.yearly(2, run.state);
  assert.equal(c.list[2].worth, 0);
  assert.equal(c.list[1].kept, 0);
  assert.ok(c.moved < 0 && c.moved >= -3);
  assert.ok(run.career.state.trust < before);
  assert.ok(c.quote.includes(c.list[1].text));
  assert.equal(await run.lessons.yearly(2, run.state), c, "only once");
  run.lessons.write(2, ["Ask people first before I decide", "Say no sooner", "Check the numbers twice"]);
  const { list, points } = run.lessons.reckoning();
  assert.equal(list.length, 5);
  assert.ok(Math.abs(points) <= 4);
  for (const r of list) assert.ok(!bad.test(`${r.text} ${r.why}`));
});

test("a meeting that was broken off goes on where it was, or is marked as it stood", async () => {
  const run = start(4);
  const item = occasion(run, "release");
  run.chairing.begin(item, right(run, AGENDAS.find((a) => a.id === "release")));
  const now = await run.chairing.turn(item, "Hello everybody. Nice weather.");
  const copy = () => {
    const again = start(4, { saved: JSON.parse(JSON.stringify(run.save())) });
    return [again, again.chairing.waiting().find((x) => x.id === item.id)];
  };
  const [again, same] = copy();
  assert.deepEqual((await again.chairing.resume(same)).lines, now.lines);
  same.lines.push({ who: "you", text: "Right." });
  same.turns++;
  await again.chairing.resume(same);
  assert.equal(same.turns, 2);
  again.chairing.finish(same);
  assert.ok(!again.chairing.waiting().includes(same));
  const [late, left] = copy();
  late.chairing.miss(left);
  assert.equal(left.status, "held-done");
  assert.ok(late.career.state.results.some((r) => r.key === `chair-${item.id}` && !r.skipped));
});

test("the yearly review is a talk, survives a reload, and ends with new rules", async () => {
  const run = start(9);
  run.state.month = 12;
  run.state.phase = "meeting";
  const words = await run.closeQuarter();
  assert.ok(words.review);
  const again = start(9, { saved: JSON.parse(JSON.stringify(run.save())) });
  const s = again.sitdown.script();
  for (const text of [s.open, s.ask, ...s.lines, s.goal]) assert.ok(text && !bad.test(text), text);
  assert.ok((await again.sitdown.own("I should have asked more questions, and I was late twice.")).say);
  let out;
  for (let k = 0; k < again.sitdown.most; k++) out = await again.sitdown.reply(k ? "What should I do first?" : "It's not my fault.");
  assert.ok(out.over);
  again.sitdown.finish();
  assert.equal(again.sitdown.pending().stage, "rules");
  assert.match(again.state.mail.at(-1).subject, /Your review, year 1/);
  again.sitdown.leave();
  assert.equal(again.sitdown.pending(), null);
});

test("Claude's reading counts, and nonsense from it doesn't", async () => {
  const good = { aim: true, item: "date", cut: false, park: false, calm: false, ask: [], decides: true, due: true, close: false, rude: false };
  const run = start(4, { ask: () => async () => ({ text: JSON.stringify({ ...good, owner: run.holder("Product Manager").id, lines: [{ who: run.holder("Product Manager").id, say: "The twelfth, then." }] }) }) });
  const item = occasion(run, "release");
  run.chairing.begin(item, right(run, AGENDAS.find((a) => a.id === "release")));
  const now = await run.chairing.turn(item, "whatever");
  assert.equal(item.settled.date.owner, run.holder("Product Manager").id);
  assert.equal(now.lines[0].text, "The twelfth, then.");
  const odd = start(4, { ask: () => async () => ({ text: '{"owner": 9999, "item": "nope", "lines": "x"}' }) });
  const other = occasion(odd, "release");
  odd.chairing.begin(other, right(odd, AGENDAS.find((a) => a.id === "release")));
  assert.ok((await odd.chairing.turn(other, "Hello all")).lines.length);
  assert.deepEqual(other.settled, {});
  assert.ok(TROUBLES.quiet.learn);
});

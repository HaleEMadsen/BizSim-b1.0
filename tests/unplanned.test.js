// What nobody planned: who leaves and who follows them, odd things, fire drills and the one
// disaster. How often, that none of it breaks the books or a saved game, and that all the words
// come out whole.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
// Whatever the page loads that needs no screen, in the page's own order.
const page = require("node:fs").readFileSync(`${__dirname}/../index.html`, "utf8");
const from = [...page.matchAll(/src="(src\/[^"]+\.js)"/g)].map(([, path]) => path);
for (const path of from.slice(0, from.indexOf("src/store.js"))) if (!/\/(furniture|boards|orgchart|scenery|critters|sound|earshot|staff|manners|printing|desks|looks|remarks|talk)\.js/.test(path)) require(`../${path}`);
const { ODDS, HAPPENINGS, DRILLS, DISASTERS, DISASTER_STORIES, DISASTER_MOOT, STORIES, GLOSSARY, FAREWELLS, ARRIVALS, JOBS, createRun, createPeople, createCompany, createRandom, createLedger, createCeo, seedFrom, dollars } = globalThis;

const bad = /undefined|NaN|null|\[object|Infinity/;

function start({ seed = 1, outlook = "base", track = null, saved = null } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track });
}
/** All sixty months with nobody at the desk. `each` sees every one. */
function idle(run, each = () => {}) {
  run.begin();
  do {
    each(run);
    run.happenings.tick(5000, false);
    for (const work of run.open()) work.status = "skipped";
  } while (run.goOn());
  return run;
}
/** With the odds changed for as long as `what` takes. */
function rigged(section, odds, what) {
  const before = { ...ODDS[section] };
  Object.assign(ODDS[section], odds);
  try {
    return what();
  } finally {
    Object.assign(ODDS[section], before);
  }
}
const same = (a, b) => a.crew.people.forEach((p, n) => {
  const q = b.crew.people[n];
  for (const key of ["name", "sex", "age", "remote"]) assert.equal(q[key], p[key], `${p.job.title}: ${key}`);
  assert.ok(q.regard === p.regard || !(q.regard || p.regard), `${p.job.title}: regard`);
  assert.equal(Boolean(q.vacant), Boolean(p.vacant));
  assert.deepEqual(q.traits, p.traits);
});

test("about half of all careers keep their boss, and nobody has more than three", () => {
  const counts = [0, 0, 0];
  let struck = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const { state } = start({ seed: seed * 31 });
    const { plan } = state.turnover;
    counts[plan.length]++;
    struck += state.disaster.n !== null;
    for (const [k, { m }] of plan.entries()) {
      assert.ok(m >= ODDS.boss.from && m <= ODDS.boss.to + ODDS.boss.minding[1] && m % 3, `month ${m}`);
      if (k) assert.ok(m - plan[k - 1].m >= (plan[k - 1].interim ? ODDS.boss.minding[0] : ODDS.boss.apart));
      assert.notEqual(Math.ceil(m / 3), state.disaster.n, "never in the quarter of a disaster");
    }
  }
  console.log(`changes of boss: none ${counts[0]}, one ${counts[1]}, two ${counts[2]}; disasters ${struck} of 400`);
  assert.ok(counts[0] > 150 && counts[0] < 240 && counts[1] > counts[2] && counts[2] > 30, counts.join(" "));
  assert.ok(struck > 12 && struck < 45, `${struck}`);
});

for (const track of [null, "cfo"]) test(`a new boss is another person, of another kind, and is still so after loading: ${track ?? "ceo"}`, () => rigged("boss", { changes: [0, 0, 1] }, () => {
  for (const seed of [3, 4, 5, 6]) {
    const first = start({ seed, track });
    const seen = [[first.boss.name, first.ceo.style]];
    const { boss } = first;
    idle(first, (run) => {
      if (run.boss.name === seen.at(-1)[0]) return;
      assert.equal(run.boss, boss, "everything that knows the boss still does");
      assert.notEqual(run.ceo.style, seen.at(-1)[1]);
      seen.push([run.boss.name, run.ceo.style]);
      const mail = run.state.mail.filter((item) => item.m === run.state.month && item.from === boss.id && item.kind === "note");
      assert.deepEqual([mail[0].by, mail[1].by], [seen.at(-2)[0], seen.at(-1)[0]], "one says goodbye, and then the other hello");
      const again = start({ seed, track, saved: JSON.parse(JSON.stringify(run.save())) });
      same(run, again);
      assert.equal(again.ceo.style, run.ceo.style);
      assert.equal(again.ceo.voice, run.ceo.voice);
      assert.equal(again.ceo.job, track ? "CFO" : "CEO");
      assert.equal(again.blindspot.flaw.id, run.blindspot.flaw.id);
      assert.ok(run.situation().includes(run.turnover.interim() ? "standing in" : `took over from ${seen.at(-2)[0]}`));
    });
    assert.equal(seen.length, 3);
    assert.equal(new Set(seen.map(([, style]) => style)).size, 3);
    for (const item of first.state.mail) assert.ok(!bad.test(`${item.subject} ${item.text}`), item.text);
  }
}));

test("somebody from the team moves up, with their own name, nature and opinions", () => rigged("staff", { promoted: 1 }, () => {
  let moves = 0;
  for (const seed of [11, 12, 13]) {
    let before = null;
    idle(start({ seed }), (run) => {
      for (const x of run.state.left.filter((y) => y.n === run.state.month && y.rose)) {
        moves++;
        const lead = run.crew.people.find((p) => p.name === x.name);
        const was = before?.find((p) => p.name === x.name);
        if (!was || !lead) continue; // gone again within the month
        assert.equal(lead.job.rank, 2);
        assert.equal(lead.job.team, was.team);
        assert.deepEqual(lead.traits, was.traits);
        assert.notEqual(run.crew.people[x.id].name, x.name, "somebody else has the old desk");
      }
      const names = run.crew.people.map((p) => p.name);
      assert.equal(new Set(names).size, names.length, "nobody is here twice");
      before = run.crew.people.map((p) => ({ name: p.name, team: p.job.team, traits: structuredClone(p.traits) }));
      same(run, start({ seed, saved: JSON.parse(JSON.stringify(run.save())) }));
    });
  }
  assert.ok(moves > 8, `${moves}`);
}));

test("a vacant desk has nobody to ask, and is filled within three months", () => rigged("staff", { empty: 1 }, () => {
  let seen = 0;
  const since = new Map();
  idle(start({ seed: 8 }), (run) => {
    for (const p of run.crew.people) {
      if (!p.vacant) { since.delete(p.id); continue; }
      seen++;
      since.set(p.id, (since.get(p.id) ?? 0) + 1);
      assert.ok(since.get(p.id) <= ODDS.staff.emptyFor[1]);
      assert.equal(p.job.rank, 1);
    }
    for (const { title } of JOBS) assert.ok(run.holder(title) && !run.holder(title).vacant, `somebody answers for the ${title}`);
    if (since.size) same(run, start({ seed: 8, saved: JSON.parse(JSON.stringify(run.save())) }));
  });
  assert.ok(seen > 5, `${seen}`);
}));

test("odd things happen now and then, never twice, and every word of them comes out", () => {
  const met = new Set();
  let months = 0;
  let drills = 0;
  for (let seed = 1; seed <= 16; seed++) {
    const run = idle(start({ seed: seed * 7, track: seed % 3 ? null : "cfo" }), (now) => {
      const { happenings } = now;
      const item = happenings.pending();
      if (item) {
        const scene = happenings.scene(item);
        assert.equal(scene.ways.length, 3);
        assert.ok(!bad.test(JSON.stringify([scene, happenings.answer(item, seed % 3)])));
        assert.equal(happenings.pending(), null);
      }
      happenings.tick(5000, false);
      if (happenings.alarm()) {
        happenings.sound();
        assert.ok(happenings.outside());
        assert.equal(happenings.counted({ seconds: [null, 20, 79, 60][seed % 4], all: 80, who: now.holder("Office Manager") }), ["missing", "quick", "last", "fine"][seed % 4]);
        drills++;
      }
    });
    const { list } = run.state.happenings;
    assert.equal(new Set(list.map((x) => x.id)).size, list.length);
    for (const x of list) met.add(x.id);
    months += list.length;
    for (const mail of run.state.mail) assert.ok(!bad.test(`${mail.subject} ${mail.text}`), mail.text);
  }
  console.log(`${(months / 16).toFixed(1)} odd things and ${(drills / 16).toFixed(1)} drills in a career; met ${met.size} of ${HAPPENINGS.length}`);
  assert.ok(months / 16 > 8 && months / 16 < 24);
  assert.ok(drills / 16 > 1.5 && drills / 16 < 5);
  assert.ok(met.size > HAPPENINGS.length * 0.8);
});

test("everybody who has something to say in an odd thing works here", () => {
  const titles = new Set(JOBS.map((job) => job.title));
  for (const h of HAPPENINGS) {
    for (const { who } of h.mails ?? []) assert.ok(who === "o" || titles.has(who), `${h.id}: ${who}`);
    if (h.ask) for (const title of [h.ask.who, ...h.ask.ways.flatMap(([, , minds]) => Object.keys(minds))]) assert.ok(titles.has(title), `${h.id}: ${title}`);
    assert.ok(h.mails || h.ask, h.id);
  }
  for (const [title] of DRILLS.after) assert.ok(titles.has(title), title);
  const styles = Object.keys(ARRIVALS);
  for (let k = 0; k < 60; k++) assert.ok(styles.includes(createCeo(globalThis.createDice(createRandom(k))).style));
  for (const f of FAREWELLS) assert.ok(!bad.test(f.bye({ o: "Ann", firm: "Us", job: "CEO" }) + f.talk({ o: "Ann" })), f.id);
});

test("a disaster nearly finishes the company, and its books still balance", () => {
  for (const history of ["winner", "plodder", "cautionary-tale"].filter((id) => globalThis.LEDGER[id])) for (const n of [4, 9, 16]) {
    const [calm, hit] = [createLedger(history), createLedger(history)];
    hit.strike({ n });
    for (let k = 1; k <= 20; k++) {
      const [a, b] = [calm.quarter(k), hit.quarter(k)];
      if (k < n) { assert.deepEqual(b, a); continue; }
      assert.ok(b.revenue < a.revenue * (k < n + 3 ? 0.72 : 0.95), `${history} ${n}/${k}`);
      assert.ok(b.cash > 0 && b.receivables >= 0 && b.deferred >= 0 && b.equipment >= 0);
      assert.equal(b.operating, b.revenue - b.service - b.selling - b.research - b.admin - b.other);
      // What it owns fell by as much as what it owes and what it has lost.
      const lost = (q) => Array.from({ length: k }, (_, j) => q.quarter(j + 1).net).reduce((x, y) => x + y);
      assert.ok(Math.abs((b.assets - a.assets) - (b.liabilities - a.liabilities) - (lost(hit) - lost(calm))) <= 3, `${history} ${n}/${k}`);
    }
  }
});

test("a career with a disaster in it has a morning after, other questions, and the truth at the end", () => rigged("disaster", { chance: 1 }, () => {
  const kinds = new Set();
  for (const seed of [1, 2, 3, 4, 5, 6]) for (const outlook of ["bull", "bear"]) {
    const plain = STORIES[start({ seed, outlook }).ledger.history];
    const run = idle(start({ seed, outlook, track: seed === 6 ? "cfo" : null }), (now) => {
      if (!now.disaster.pending()) return;
      const scene = now.disaster.scene();
      kinds.add(scene.title);
      assert.equal(new Set(scene.present).size, 5);
      assert.ok(!bad.test(JSON.stringify(scene.pages.concat(scene.lines.map((l) => l.text)))));
      const out = now.disaster.answer(0);
      assert.equal(out.score, 94);
      for (const term of out.terms) assert.ok(GLOSSARY[term]);
      assert.ok(now.disaster.damage().worst);
      assert.equal(now.disaster.pending(), null);
    });
    const { n } = run.state.disaster;
    assert.equal(run.stories[n - 1], DISASTER_STORIES[0]);
    assert.equal(run.stories.length, 20);
    assert.ok(run.stories.slice(n).every((s) => !DISASTER_MOOT.includes(s.title)));
    assert.ok(!plain.includes(DISASTER_STORIES[0]), "the next career gets its own questions back");
    assert.match(run.disaster.epitaph(), /real company/);
    const again = start({ seed, outlook, track: seed === 6 ? "cfo" : null, saved: JSON.parse(JSON.stringify(run.save())) });
    for (const k of [n - 1, n, 20]) assert.deepEqual(again.ledger.quarter(k), run.ledger.quarter(k));
  }
  assert.ok(kinds.size > 1 && kinds.size <= DISASTERS.length);
}));

test("the questions after a disaster are as complete as the others", () => {
  const facts = createLedger("plodder");
  facts.strike({ n: 5 });
  const x = { c: facts.facts(16), q: (n) => facts.quarter(n), $: dollars, pct: String };
  for (const s of DISASTER_STORIES) {
    assert.ok(s.place >= 1 && s.place <= 3 && s.pick.filter((p) => p[1] === 3).length === 1, s.title);
    assert.ok(!bad.test(typeof s.brief === "function" ? s.brief(x) : s.brief), s.title);
    for (const [, value] of s.calc ?? []) assert.ok(Number.isFinite(value(x)));
    for (const term of s.teach) assert.ok(GLOSSARY[term], term);
    // Whoever writes what the boss thinks gets full marks from the one who marks without Claude.
    for (const look of s.looks) assert.ok(new RegExp(look.split("|").slice(1).join("|"), "i").test(s.ceo), `${s.title}: ${look}`);
  }
  for (const title of DISASTER_MOOT) assert.ok(Object.values(STORIES).flat().some((s) => s.title === title), title);
});

test("a game from before any of this goes on, and may still have some of it to come", () => rigged("boss", { changes: [0, 1, 0] }, () => rigged("disaster", { chance: 1 }, () => {
  const run = start({ seed: 9 });
  run.begin();
  for (let k = 0; k < 20; k++) run.goOn();
  const saved = JSON.parse(JSON.stringify(run.save()));
  for (const part of ["turnover", "disaster", "happenings"]) delete saved[part];
  const again = start({ seed: 9, saved });
  assert.ok(again.state.turnover.plan.every(({ m }) => m > 22));
  assert.ok(again.state.disaster.n === null || again.state.disaster.n * 3 - 2 > 24);
  assert.ok(again.goOn());
})));

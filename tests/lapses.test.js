// The rare temper, and the manager who pays the wrong sort of attention: how rare, who it is,
// what the player's answer leads to, and that a saved game keeps all of it.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
// Whatever the page loads that needs no screen, in the page's own order.
const page = require("node:fs").readFileSync(`${__dirname}/../index.html`, "utf8");
const from = [...page.matchAll(/src="(src\/[^"]+\.js)"/g)].map(([, path]) => path);
for (const path of from.slice(0, from.indexOf("src/store.js"))) if (!/\/(furniture|boards|orgchart|scenery|critters|sound|earshot|staff|manners|printing|desks|looks|remarks|talk)\.js/.test(path)) require(`../${path}`);
const { ODDS, ADVANCES, TEMPERS_LOST, GLOSSARY, createRun, createPeople, createCompany, createRandom, seedFrom, nearestWay } = globalThis;

const bad = /undefined|NaN|null|\[object|Infinity|\{\w+\}/;

function start({ seed = 1, track = null, saved = null } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook: "base" });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track });
}
/** Every month with nobody at the desk. `each` may stop it by returning true. */
function idle(run, each) {
  run.begin();
  do {
    if (each(run)) break;
    for (const work of run.open()) work.status = "skipped";
  } while (run.goOn());
  return run;
}
function rigged(odds, what) {
  const before = structuredClone(ODDS.lapse);
  for (const [key, more] of Object.entries(odds)) Object.assign(ODDS.lapse[key], more);
  try {
    return what();
  } finally {
    Object.assign(ODDS.lapse, before);
  }
}
/** Play until somebody's advances have been seen, and answer with these. */
function advances(seed, first, second, track = null) {
  let item = null;
  const seen = [];
  const run = idle(start({ seed, track }), (now) => {
    const p = now.lapses.pending() ?? (now.lapses.state.list.find((x) => x.kind === "advance" && x.stage === "due") ?? null);
    if (p?.kind === "temper") now.lapses.answer(p, 0);
    else if (p) {
      item = p;
      const view = now.lapses.scene(p);
      seen.push(view);
      const out = now.lapses.answer(p, p.next ? second : first);
      assert.ok(!bad.test(JSON.stringify([view, out]).replaceAll("null", "")), JSON.stringify([view, out]));
    }
    return item?.stage === "over";
  });
  return { run, item, seen };
}

test("they're rare: a temper or two in a career, and the other thing in fewer than half", () => {
  let [tempers, advance, none] = [0, 0, 0];
  const SEEDS = 60;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const run = idle(start({ seed: seed * 13, track: seed % 4 ? null : "cfo" }), (now) => {
      const p = now.lapses.pending();
      if (p) now.lapses.answer(p, now.lapses.scene(p).ways[0].id);
    });
    const { list } = run.lapses.state;
    const count = (kind) => list.filter((x) => x.kind === kind).length;
    assert.ok(count("temper") <= 2 && count("advance") <= 3);
    assert.equal(new Set(list.filter((x) => x.kind === "advance").map((x) => x.names.a)).size <= 1, true, "one man, if anybody");
    tempers += count("temper");
    advance += Math.min(1, count("advance"));
    none += !list.length;
  }
  console.log(`in ${SEEDS} careers: ${tempers} tempers, ${advance} advances, ${none} careers with neither`);
  assert.ok(tempers / SEEDS > 0.5 && tempers / SEEDS < 1.9, `${tempers}`);
  assert.ok(advance / SEEDS > 0.1 && advance / SEEDS < 0.5, `${advance}`);
});

test("it's always a man with power over her and little integrity, and she takes it as she would", () => rigged({ advance: { chance: 1 } }, () => {
  const takes = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const { item, run } = advances(seed * 17, "ask", "with", seed % 4 ? null : "cfo");
    if (!item) continue;
    takes.add(item.take);
    const before = createPeople(createRandom(seedFrom(seed * 17, "crew"))).people;
    const [a, b] = [before[item.a], before[item.b]];
    if (a.name !== item.names.a || b.name !== item.names.b) continue; // newcomers since
    assert.ok(a.sex === "man" && b.sex === "woman" && a.job.rank > b.job.rank && a.job.dept === b.job.dept && a.traits.integrity < 50);
    assert.notEqual(a.id, run.boss.id);
    if (item.take === "flattered") assert.ok(b.traits.neuroticism > 58);
  }
  assert.deepEqual([...takes].sort(), ["flattered", "sharp", "uneasy"]);
}));

test("standing by her works more often than anything else, and looking away never does", () => rigged({ advance: { chance: 1 }, temper: { chance: 0 } }, () => {
  const ends = {};
  for (const [first, second] of [["ask", "with"], ["report", null], ["leave", "out"], ["laugh", "bear"], ["speak", "hr"]]) {
    const tally = (ends[`${first}/${second}`] = { acted: 0, shelved: 0, nothing: 0, gone: 0, [undefined]: 0 });
    for (let seed = 1; seed <= 30; seed++) {
      const { item, run, seen } = advances(seed * 17, first, second);
      if (!item) continue;
      tally[item.end]++;
      if (!item.end) continue; // she has left
      assert.ok(seen.length === 1 || (seen.length === 2 && second) || item.end === "gone");
      const words = run.state.mail.filter((x) => x.m === run.state.month).map((x) => `${x.subject} ${x.text}`).join("\n");
      assert.ok(!bad.test(words), words);
      assert.ok(words.includes({ acted: "Thank you", shelved: "Well, that's that", nothing: "Moving on", gone: "He's left" }[item.end]));
    }
  }
  console.log(JSON.stringify(ends));
  assert.ok(ends["ask/with"].acted > ends["report/null"].acted);
  assert.equal(ends["leave/out"].acted + ends["laugh/bear"].acted, 0);
  assert.ok(ends["ask/with"].shelved > 0, "doing it right isn't a guarantee");
}));

test("every temper has its words, costs or earns something, and is explained a month later", () => rigged({ advance: { chance: 0 }, temper: { chance: 1, apart: 1, most: 5 } }, () => {
  const met = new Set();
  for (let seed = 1; seed <= 25; seed++) {
    idle(start({ seed: seed * 7 }), (run) => {
      const item = run.lapses.state.list.find((x) => x.stage === "due");
      if (!item) return;
      met.add(item.id);
      const view = run.lapses.scene(item);
      const was = run.person(item.a).regard;
      const out = run.lapses.answer(item, seed % 4);
      assert.ok(!bad.test(JSON.stringify([view, out.text, out.lesson])), JSON.stringify(view));
      if (TEMPERS_LOST.find((x) => x.id === item.id).ways[seed % 4][3] < 0 && was > -90) assert.ok(run.person(item.a).regard < was);
    });
  }
  assert.equal(met.size, TEMPERS_LOST.length, [...met].join());
}));

test("what was missed in the office is met at the start of the next month, and survives a save", () => rigged({ advance: { chance: 1, from: 5 }, temper: { chance: 0 } }, () => {
  let checked = 0;
  for (let seed = 30; !checked && seed < 60; seed++) idle(start({ seed }), (run) => {
    const item = run.lapses.state.list[0];
    if (!item) return false;
    if (item.m === run.state.month) {
      assert.equal(run.lapses.pending(), null);
      assert.equal(run.lapses.now(), null);
      run.lapses.tick(500, true);
      assert.equal(run.lapses.now(), null, "it waits while something serious is going on");
      run.lapses.tick(500, false);
      assert.equal(run.lapses.now().sure, false);
      run.lapses.tick(500, false);
      assert.equal(run.lapses.now().sure, true);
      return false;
    }
    const again = start({ seed, saved: JSON.parse(JSON.stringify(run.save())) });
    for (const each of [run, again]) {
      const p = each.lapses.pending();
      if (p) each.lapses.answer(p, "ask"), checked++;
    }
    assert.deepEqual(again.lapses.state, run.lapses.state);
    return true;
  });
  assert.equal(checked, 2);
  const old = start({ seed: 5 });
  old.begin();
  const save = JSON.parse(JSON.stringify(old.save()));
  delete save.lapses;
  assert.deepEqual(start({ seed: 5, saved: save }).lapses.state.list, []);
}));

test("without Claude, plain words are still understood, and every term is explained", () => {
  const ways = ADVANCES.FIRST.map(({ id, text, worth }) => ({ id, text, points: worth }));
  for (const [said, id] of [["I'd go to HR and report it", "report"], ["ask her quietly afterwards if she's all right", "ask"], ["I laugh and make a joke", "laugh"], ["interrupt them with a question about work", "break"]]) assert.equal(nearestWay(said, ways).way.id, id, said);
  for (const term of ["Power imbalance", "Quid pro quo", "Bystander effect", "De-escalation", "Duty to act", "Retaliation", "Hostile work environment"]) assert.ok(GLOSSARY[term], term);
});

test("out in the office, one goes over to the other's desk, and a temper shows", () => {
  for (const file of ["../assets/data.js", "../src/manners.js", "../src/desks.js", "../src/remarks.js", "../src/talk.js", "../src/printing.js", "../src/staff.js", "../src/furniture.js", "../src/boards.js"]) require(file);
  const { rooms } = globalThis.BIZSIM;
  let met = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const staff = createStaff(rooms, createRandom(seed));
    const a = staff.people.find((p) => p.who.job.title === "VP of Sales & Marketing");
    const b = staff.people.find((p) => p.who.job.dept === "sales" && p.who.job.rank === 1);
    for (let t = 0; t < 150 * 30; t++) {
      if (t % 120 === 0) staff.approach(a.who.id, b.who.id);
      staff.update(1 / 30, null);
      if (staff.together(a.who.id, b.who.id)) { met++; break; }
    }
    staff.fume(a.who.id);
    assert.equal(a.mood.kind, "irritated");
  }
  console.log(`met ${met} of 6`);
  assert.ok(met >= 4, `${met}`);
});

test("behind a door it waits to be walked in on, and then comes out into the open", () => rigged({ advance: { chance: 1, from: 5, private: 1 }, temper: { chance: 0 } }, () => {
  let checked = false;
  for (let seed = 1; !checked && seed < 40; seed++) idle(start({ seed }), (run) => {
    const item = run.lapses.state.list[0];
    if (!item) return false;
    assert.ok(ADVANCES.PLACES[item.where], item.where);
    const inside = run.lapses.scene(item);
    assert.ok(inside.text.includes(ADVANCES.PLACES[item.where]) && !bad.test(inside.text), inside.text);
    assert.ok(!inside.ways.find((w) => w.id === "speak").text.includes("everybody"));
    run.lapses.tick(500, false);
    assert.equal(run.lapses.now().sure, false, "nobody is fetched to it");
    run.lapses.tick(ODDS.lapse.advance.hidden + 1, false);
    assert.equal(run.lapses.now().where, null);
    assert.ok(!bad.test(run.lapses.scene(item).text));
    return (checked = true);
  });
  assert.ok(checked);
}));

test("a man of that sort may do it again, to somebody else, until he's stopped", () => rigged({ advance: { chance: 1, from: 5, again: 1, rake: 101 }, temper: { chance: 0 } }, () => {
  let [repeats, others, most] = [0, 0, 0];
  for (let seed = 1; seed <= 40; seed++) {
    const texts = [];
    const run = idle(start({ seed: seed * 17 }), (now) => {
      const p = now.lapses.pending();
      if (!p) return false;
      const first = p.stage === "due";
      const view = now.lapses.scene(p);
      if (first) texts.push(view.text);
      now.lapses.answer(p, "leave");
      return false;
    });
    const list = run.lapses.state.list;
    assert.ok(list.length <= 3 && new Set(list.map((x) => x.names.a)).size <= 1);
    most = Math.max(most, list.length);
    for (const [n, item] of list.entries()) {
      assert.equal(item.nth, n + 1);
      if (!n) continue;
      repeats++;
      if (item.b !== list[n - 1].b) others++;
      assert.ok(item.m - list[n - 1].m >= ODDS.lapse.advance.apart);
    }
    for (const text of texts.slice(1)) assert.ok(/seen (this|him do this) before/.test(text) && !bad.test(text), text);
  }
  console.log(`${repeats} repeats, ${others} with somebody else, at most ${most}`);
  assert.ok(repeats > 5 && others > 0 && most === 3);
}));

test("the two of them can be got out of the way, into any of the private places", () => {
  const { rooms } = globalThis.BIZSIM;
  for (const place of Object.keys(ADVANCES.PLACES)) {
    let met = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const staff = createStaff(rooms, createRandom(seed));
      const a = staff.people.find((p) => p.who.job.title === "VP of Sales & Marketing");
      const b = staff.people.find((p) => p.who.job.dept === "sales" && p.who.job.rank === 1);
      for (let t = 0; t < 240 * 30; t++) {
        if (t % 120 === 0) staff.withdraw(a.who.id, b.who.id, place);
        staff.update(1 / 30, null);
        if (staff.together(a.who.id, b.who.id) === place && staff.whereIs(b.who.id) === place) { met++; break; }
      }
    }
    assert.ok(met >= 2, `${place}: ${met} of 3`);
  }
});

// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
for (const name of ["world", "relations", "repute", "people", "nature", "desks", "remarks", "talk", "library/gossip", "whispers", "manners", "printing", "staff"]) require(`../src/${name}.js`);
const { rooms } = globalThis.BIZSIM;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** Stand over somebody at their desk and see what comes of it. */
function crowd({ seed, sex, age = "middle-aged", neuroticism = 50, agreeableness = 50, regard = 0, gap = 26, face = "left", until = 90, leave = Infinity }) {
  const staff = globalThis.createStaff(rooms, seededRandom(seed));
  const p = staff.people.find((q) => q.home.seat.rank === 1 && q.home.room !== "lobby" && q.seated === q.home.seat && !q.plan.length && !q.talk);
  Object.assign(p.who, { sex, age, regard, politics: 50 });
  Object.assign(p.who.traits, { neuroticism, agreeableness });
  const player = { room: p.room, x: p.x + gap, y: p.y, face, moving: false };
  const log = [];
  for (let t = 0; t < until; t += 0.1) {
    if (t > leave) Object.assign(player, { room: "executive", x: 276, y: 146 });
    staff.update(0.1, player);
    const said = staff.takeRemark();
    if (said) log.push({ t, ...said });
    if (!log.left && p.plan.some((step) => step.fetched)) log.left = t;
  }
  return { log, own: log.filter((r) => !r.from || r.from === p.who.name), p, staff };
}
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const MORE = Array.from({ length: 13 }, (_, n) => n + 1); // someone may be called away, so try plenty
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const firstWord = (who) => {
  const times = MORE.map((seed) => crowd({ seed, until: 32, ...who }).own.find((r) => r.kind === "too-close")?.t);
  return { warned: times.filter((t) => t !== undefined).length, after: median(times.filter((t) => t !== undefined)) };
};

test("women mind sooner than men, and the young, nervous or unimpressed soonest", () => {
  const woman = firstWord({ sex: "woman" });
  const man = firstWord({ sex: "man" });
  const fond = firstWord({ sex: "woman", regard: 50, agreeableness: 90, neuroticism: 20, age: "old" });
  const young = firstWord({ sex: "woman", age: "young" });
  const wary = firstWord({ sex: "woman", regard: -20 });
  console.log({ woman, man, fond, young, wary });
  assert.ok(woman.warned >= 8 && man.warned >= 8);
  assert.ok(man.after > woman.after * 1.7);
  assert.ok(fond.after > woman.after * 1.5);
  assert.ok(young.after < woman.after && wary.after < woman.after);
});

test("the highly strung say nothing and go straight to their supervisor", () => {
  const silent = (who) =>
    SEEDS.filter((seed) => {
      const { log, own } = crowd({ seed, sex: "woman", until: 30, ...who });
      return log.left && !own.some((r) => ["too-close", "fetching"].includes(r.kind) && r.t <= log.left);
    }).length;
  const [nervous, calm] = [silent({ neuroticism: 95, age: "young", agreeableness: 30 }), silent({ neuroticism: 20 })];
  console.log({ nervous, calm });
  assert.ok(nervous >= 5 && calm === 0);
});

test("then the supervisor comes about it, wherever you have got to", () => {
  for (const sex of ["woman", "man"]) {
    let came = 0;
    for (const seed of sex === "woman" ? SEEDS.slice(0, 4) : SEEDS) {
      const { log, p, staff } = crowd({ seed, sex, neuroticism: 60, until: 260, leave: sex === "woman" ? 25 : 80 });
      if (log.some((r) => (r.kind === "scolding" && r.about === sex) || (r.kind === "hearing" && r.hearing.file.by.sex === sex))) came++;
      assert.ok(log.every((r) => !/undefined|{boss}/.test(r.text ?? r.line)));
      if (!p.warnings) continue; // somebody else got in first
      assert.ok(p.who.regard < 0);
      assert.ok(staff.crew.known(p.who).some((fact) => /leering|face/.test(fact.text)));
      if (seed === 1) console.log(log.map((r) => `${r.t.toFixed(0)}s ${r.kind}: ${r.text}`).join("\n"));
    }
    // Lurking by a man often gets somebody else over about the loitering first.
    assert.ok(came >= (sex === "woman" ? 3 : 2), `${sex}: ${came}`);
  }
});

test("across the desk is a proper distance, and passing by is nothing", () => {
  for (const seed of SEEDS) {
    const { log, own } = crowd({ seed, sex: "woman", neuroticism: 90, gap: 54, until: 18, face: "down" });
    assert.ok(!own.some((r) => r.kind === "too-close") && !log.left);
    assert.equal(crowd({ seed, sex: "woman", neuroticism: 90, until: 12, leave: 1 }).log.length, 0);
  }
});

test("keep doing it and it climbs to the CEO, who hears you out, warns you and then fires you", () => {
  const staff = globalThis.createStaff(rooms, seededRandom(3));
  for (const p of staff.people) if (p.who.sex === "woman") Object.assign(p.who.traits, { neuroticism: 80, agreeableness: 40 });
  const player = { room: "sales", x: 0, y: 0, face: "left", moving: false };
  const said = [];
  for (let t = 0; t < 1800 && said.at(-1)?.kind !== "fired"; t += 0.1) {
    // Listen when spoken to, and go straight back to bothering people.
    const target = staff.people.find((p) => p.who.sex === "woman" && p.home.seat.rank === 1 && p.home.room !== "lobby" && p.seated === p.home.seat && !p.plan.length && !p.talk);
    if (!staff.visitor() && target) Object.assign(player, { room: target.room, x: target.x + 26, y: target.y });
    staff.update(0.1, player);
    const remark = staff.takeRemark();
    if (remark) said.push(remark);
    if (remark?.kind === "hearing") staff.closeHearing("warning", player);
    if (remark?.kind === "hearing" && remark.hearing.warnings) break;
  }
  const scolded = said.filter((r) => ["scolding", "hearing"].includes(r.kind)).map((r) => `${r.kind} ${r.rank ?? ""}`);
  console.log(scolded.join(", "));
  const [first, second] = said.filter((r) => r.kind === "hearing");
  assert.ok(first && second && !first.hearing.warnings && second.hearing.warnings === 1);
  assert.equal(first.hearing.file.kind, "leering");
  // The supervisors on the way name her, and then the one before her.
  const names = staff.crew.cases.map((c) => c.by.first);
  const told = said.filter((r) => r.kind === "scolding" && r.about === "woman").map((r) => r.text);
  console.log(told.join("\n"));
  assert.ok(told.length && told.some((text) => names.some((name) => text.includes(name))));
  assert.ok(told.every((text) => !/[{}]|undefined/.test(text)));
});

test("a long stare across the room gets a woman's attention, and not a man's", () => {
  const caught = (sex) => MORE.filter((seed) => {
    const { own, log } = crowd({ seed, sex, gap: 54, until: 30 });
    return own.some((r) => r.kind === "too-close") || (sex === "woman" && log.left);
  }).length;
  assert.ok(caught("woman") >= 7);
  assert.equal(caught("man"), 0);
});

test("walking about and waiting at the printer offend nobody", () => {
  let complaints = 0;
  for (const seed of SEEDS.slice(0, 4)) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    for (const p of staff.people) Object.assign(p.who, { sex: "woman", age: "young", regard: -20 });
    const room = "cfo";
    const printer = rooms[room].uses.find((u) => u.kind === "printer");
    const player = { room, x: 0, y: 0, face: "right", moving: true };
    for (let t = 0; t < 120; t += 0.1) {
      // Up and down past every desk at a walk, then a wait at the printer, over and over.
      const lap = t % 24;
      const walking = lap < 12;
      Object.assign(player, walking
        ? { x: 40 + ((lap * 55) % 400), y: 110 + (Math.floor(t / 24) % 5) * 40, moving: true, face: "right" }
        : { x: printer.at[0], y: printer.at[1], moving: false, face: "up" });
      staff.update(0.1, player);
      staff.takeRemark();
    }
    complaints += staff.crew.cases.length + staff.people.filter((p) => p.warnings || p.report).length;
  }
  assert.equal(complaints, 0);
});

test("at an arm's length there may be a remark, and never a warning or a report", () => {
  let [remarks, tried] = [0, 0];
  for (const seed of Array.from({ length: 16 }, (_, n) => n + 1)) for (const talking of [true, false]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    const p = staff.people.find((q) => q.home.seat.rank === 1 && q.home.room !== "lobby" && q.seated === q.home.seat && !q.plan.length && !q.talk);
    Object.assign(p.who, { sex: "woman", age: "young", regard: 0, busyness: 5 });
    Object.assign(p.who.traits, { neuroticism: 90, agreeableness: 40, extraversion: 80 });
    const player = { room: p.room, x: p.x + 38, y: p.y, face: talking ? "left" : "down", moving: false, using: talking };
    if (talking && !(staff.startChat(player)?.patience && p.withPlayer)) continue;
    tried++;
    let said = 0;
    for (let t = 0; t < 45; t += 0.1) {
      staff.update(0.1, player);
      if (!p.seated || Math.hypot(p.x - player.x, p.y - player.y) < 37) break; // they got up and came closer
      assert.ok(!p.close);
      const remark = staff.takeRemark();
      if (remark?.from !== p.who.name) continue;
      assert.equal(remark.kind, "fussing");
      said++;
    }
    assert.ok(said < 2 && !p.warnings && !p.report && !p.file);
    remarks += said;
  }
  console.log(`${remarks} remarks in ${tried} tries`);
  assert.ok(remarks > 0 && remarks < tried * 0.7);
});

test("chat to a woman from too close and she says so, then breaks it off", () => {
  let cut = 0;
  for (const seed of SEEDS.slice(0, 5)) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    const p = staff.people.find((q) => q.home.seat.rank === 1 && q.home.room !== "lobby" && q.seated === q.home.seat && !q.plan.length && !q.talk);
    Object.assign(p.who, { sex: "woman", age: "middle-aged", regard: 15, busyness: 5 });
    Object.assign(p.who.traits, { neuroticism: 50, agreeableness: 50, extraversion: 70 });
    const chat = (gap, seconds) => {
      const player = { room: p.room, x: p.x + gap, y: p.y, face: "left", moving: false, using: true };
      const start = staff.startChat(player);
      if (!start?.patience || start.who !== p) return null;
      for (let t = 0; t < seconds; t += 0.1) {
        staff.update(0.1, player);
        const said = staff.takeRemark();
        if (said?.from === p.who.name) return t;
      }
      staff.endChat(p);
      return Infinity;
    };
    assert.ok([null, Infinity].includes(chat(54, 25)), "from a proper distance it is fine");
    const t = chat(26, 40);
    if (t > 4 && t < 20) cut++;
    assert.ok(!p.report, "and it isn't reported the first time");
  }
  assert.ok(cut >= 3, `${cut}`);
});

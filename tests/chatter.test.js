// Colleagues who start a conversation, conversations that carry on, and those not meant for you.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
for (const name of ["world", "relations", "repute", "people", "nature", "desks", "remarks", "talk", "library/gossip", "whispers", "manners", "printing", "staff", "furniture"]) require(`../src/${name}.js`);
const { rooms } = globalThis.BIZSIM;
const { createStaff, createWhispers, createTidbits, scraps, GOSSIP, LINES } = globalThis;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

// ---- people who have already spoken to you

/** The player in front of somebody at their desk, who is far too busy for strangers. */
function visit(seed, more = {}) {
  const staff = createStaff(rooms, seededRandom(seed));
  const p = staff.people.find((q) => q.home.seat.rank === 1 && q.seated && !q.plan.length && !q.talk && q.home.seat.role !== "receptionist");
  Object.assign(p.who, { busyness: 30, regard: 10 }, more);
  const [x, y, face] = p.home.seat.visit;
  return { staff, p, player: { room: p.room, x, y, face, moving: false } };
}

test("somebody you've just talked to has time for one more thing, even when they're busy", () => {
  for (const seed of [1, 2, 3, 4]) {
    const { staff, p, player } = visit(seed);
    assert.equal(staff.startChat(player).before, null);
    staff.endChat(p);
    Object.assign(p.who, { busyness: 100, regard: 0 });
    const back = staff.startChat(player);
    assert.ok(back.patience >= 2 && back.before === "talk", "they remember, and answer");
    assert.equal(staff.takeRemark(), null);
    staff.endChat(p);
    assert.ok(staff.startChat(player).patience, "twice, even");
    staff.endChat(p);
    const enough = staff.startChat(player);
    assert.ok(!enough.patience, "but not all day");
    assert.ok(!staff.owed(player), "and nobody takes offence");
  }
});

test("a chat that ended badly buys no such patience, nor does a total stranger get it", () => {
  const { staff, p, player } = visit(1);
  staff.startChat(player);
  staff.endChat(p, true);
  Object.assign(p.who, { busyness: 100, regard: 0 });
  assert.ok(!staff.startChat(player).patience);
  const other = visit(2, { busyness: 100, regard: 0 });
  assert.ok(!other.staff.startChat(other.player).patience);
});

test("nobody smiles at you and then says that they can't talk", () => {
  let friendly = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const { staff, p, player } = visit(seed, { busyness: 40 + (seed % 7) * 10, regard: 0 });
    staff.greet(player);
    if (!["nod", "smile", "hello", "stop", "laugh"].includes(p.reply)) continue;
    friendly++;
    assert.ok(staff.startChat(player).patience, `${p.reply}, then turned away`);
  }
  assert.ok(friendly > 10, `${friendly} friendly`);
});

// ---- people who start on you

/** Wait about in the break room until somebody speaks up. */
function spokenTo(seed) {
  const staff = createStaff(rooms, seededRandom(seed));
  const player = { room: "break", x: 95, y: 160, face: "up", moving: false, level: 1 };
  for (const p of staff.people) Object.assign(p.who.traits, { extraversion: 95, neuroticism: 90, agreeableness: 20 });
  for (let t = 0; t < 900; t += 0.2) {
    staff.update(0.2, player);
    const said = staff.takeRemark();
    if (said?.kind === "overture") return { staff, player, p: staff.people.find((q) => q.who.name === said.name) };
  }
  return null;
}

test("excusing yourself is free, and pretending not to hear isn't", () => {
  let asked = 0;
  let remembered = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) {
    const [polite, rude] = [spokenTo(seed), spokenTo(seed)];
    if (!polite) continue;
    asked++;
    let before = polite.p.who.regard;
    polite.staff.excuseMe(polite.player);
    const said = polite.staff.takeRemark();
    assert.equal(said.kind, "declined");
    assert.ok(LINES.declined(said).includes(said.line));
    assert.equal(polite.p.who.regard, before);
    assert.ok(!polite.staff.crew.known(polite.p.who).some((f) => /tried to talk/.test(f.text)));
    before = rude.p.who.regard;
    rude.player.room = "lobby";
    rude.staff.update(0.1, rude.player);
    assert.ok(rude.p.who.regard < before);
    remembered += rude.staff.crew.known(rude.p.who).some((f) => /tried to talk/.test(f.text));
  }
  assert.ok(asked > 2 && remembered > 0, `${asked} asked, ${remembered} remember`);
});

// ---- what they say to each other

test("there is always something to gossip about, with every name filled in", () => {
  const staff = createStaff(rooms, seededRandom(4));
  const sources = { facts: () => [{ text: "The Tuesday report is wrong.", secret: true }, { text: "You are the problem.", secret: true }] };
  const tidbits = createTidbits({ crew: staff.crew, random: seededRandom(9), sources });
  const kinds = new Set();
  for (let n = 0; n < 600; n++) {
    const [a, b] = [staff.crew.people[n % 40], staff.crew.people[(n * 7 + 1) % 40]];
    if (a === b) continue;
    const item = tidbits.find(a, b, { light: n % 5 === 0 });
    if (!item) continue;
    kinds.add(item.kind);
    if (n % 5 === 0) assert.equal(item.kind, "idle");
    assert.ok(item.lines.length > 1 && !item.about.includes(a) && !item.about.includes(b));
    assert.ok(!/[{}]|undefined|null|You are the problem/.test(item.lines.join(" ") + item.gist), item.lines.join(" "));
  }
  assert.ok(["idle", "rumour", "feud", "allies", "fact"].every((kind) => kinds.has(kind)), [...kinds].join());
});

/** Two colleagues by the sofa with a tale to tell, and the player wherever `x` puts them. */
function pair({ regard = 0, kind = "rumour", x = 60, extra = [] } = {}) {
  const person = (name, at) => ({ who: { name, first: name.split(" ")[0], regard, traits: {} }, room: "break", x: at, y: 0, plan: [{ there: true }] });
  const [a, b] = [person("Ann Ash", 0), person("Bob Birch", 20)];
  const people = [a, b, ...extra];
  const log = { looks: 0, thought: 0, learned: 0, confided: 0 };
  const item = { kind, key: "k", gist: "The gist.", lines: ["One is said.", "Two is said.", "Three is said."], about: extra.map((p) => p.who) };
  const whispers = createWhispers({
    people, random: () => 0, between: (low) => low, pick: (list) => list[0], off: () => 0, lookAt: () => log.looks++, feel() {},
    crew: { isEnemy: () => false, isAlly: () => false, think: () => log.thought++, learn: () => log.learned++ },
    loitering: () => true, elevenses() {}, tidbits: { find: () => item }, noted() {}, confided: () => log.confided++,
  });
  const player = { room: "break", x, y: 0, face: "right" };
  const words = [];
  const run = (seconds) => {
    for (let t = 0; t < seconds; t += 0.1) {
      whispers.update(0.1, player);
      const said = whispers.takeWords();
      if (said) words.push(said.text);
    }
  };
  for (let t = 0; t < 200 && !whispers.active(); t += 0.1) run(0.1);
  assert.ok(whispers.active(), "they begin");
  return { whispers, player, words, run, log, a, b };
}

test("stand close enough, but not too close, and you hear the whole of it", () => {
  const p = pair({ x: 80 }); // 60 from the nearer of them, and wary people mind at 45
  p.run(30);
  assert.deepEqual(p.words, ["Ann: \u201cOne is said.\u201d", "Bob: \u201cTwo is said.\u201d", "Ann: \u201cThree is said.\u201d"]);
  assert.deepEqual(p.whispers.takeOverheard(), [{ key: "k", text: "The gist.", who: ["Ann Ash", "Bob Birch"], you: false }]);
  assert.equal(p.log.thought, 0);
});

test("from across the room there are only scraps, and no story", () => {
  const p = pair({ x: 115 });
  p.run(30);
  assert.ok(p.words.length && p.words.every((text) => text.includes("\u2026")), p.words.join());
  assert.equal(p.whispers.takeOverheard().length, 0);
  assert.equal(scraps("Every word of it.", 1), "Every word of it.");
});

test("come nearer and they stop, unless they trust you, and then you may be let in on it", () => {
  const wary = pair({ x: 80 });
  wary.player.x = 40;
  wary.run(3);
  assert.ok(!wary.whispers.active());
  assert.match(wary.words.at(-1), /noticed you/);
  assert.equal(wary.log.thought, 2);
  assert.equal(wary.whispers.takeOverheard().length, 0);
  const trusted = pair({ x: 80, regard: 60 });
  trusted.player.x = 40;
  trusted.run(30);
  assert.equal(trusted.whispers.takeOverheard().length, 1);
  assert.equal(trusted.log.confided, 1);
});

test("they stop dead when whoever it's about walks in", () => {
  const cara = { who: { name: "Cara Cole", first: "Cara", regard: 0, traits: {} }, room: "lobby", x: 0, y: 0, plan: [{ there: false }] };
  const p = pair({ x: 80, extra: [cara] });
  p.run(1);
  cara.room = "break";
  p.run(0.2);
  assert.ok(!p.whispers.active());
  assert.match(p.words.at(-1), /Cara has just walked in/);
});

test("in the break room it happens now and then: not every visit, and not never", () => {
  let heard = 0;
  let spoken = 0;
  for (const seed of [3, 11, 23, 29]) {
    const staff = createStaff(rooms, seededRandom(seed));
    const player = { room: "break", x: 95, y: 160, face: "up", moving: false, level: 0 };
    let was = null;
    for (let t = 0; t < 900; t += 0.2) {
      staff.update(0.2, player);
      if (staff.takeRemark()?.kind === "overture") spoken++;
      const on = staff.whispers.active();
      if (on && on !== was) heard++;
      was = on;
    }
  }
  assert.ok(heard >= 2 && heard <= 16, `${heard} overheard in an hour`);
  assert.ok(spoken >= 4 && spoken <= 28, `${spoken} overtures in an hour`);
});

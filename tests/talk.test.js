// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
for (const name of ["world", "relations", "repute", "people", "nature", "desks", "remarks", "talk", "library/gossip", "whispers", "manners", "printing", "staff", "company"]) {
  if (name === "world") require("../assets/data.js");
  require(`../src/${name}.js`);
}
const { rooms } = globalThis.BIZSIM;
const { createPeople, createStaff, createDesks, createCompany, createTalk, sceneOf, talkParts } = globalThis;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const crews = Array.from({ length: 60 }, (_, n) => createPeople(seededRandom(n * 7919 + 3)));
const everyone = crews.flatMap((c) => c.people);

test("opinions of you start near neutral, warmer from the CEO, with a few superstitions", () => {
  const rest = everyone.filter((p) => p.job.rank < 4);
  assert.ok(Math.abs(mean(rest.map((p) => p.regard))) < 3);
  assert.ok(mean(everyone.filter((p) => p.job.rank === 4).map((p) => p.regard)) > 12);
  const odd = rest.filter((p) => p.hunch);
  assert.ok(odd.length / rest.length > 0.2 && odd.length / rest.length < 0.4);
  assert.ok(everyone.every((p) => Math.abs(p.regard) < 50));
});

test("everyone is busy to some degree, and a new round changes it", () => {
  const { people, newRound } = createPeople(seededRandom(9));
  const before = people.map((p) => p.busyness);
  assert.ok(before.every((b) => b >= 1 && b <= 100) && Math.max(...before) - Math.min(...before) > 40);
  newRound();
  assert.ok(people.filter((p, n) => p.busyness !== before[n]).length > 35);
});

test("a clear desk means somebody tidy or somebody idle", () => {
  const [seat] = rooms.cfo.seats.filter((s) => s.rank === 1);
  const pile = (care, busy) =>
    mean([1, 2, 3, 4, 5, 6].map((seed) => {
      const desks = createDesks([{ room: "cfo", seat, care, load: () => busy }], seededRandom(seed));
      for (let t = 0; t < 500; t++) desks.update(1, () => true);
      return desks.fullness(seat);
    }));
  assert.ok(pile(50, 95) > pile(50, 5) * 1.3, "the busy have more");
  assert.ok(pile(5, 50) > pile(95, 50) * 1.3, "and so do the careless");
});

/** Stand by somebody at their desk and press C. */
function approach(seed, change) {
  const staff = createStaff(rooms, seededRandom(seed));
  const p = staff.people.find((q) => q.home.room === "hr" && q.home.seat.rank === 1 && q.seated && !q.talk && !q.plan.length);
  Object.assign(p.who, change);
  const [x, y] = p.home.seat.visit;
  const player = { room: "hr", x, y, face: World.facingOf({ x, y }, p), moving: false };
  return { staff, p, player, start: staff.startChat(player) };
}

test("the idle talk, the busy turn you away, and the hostile don't want to know", () => {
  const seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const yes = (change) => seeds.filter((seed) => approach(seed, change).start.patience > 0).length;
  const [idle, normal, swamped] = [5, 50, 98].map((busyness) => yes({ busyness, regard: 0 }));
  console.log(`willing out of ten: idle ${idle}, normal ${normal}, swamped ${swamped}`);
  assert.ok(idle >= 9 && normal >= 4 && swamped <= 1);
  assert.equal(yes({ busyness: 5, regard: -80 }), 0);
  const { start } = approach(1, { busyness: 98, regard: 0 });
  assert.ok(start.line.length > 3, "and there is always something said");
});

test("whoever you talk to stays put until you are done", () => {
  const { staff, p, player, start } = approach(1, { busyness: 5, regard: 20 });
  assert.equal(start.who, p);
  for (let t = 0; t < 120; t += 0.1) {
    staff.update(0.1, player);
    assert.ok(p.seated && p.withPlayer);
  }
  staff.endChat(p);
  assert.equal(p.withPlayer, false);
});

test("Claude is told who it is playing, and what it says is taken to heart", async () => {
  const { staff, p, start } = approach(1, { busyness: 5, regard: 0 });
  const colleague = staff.crew.people.find((q) => q !== p.who && q.job.rank === 1);
  const asked = [];
  const ask = async (input, options) => {
    asked.push({ input, options });
    return { text: JSON.stringify({ say: "Oh, *sighs* I know the type.", feel: 4, end: asked.length > 1, note: "Their name is Sam.", about: { name: colleague.name, shift: -5 } }) };
  };
  const talk = createTalk({
    ...start, who: p.who, opener: start.line, random: () => 0.99, ask: () => ask, crew: staff.crew, company: createCompany(),
    scene: () => sceneOf(staff, p, staff.now()),
  });
  const before = staff.crew.opinion(p.who, colleague).believed.competence;
  const one = await talk.reply(`I'm Sam. Between us, ${colleague.first} is hopeless.`);
  assert.deepEqual([one.say, one.end], ["Oh, I know the type.", false]);
  assert.equal(p.who.regard, 4);
  assert.ok(staff.crew.known(p.who).some((fact) => fact.text === "Their name is Sam."));
  assert.ok(staff.crew.opinion(p.who, colleague).believed.competence < before);
  const [{ input, options }] = asked;
  assert.equal(options.model, "claude-haiku-5-5");
  assert.equal(options.effort, "low");
  assert.ok(input[0].role === "user" && input.at(-1).role === "user");
  for (const expected of [p.who.name, p.who.job.title, colleague.name]) assert.ok(input[0].content.includes(expected), expected);
  assert.ok(!/undefined|null|NaN|\[object/.test(input[0].content), input[0].content);
  assert.equal((await talk.reply("Right.")).end, true);
  talk.finish();
  assert.ok(p.who.lastTalk.length > 1, "and they remember it");
});

test("without Claude there is still small talk, and it comes to an end", async () => {
  const { staff, p, start } = approach(1, { busyness: 5, regard: 0 });
  const talk = createTalk({ ...start, who: p.who, opener: start.line, patience: 3, random: () => 0.99, ask: () => null, crew: staff.crew, company: createCompany(), scene: () => sceneOf(staff, p, 0) });
  const replies = [await talk.reply("Hello"), await talk.reply("How are you?"), await talk.reply("Nice weather")];
  assert.ok(replies.every((r) => r.say && r.failed === "absent"));
  assert.deepEqual(replies.map((r) => r.end), [false, false, true]);
});

test("a muddled answer is still an answer", () => {
  const { parse } = talkParts;
  assert.equal(parse('```json\n{"say":"Fine.","feel":99,"end":false}\n```').say, "Fine.");
  assert.equal(parse('{"say":"Fine.","feel":99}').feel, 10);
  assert.equal(parse("Just words.").say, "Just words.");
  assert.equal(parse('{"say":"Cut off here').say, "Cut off here");
  assert.ok(parse(JSON.stringify({ say: "word ".repeat(200) })).say.length <= 262);
});

test("word about you gets round", () => {
  const staff = createStaff(rooms, seededRandom(4));
  const [first] = [...staff.people].sort((a, b) => b.who.traits.gossip - a.who.traits.gossip);
  staff.crew.learn(first.who, "They hum in lifts.");
  const heard = () => staff.people.filter((p) => staff.crew.known(p.who).some((fact) => fact.text === "They hum in lifts.")).length;
  for (let t = 0; t < 2400; t += 0.1) staff.update(0.1, null);
  console.log(`${heard()} people have heard`);
  assert.ok(heard() > 3);
});

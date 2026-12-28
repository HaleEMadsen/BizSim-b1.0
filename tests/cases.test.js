// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
for (const name of ["world", "relations", "repute", "people", "desks", "remarks", "talk", "manners", "printing", "staff", "company"]) require(`../src/${name}.js`);
const { rooms } = globalThis.BIZSIM;
const { createStaff, createTalk, createCompany, sceneOf, talkParts } = globalThis;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const OFFENCE = { quote: "You are a waste of a chair.", gist: "insulted them", gravity: 2 };

/** Say something terrible to a junior in Sales, go and hide in Finance, and see. */
function scandal(seed, { liked = 0, verdict = "warning", twice = false } = {}) {
  const staff = createStaff(rooms, seededRandom(seed));
  const { crew } = staff;
  for (const q of crew.people) if (q.job.rank > 1) q.regard = liked;
  const p = staff.people.find((q) => q.home.room === "sales" && q.home.seat.rank === 1 && q.seated && !q.plan.length && !q.talk);
  const player = { room: "sales", x: p.home.seat.visit[0], y: p.home.seat.visit[1], face: "up", moving: false };
  const before = p.who.regard;
  staff.accuse(p, OFFENCE, player);
  const log = [];
  let left = twice ? 2 : 1;
  for (let t = 0; t < 700 && left; t += 0.1) {
    if (t > 6) Object.assign(player, { room: "cfo", x: 270, y: 240, sitting: true });
    staff.update(0.1, player);
    const said = staff.takeRemark();
    if (!said) continue;
    log.push({ t, ...said });
    if (said.kind === "hearing") {
      for (let s = 0; s < 20; s += 0.1) staff.update(0.1, player);
      assert.ok(said.who.withPlayer && said.who.room === player.room, "the CEO stays for the conversation");
      staff.closeHearing(verdict, player);
      if (--left) staff.accuse(p, OFFENCE, player);
    }
    if (said.kind === "burying") left = 0;
  }
  return { staff, crew, p, before, log, file: crew.cases[0] };
}

test("something terrible goes up the chain to the CEO, who comes for you", () => {
  let heard = 0;
  for (const seed of [1, 2, 3, 4]) {
    const { file, log, p, before, crew } = scandal(seed);
    console.log(file.heard.map((q) => q.job.title).join(" > "), file.status, log.map((r) => `${r.t | 0}s ${r.kind}`).join(", "));
    if (file.status !== "heard") continue;
    heard++;
    assert.equal(file.heard.at(-1).job.rank, 4);
    assert.equal(file.outcome, "warning");
    assert.ok(p.who.regard <= before - 20);
    assert.ok(file.heard.every((q) => crew.known(q).some((fact) => fact.grave)), "and nobody forgets it");
  }
  assert.ok(heard >= 3, `${heard} of 4`);
});

test("a boss who likes you may bury it", () => {
  const files = [1, 2, 3, 4, 5, 6].map((seed) => scandal(seed, { liked: 60 }));
  const buried = files.filter(({ file }) => file.status === "buried");
  assert.ok(buried.length >= 4, `${buried.length} of 6`);
  for (const { file, log } of buried) {
    assert.ok(file.buriedBy.job.rank < 4 && !file.heard.some((q) => q.job.rank === 4));
    assert.ok(log.some((r) => r.kind === "burying"), "and lets you know");
  }
});

test("the first time is a warning whatever the CEO would like, and the second is the end", () => {
  const { staff, crew, log } = scandal(1, { verdict: "fired", twice: true });
  assert.equal(crew.cases[0].outcome, "warning");
  assert.equal(crew.cases[1].outcome, "fired");
  assert.equal(log.at(-1).hearing.warnings, 1);
  assert.equal(staff.takeRemark().kind, "fired");
});

const person = (staff) => staff.people.find((q) => q.home.room === "sales" && q.home.seat.rank === 1 && q.seated && !q.plan.length);
function talkTo(staff, p, answers, more = {}) {
  const asked = [];
  const ask = () => async (input) => {
    asked.push(input);
    return { text: JSON.stringify(answers[Math.min(asked.length, answers.length) - 1]) };
  };
  const talk = createTalk({
    who: p.who, patience: 5, opener: "Yes?", ask, crew: staff.crew, company: createCompany(), spare: (last, abuse) => (abuse ? "abused" : "Hm."),
    scene: () => sceneOf(staff, p, 0), ...more,
  });
  return { talk, asked };
}

test("a talk reports what was terrible about it, and ends", async () => {
  const staff = createStaff(rooms, seededRandom(1));
  const p = person(staff);
  const { talk } = talkTo(staff, p, [{ say: "Wow. No.", feel: -9, offence: 2, gist: "insulted her work" }]);
  const got = await talk.reply("You are useless.");
  assert.ok(got.end);
  assert.deepEqual(got.offence, { quote: "You are useless.", gist: "insulted her work", gravity: 2 });
  const rude = talkTo(staff, p, [{ say: "Charming.", feel: -2, offence: 1 }]).talk;
  assert.equal((await rude.reply("Nice tie. Did you lose a bet?")).offence, null);
});

test("without Claude only plain abuse counts", async () => {
  const staff = createStaff(rooms, seededRandom(1));
  const say = (text) => talkTo(staff, person(staff), [], { ask: () => null }).talk.reply(text);
  assert.ok((await say("You're an idiot")).offence && (await say("I hate you")).offence);
  assert.equal((await say("You are a lovely person, and that idiot printer is not")).offence, null);
});

test("the CEO opens the hearing knowing what was said, and turns always alternate", async () => {
  const staff = createStaff(rooms, seededRandom(2));
  const ceo = staff.people.find((q) => q.home.seat.rank === 4);
  const file = { by: person(staff).who, heard: [ceo.who], status: "heard", ...OFFENCE };
  const { talk, asked } = talkTo(staff, ceo, [{ say: "Explain." }, { say: "Go on." }, { say: "You're warned.", end: true, verdict: "warning" }], { hearing: { file, warnings: 0 } });
  assert.equal((await talk.begin()).say, "Explain.");
  assert.equal((await talk.reply("It was a joke.")).verdict, null);
  const last = await talk.reply("Sorry.");
  assert.ok(last.end && last.verdict === "warning");
  assert.ok(asked[0][0].content.includes(OFFENCE.quote) && asked[0][0].content.includes(file.by.name));
  for (const input of asked) {
    input.forEach((turn, n) => assert.equal(turn.role, n % 2 ? "assistant" : "user"));
    assert.equal(input.at(-1).role, "user");
    assert.ok(!/undefined|null|\[object/.test(input[0].content), input[0].content);
  }
});

test("those involved remember the case when you next talk to them", async () => {
  const { crew, p, staff } = scandal(1);
  const { talk, asked } = talkTo(staff, p, [{ say: "What." }]);
  await talk.reply("Hello again");
  assert.ok(asked[0][0].content.includes(OFFENCE.quote) && asked[0][0].content.includes("formal warning"));
  assert.equal(crew.cases.length, 1);
});

test("kindness and cruelty both spread by gossip", () => {
  const spread = (regard) => {
    const staff = createStaff(rooms, seededRandom(4));
    const [first] = [...staff.people].sort((a, b) => b.who.traits.gossip - a.who.traits.gossip);
    const rest = staff.people.filter((p) => p !== first);
    const mean = () => rest.reduce((sum, p) => sum + p.who.regard, 0) / rest.length;
    first.who.regard = regard;
    staff.crew.learn(first.who, "They did something memorable.", null, 0, true);
    const before = mean();
    for (let t = 0; t < 1800; t += 0.1) staff.update(0.1, null);
    return mean() - before;
  };
  const [good, bad] = [spread(80), spread(-80)];
  console.log({ good, bad });
  assert.ok(good > 0.5 && bad < -0.5);
});

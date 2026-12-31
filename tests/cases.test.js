// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
for (const name of ["world", "relations", "repute", "people", "nature", "desks", "remarks", "talk", "library/gossip", "whispers", "manners", "printing", "staff", "company"]) require(`../src/${name}.js`);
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
  p.who.politics = 50; // the conservative may keep it to themselves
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
    scene: () => sceneOf(staff, p, 0), random: () => 0.99, ...more,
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
  const { talk, asked } = talkTo(staff, ceo, [{ say: "Explain." }, { say: "Go on.", end: true }, { say: "Why was it funny?", end: true, verdict: "warning" }, { say: "I see." }, { say: "You're warned.", end: true, verdict: "warning" }], { hearing: { file, warnings: 0 } });
  assert.equal((await talk.begin()).say, "Explain.");
  assert.equal((await talk.reply("It was a joke.")).verdict, null);
  // Asking a question means waiting for the answer.
  assert.deepEqual(await talk.reply("It wasn't meant that way.").then((r) => [r.end, r.verdict]), [false, null]);
  assert.equal((await talk.reply("It wasn't funny.")).end, false);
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

test("asked what you meant, you can explain it, dodge it or walk off", async () => {
  const staff = createStaff(rooms, seededRandom(1));
  const p = person(staff);
  const asks = { say: "What's that supposed to mean?", offence: 2, gist: "made a crack", end: true };
  const start = async (then) => {
    const { talk, asked } = talkTo(staff, p, [asks, then]);
    const first = await talk.reply("Nice work. For you.");
    assert.ok(!first.end && !first.offence, "they wait for an answer");
    return { talk, asked };
  };
  const good = await start({ say: "Oh. Right. Fine.", offence: 0 });
  assert.equal((await good.talk.reply("I meant it was a hard job.")).offence, null);
  assert.ok(good.asked[1].at(-1).content.includes("Nice work. For you."));
  assert.equal(good.talk.unexplained(), null);
  const bad = await start({ say: "Is that right?", offence: 2 });
  const got = await bad.talk.reply("You heard.");
  assert.ok(got.end);
  assert.equal(got.offence.quote, "Nice work. For you.");
  assert.equal((await start(asks)).talk.unexplained().quote, "Nice work. For you.");
});

test("the busy break off even a pleasant chat, and the idle hardly ever", async () => {
  const staff = createStaff(rooms, seededRandom(1));
  const p = person(staff);
  const length = async (busyness) => {
    p.who.busyness = busyness;
    const random = seededRandom(77);
    let total = 0;
    for (let n = 0; n < 40; n++) {
      const { talk } = talkTo(staff, p, [{ say: "Ha, yes." }], { patience: 9, random });
      for (total++; !(await talk.reply("Nice day.")).end; ) total++;
    }
    return total / 40;
  };
  const [idle, swamped] = [await length(10), await length(95)];
  console.log({ idle, swamped });
  assert.ok(idle > 8 && swamped < 6);
});

test("how a vague remark is taken depends on who hears it", () => {
  const staff = createStaff(rooms, seededRandom(1));
  const p = person(staff);
  const { who } = p;
  const told = (change, heard = []) => {
    Object.assign(who, { sex: "woman", regard: 0, busyness: 40, ...change });
    Object.assign(who.traits, { neuroticism: 50, agreeableness: 50 });
    const text = talkParts.brief({ who, crew: staff.crew, company: createCompany(), ...sceneOf(staff, p, 0), heard, past: [], topics: new Set() });
    return ["strikes you as sinister", "warily", "worst way"].findIndex((word) => text.includes(word));
  };
  assert.equal(told({ sex: "man", regard: 12 }), 0);
  assert.equal(told({}), 1);
  assert.equal(told({ regard: 40 }), 0);
  assert.equal(told({ busyness: 95 }), 2);
  assert.equal(told({}, [1, 2].map((n) => ({ text: `Leered ${n}`, from: null, hops: 0, grave: true }))), 2);
});

test("whether the CEO believes a denial depends on the CEO, and on her", async () => {
  const staff = createStaff(rooms, seededRandom(2));
  const ceo = staff.people.find((q) => q.home.seat.rank === 4);
  const { who: her } = person(staff);
  her.sex = "woman";
  const file = { kind: "leering", by: her, heard: [ceo.who], status: "heard", gravity: 2, gist: "leered at her", warned: 0 };
  const lean = (politics, beauty, regard, warned) => {
    Object.assign(ceo.who, { politics, regard });
    her.traits.beauty = beauty;
    return talkParts.disbelief(staff.crew, ceo.who, { ...file, warned }, 0).lean;
  };
  const [sceptic, believer] = [lean(95, 10, 30, 0), lean(5, 90, -10, 2)];
  console.log({ sceptic, believer });
  assert.ok(sceptic > 0.6 && believer < -0.2);
  // The same denial, without Claude to weigh it.
  const plead = async () => {
    const { talk } = talkTo(staff, ceo, [], { ask: () => null, patience: 3, hearing: { file, warnings: 0 } });
    await talk.begin();
    await talk.reply("I have no idea what you mean.");
    await talk.reply("I was walking to the printer.");
    return (await talk.reply("I never looked at her.")).verdict;
  };
  assert.equal(await plead(), "warning");
  lean(95, 10, 30, 0);
  assert.equal(await plead(), "let_off");
});

test("complaints climb one boss at a time, unless somebody is in a state", () => {
  const { people } = createStaff(rooms, seededRandom(1));
  assert.ok(people.length);
  const steps = (change) => {
    let skipped = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const staff = createStaff(rooms, seededRandom(seed));
      for (const { who } of staff.people) {
        Object.assign(who.traits, { neuroticism: 50, agreeableness: 50, ...change });
        who.regard = -10;
        who.politics = 50;
      }
      const p = person(staff);
      const player = { room: "cfo", x: 270, y: 240, face: "down", sitting: true };
      staff.accuse(p, OFFENCE, player);
      const [file] = staff.crew.cases;
      for (let t = 0; t < 500 && file.status === "open"; t += 0.1) staff.update(0.1, player);
      if (file.heard.map((q) => q.job.rank).join() !== "2,3,4") skipped++;
    }
    return skipped;
  };
  const [level, frantic] = [steps({}), steps({ neuroticism: 98, agreeableness: 5 })];
  console.log({ level, frantic });
  assert.equal(level, 0);
  assert.ok(frantic >= 2);
});

test("a creepy remark isn't reported, but it gets about", async () => {
  const staff = createStaff(rooms, seededRandom(4));
  const p = [...staff.people].sort((a, b) => b.who.traits.gossip - a.who.traits.gossip)[0];
  const { talk } = talkTo(staff, p, [{ say: "Ha. Okay.", offence: 1, manner: "creepy", gist: "remarked on her legs" }]);
  const { slip, offence } = await talk.reply("Nice legs. For stairs.");
  assert.equal(offence, null);
  assert.deepEqual(slip, { manner: "creepy", gist: "remarked on her legs", quote: "Nice legs. For stairs." });
  p.who.politics = 50; // the progressive might report it
  const before = p.who.regard;
  staff.slip(p, slip, { room: p.room, x: p.x, y: p.y });
  assert.ok(p.who.regard <= before - 7 && !staff.crew.cases.length);
  // How far it gets depends on who their friends are, so try a few offices.
  const heard = [4, 5, 6].map((seed) => {
    const office = createStaff(rooms, seededRandom(seed));
    const [q] = [...office.people].sort((a, b) => b.who.traits.gossip - a.who.traits.gossip);
    q.who.politics = 50;
    office.slip(q, slip, { room: q.room, x: q.x, y: q.y });
    for (let t = 0; t < 1500; t += 0.1) office.update(0.1, null);
    return office.people.filter((x) => office.crew.known(x.who).some((fact) => /creepy/.test(fact.text))).length;
  });
  console.log(`${heard} have heard`);
  assert.ok(heard.reduce((a, b) => a + b) >= 7);
});

test("progressives report sooner, conservatives let more go, but nobody lets go the unforgivable", () => {
  const reported = (politics, act) => {
    let count = 0;
    for (let seed = 1; seed <= 25; seed++) {
      const staff = createStaff(rooms, seededRandom(seed));
      const p = staff.people.find((q) => q.home.seat.rank === 1 && q.seated);
      p.who.politics = politics;
      act(staff, p, { room: p.room, x: p.x, y: p.y });
      count += staff.crew.cases.length;
    }
    return count;
  };
  const creepy = (staff, p, at) => staff.slip(p, { manner: "creepy", gist: "remarked on her legs", quote: "Nice legs." }, at);
  const insult = (staff, p, at) => staff.accuse(p, OFFENCE, at);
  const vile = (staff, p, at) => staff.accuse(p, { ...OFFENCE, gravity: 3 }, at);
  const counts = [5, 50, 95].map((politics) => [creepy, insult, vile].map((act) => reported(politics, act)));
  console.log(counts);
  const [left, middle, right] = counts;
  assert.ok(left[0] > 8 && middle[0] === 0 && right[0] === 0);
  assert.ok(left[1] === 25 && middle[1] === 25 && right[1] < 20);
  assert.ok(counts.every(([, , worst]) => worst === 25));
});

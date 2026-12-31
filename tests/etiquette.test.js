// Run with:  node --test
// Waiting one's turn, speaking first, and saying sorry.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/data.js");
for (const name of ["world", "relations", "repute", "people", "nature", "desks", "remarks", "talk", "library/gossip", "whispers", "manners", "printing", "staff", "furniture"]) require(`../src/${name}.js`);
const { rooms } = globalThis.BIZSIM;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** The player talks to somebody at a desk just as a colleague sets off to see them. */
function queue(seed, traits = {}, minutes = 2) {
  const staff = globalThis.createStaff(rooms, seededRandom(seed));
  for (let t = 0; t < 20; t += 0.2) staff.update(0.2, null);
  const caller = staff.people.find((p) => p.plan.some((s) => s.friend && !s.oversee && !s.there) && p.home.seat.rank < 3);
  if (!caller) return null;
  const step = caller.plan.find((s) => s.friend);
  const { friend } = step;
  Object.assign(caller.who.traits, traits);
  const [x, y] = friend.home.seat.visit;
  const player = { room: friend.room, x, y, face: "up", moving: false, using: true };
  friend.who.busyness = 1;
  friend.who.regard = 80;
  const chat = staff.startChat(player);
  if (!chat?.patience || chat.who !== friend) return null;
  const seen = { staff, caller, friend, player, step, waited: 0, closest: 999, joined: 0, notices: [], before: caller.who.regard };
  for (let t = 0; t < minutes * 60 && !(step.over || (seen.waited && !caller.waiting)); t += 0.25) {
    staff.update(0.25, player);
    if (caller.waiting) {
      seen.waited += 0.25;
      seen.closest = Math.min(seen.closest, gap(caller, player));
    }
    if (friend.withPlayer && (friend.talk || (step.there && !step.over))) seen.joined++;
    for (let n = staff.takeNotice(); n; n = staff.takeNotice()) seen.notices.push(n);
  }
  return seen;
}
const queues = (traits, minutes) => Array.from({ length: 14 }, (_, n) => queue(n * 13 + 5, traits, minutes)).filter((q) => q?.waited);

test("nobody joins in while the player is talking to somebody: they stand off and wait", () => {
  const all = queues({}, 1);
  assert.ok(all.length > 4, `${all.length} queues`);
  for (const q of all) {
    assert.equal(q.joined, 0);
    assert.ok(q.closest > 30, `${q.closest} away`);
  }
});

test("the calm wait far longer than the highly strung, and those who give up think less of you", () => {
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const [calm, tense] = [{ neuroticism: 5, agreeableness: 90 }, { neuroticism: 95, agreeableness: 10 }].map((t) => queues(t, 3));
  assert.ok(mean(calm.map((q) => q.waited)) > mean(tense.map((q) => q.waited)) * 1.8, `${mean(calm.map((q) => q.waited))} against ${mean(tense.map((q) => q.waited))}`);
  const left = tense.filter((q) => q.notices.some((n) => n.kind === "gave-up" && n.who === q.caller.who));
  assert.ok(left.length > tense.length * 0.8);
  for (const q of left) assert.ok(q.caller.who.regard < q.before);
  for (const q of left) for (const n of q.notices) if (n.kind !== "cut-in") assert.ok(globalThis.LINES[n.kind](n));
});

test("when the player is done, whoever waited gets their turn", () => {
  let served = 0;
  for (let seed = 1; seed < 26; seed++) {
    const q = queue(seed * 13 + 5, { neuroticism: 5, agreeableness: 90 }, 0.4);
    if (!q?.caller.waiting) continue;
    q.staff.endChat(q.friend);
    q.player.using = false;
    if (seed % 2) q.player.x = q.player.y = -500; // and otherwise they stay planted there
    q.caller.waited = q.step.turn?.waited > q.step.turn?.limit * 0.25;
    for (let t = 0; t < 40 && !q.step.there; t += 0.1) q.staff.update(0.1, q.player);
    assert.ok(q.step.there, "got to them in the end");
    if (!(seed % 2)) assert.ok(gap(q.caller, q.player) > 30, "and not by standing on the player's toes");
    if (q.caller.waited) assert.equal(q.caller.hurtBy, "waiting", "and is owed a word");
    served++;
  }
  assert.ok(served > 3, `${served} served`);
});

test("breaking in on two people costs regard, unless pardon is begged first", () => {
  const turned = { rude: 0, polite: 0 };
  let tried = 0;
  for (let seed = 1; seed <= 26; seed++) for (const manner of ["rude", "polite"]) {
    const staff = globalThis.createStaff(rooms, seededRandom(seed));
    const pair = () => staff.people.find((p) => p.talk?.leads && p.seated && p.talk.with.seated && p.talk.seconds > 1);
    for (let t = 0; t < 40 && !pair(); t += 0.2) staff.update(0.2, null);
    const p = pair();
    if (!p) continue;
    tried++;
    Object.assign(p.who, { busyness: 5, regard: 20 });
    const [x, y, face] = p.home.seat.visit;
    const player = { room: p.room, x, y, face, moving: false };
    if (manner === "polite") staff.excuseMe(player);
    staff.takeRemark();
    const start = staff.startChat(player);
    if (start.patience) continue;
    turned[manner]++;
    if (manner === "rude") {
      assert.ok(start.who.who.regard < 20 || start.who !== p);
      assert.equal(staff.owed(player), start.who, "and an apology is owed");
      staff.excuseMe(player);
      assert.equal(staff.takeRemark().kind, "apology");
      assert.notEqual(staff.owed(player), start.who);
    }
  }
  assert.ok(tried > 25, `${tried} tried`);
  assert.ok(turned.polite < turned.rude * 0.7, `${turned.polite} polite and ${turned.rude} rude were turned away`);
});

test("an apology works better at once, and wears thin", () => {
  const rate = (setup) => {
    let yes = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const staff = globalThis.createStaff(rooms, seededRandom(seed * 7));
      const near = staff.people.find((p) => p.room === "hr" && p.seated);
      Object.assign(near.who, { regard: 0 });
      near.who.traits.neuroticism = 50;
      const player = { room: "hr", x: near.x - 24, y: near.y, face: "right", moving: false, using: true };
      yes += setup(staff, near, player);
    }
    return yes / 40;
  };
  const sorry = (staff, player) => {
    staff.excuseMe(player);
    return Number(staff.takeRemark().forgiven);
  };
  const prompt = rate((staff, p, player) => (staff.bump(p, player), sorry(staff, player)));
  const late = rate((staff, p, player) => {
    staff.bump(p, player);
    for (let t = 0; t < 21; t += 0.3) staff.update(0.3, player);
    staff.takeRemark();
    return staff.owed(player) === p ? sorry(staff, player) : 0;
  });
  const worn = rate((staff, p, player) => {
    let last = 0;
    for (let n = 0; n < 6; n++) {
      p.nextBump = 0;
      p.bumps = 0;
      p.lastBump = -999;
      staff.bump(p, player);
      last = sorry(staff, player);
    }
    return last;
  });
  assert.ok(prompt > late + 0.15 && prompt > worn + 0.3, `${prompt} at once, ${late} late, ${worn} the sixth time`);
});

test("somebody may speak first: seldom, and mostly those with work in common and something to say", () => {
  const tries = (work, extraversion) => {
    let count = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const staff = globalThis.createStaff(rooms, seededRandom(seed * 31));
      for (const p of staff.people) Object.assign(p.who.traits, { extraversion });
      const player = { room: "cfo", x: 190, y: 120, face: "down", moving: false, using: false, work: () => (work ? { title: "The budget" } : null) };
      for (let t = 0; t < 90; t += 0.2) {
        player.x = 190 + Math.sin(t / 9) * 70; // wandering through
        player.moving = true;
        staff.update(0.2, player);
        const remark = staff.takeRemark();
        if (remark?.kind !== "overture") continue;
        count++;
        assert.ok(globalThis.LINES.overture(remark).includes(remark.name));
        if (work) assert.match(remark.line, /The budget/);
        const start = staff.startChat(player);
        assert.ok(start.patience > 5 && start.line === remark.line && start.began);
        break;
      }
    }
    return count;
  };
  const [idle, keen, shy] = [tries(false, 50), tries(true, 90), tries(true, 5)];
  assert.ok(idle <= 5, `${idle} of 12 with nothing in common`);
  assert.ok(keen > shy && keen > idle, `${keen} outgoing, ${shy} shy`);
});

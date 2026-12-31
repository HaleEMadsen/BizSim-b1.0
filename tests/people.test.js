// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/relations.js");
require("../src/repute.js");
require("../src/people.js");
require("../src/orgplan.js");
require("../src/orgchart.js");

const { createPeople, charm, TRAITS } = globalThis;

function seededRandom(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
const crews = Array.from({ length: 150 }, (_, n) => createPeople(seededRandom(n * 7919 + 1)));
const everyone = crews.flatMap((c) => c.people);
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const trait = (name) => (p) => (name === "politics" ? p.politics : p.traits[name]);
const gap = (name, one, other) =>
  mean(everyone.filter(one).map(trait(name))) - mean(everyone.filter(other).map(trait(name)));
function correlation(a, b) {
  const [xs, ys] = [a, b].map((name) => everyone.map(trait(name)));
  const [mx, my] = [mean(xs), mean(ys)];
  const cross = mean(xs.map((x, n) => (x - mx) * (ys[n] - my)));
  return cross / Math.sqrt(mean(xs.map((x) => (x - mx) ** 2)) * mean(ys.map((y) => (y - my) ** 2)));
}

test("every game keeps to the quotas", () => {
  for (const { people } of crews) {
    const share = (is) => people.filter(is).length / people.length;
    const within = (is, low, high) => assert.ok(share(is) >= low && share(is) <= high, `${is}: ${share(is)}`);
    within((p) => p.sex === "man", 0.5, 0.7);
    within((p) => p.age === "young", 0.2, 0.3);
    within((p) => p.age === "middle-aged", 0.5, 0.6);
    within((p) => p.race === "white", 0.7, 0.9);
    assert.ok(people.filter((p) => p.job.senior).every((p) => p.age !== "young"));
    assert.equal(new Set(people.map((p) => p.name)).size, 46);
    const remote = people.filter((p) => p.remote);
    assert.ok(remote.length === 12 && remote.every((p) => p.job.rank === 1));
  }
});

test("departments have the mix they should", () => {
  const men = (is) => mean(everyone.filter((p) => is(p.job)).map((p) => Number(p.sex === "man")));
  assert.ok(men((j) => j.title === "Developer") > 0.75);
  assert.ok(men((j) => j.title === "Account Executive") > 0.75);
  for (const title of ["Accountant", "Support Representative", "Content Writer"])
    assert.ok(men((j) => j.title === title) < 0.4, title);
  assert.ok(men((j) => j.dept === "hr") < 0.45);
});

test("traits stay between 1 and 100, cluster round the middle and follow the nudges", () => {
  for (const p of everyone)
    for (const value of [...TRAITS.map((t) => p.traits[t]), p.politics])
      assert.ok(Number.isInteger(value) && value >= 1 && value <= 100);
  const middling = everyone.filter((p) => Math.abs(p.traits.integrity - 50) < 18).length / everyone.length;
  assert.ok(middling > 0.6 && middling < 0.75, `${middling}`);
  const together = correlation("competence", "conscientiousness");
  assert.ok(together > 0.3 && together < 0.5, `${together}`);
  assert.ok(gap("beauty", (p) => p.job.senior, (p) => !p.job.senior && p.age !== "young") > 5);
  assert.ok(gap("extraversion", (p) => p.job.team === "Sales", (p) => p.job.team === "Engineering") > 18);
  assert.ok(gap("neuroticism", (p) => p.age === "old", (p) => p.age === "young") < -3);
});

test("race never moves a trait, only politics", () => {
  // The same job, sex and age, or the comparison would measure those instead.
  const same = (p) => p.job.title === "Developer" && p.sex === "man" && p.age !== "old";
  for (const name of TRAITS) {
    const difference = gap(name, (p) => same(p) && p.race !== "white", (p) => same(p) && p.race === "white");
    assert.ok(Math.abs(difference) < 7, `${name}: ${difference}`);
  }
  assert.ok(gap("politics", (p) => same(p) && p.race !== "white", (p) => same(p) && p.race === "white") < -8);
});

test("politics leans the way it should", () => {
  assert.ok(correlation("politics", "openness") < -0.2);
  assert.ok(correlation("politics", "neuroticism") < -0.1);
  assert.ok(correlation("politics", "gossip") < -0.1);
  assert.ok(correlation("politics", "agreeableness") < -0.03);
  assert.ok(correlation("politics", "conscientiousness") > 0.05);
  const tidier = gap("conscientiousness", (p) => p.politics > 50, (p) => p.politics <= 50);
  assert.ok(tidier > 1.5 && tidier < 4.5, `conservatives are about 3 points more conscientious: ${tidier.toFixed(1)}`);
  assert.ok(gap("politics", (p) => p.age === "old", (p) => p.age === "young") > 8);
  assert.ok(gap("politics", (p) => p.job.dept === "hr", (p) => p.job.dept === "cfo") < -8);
});

test("looks count steadily for women, and for men only at 80 and 90", () => {
  const at = (sex, beauty) => charm({ sex, traits: { beauty } });
  assert.ok(at("woman", 60) > at("woman", 55) && at("woman", 55) > at("woman", 30));
  assert.equal(at("man", 79), at("man", 10));
  assert.ok(at("man", 80) > at("man", 79) && at("man", 90) > at("man", 89) && at("man", 89) === at("man", 80));
});

test("everyone has an ally and an enemy, and enmity is often one-sided", () => {
  let mutual = 0;
  let total = 0;
  const allied = [];
  const opposed = [];
  const circles = { 1: [], 3: [], woman: [], man: [] };
  for (const crew of crews)
    for (const p of crew.people) {
      const [allies, enemies] = [crew.allies(p), crew.enemies(p)];
      assert.ok(allies.length && enemies.length, p.name);
      assert.ok(allies.every((q) => q !== p && crew.isAlly(q, p) && !enemies.includes(q)));
      for (const q of enemies) {
        total++;
        mutual += crew.isEnemy(q, p);
        opposed.push(Math.abs(p.politics - q.politics));
      }
      for (const q of allies) allied.push(Math.abs(p.politics - q.politics));
      circles[p.job.rank]?.push(allies.length + enemies.length);
      if (p.job.rank === 1) circles[p.sex].push(allies.length);
    }
  assert.ok(mutual / total < 0.4);
  assert.ok(mean(opposed) > mean(allied) + 8, "politics divides");
  assert.ok(mean(circles[3]) > mean(circles[1]) + 2, "rank widens the web");
  assert.ok(mean(circles.woman) > mean(circles.man) + 0.5);
});

test("a crooked manager resents a gifted subordinate", () => {
  const rate = (honest) => {
    const pairs = crews.flatMap((crew) =>
      crew.people
        .filter((m) => m.job.rank === 3 && (honest ? m.traits.integrity > 60 : m.traits.integrity < 40))
        .flatMap((m) =>
          crew.people
            .filter((p) => p.job.dept === m.job.dept && p.job.rank < 3 && p.traits.competence > m.traits.competence + 10)
            .map((p) => Number(crew.isEnemy(m, p))),
        ),
    );
    return mean(pairs);
  };
  assert.ok(rate(false) > rate(true) * 1.5, `${rate(false)} against ${rate(true)}`);
});

test("people know their own team best, and gossip spreads what they know", () => {
  const depths = { team: [], department: [], stranger: [] };
  for (const crew of crews.slice(0, 40))
    for (const a of crew.people)
      for (const b of crew.people) {
        if (a === b || a.job.rank > 1 || b.job.rank > 1) continue;
        const tie = a.job.dept !== b.job.dept ? "stranger" : a.job.team === b.job.team ? "team" : "department";
        depths[tie].push(crew.opinion(a, b).depth);
      }
  assert.ok(mean(depths.team) > mean(depths.department) + 0.1);
  assert.ok(mean(depths.department) > mean(depths.stranger) + 0.1);

  const crew = createPeople(seededRandom(5));
  const [a, b] = [crew.people[2], crew.people[20]];
  const about = crew.gossip(a, b);
  assert.ok(about && about !== a && about !== b);
  assert.equal(crew.opinion(b, about).from, a);
  const { believed } = crew.opinion(b, about);
  for (const value of Object.values(believed)) assert.ok(value >= 1 && value <= 100);
});

test("the CEO knows the executives better than the ranks", () => {
  for (const crew of crews.slice(0, 40)) {
    const [ceo] = crew.people;
    const known = (is) => mean(crew.people.filter((p) => p !== ceo && is(p.job.rank)).map((p) => crew.opinion(ceo, p).depth));
    assert.ok(known((r) => r === 3) > known((r) => r === 1) + 0.1);
  }
});

test("friends in People protect you from complaints", () => {
  const rate = (friendly) => {
    const outcomes = [];
    for (const crew of crews)
      for (const to of crew.people.filter((p) => p.job.title === "HR Lead"))
        for (const about of crew.people.filter((p) => p !== to && crew.isAlly(to, p) === friendly)) {
          const by = crew.people.find((p) => p !== about && p !== to);
          outcomes.push(Number(crew.complain(by, about, to)));
        }
    return mean(outcomes);
  };
  assert.ok(rate(true) < rate(false) / 2);
});

test("the org plan starts from today's jobs and stays sensible from 30 people to 200", () => {
  const { orgAt, movesBetween, changes, SIZES } = globalThis.orgPlan;
  assert.equal(changes.length, SIZES.at(-1) - SIZES[0]); // one move a head
  const tally = (list) => list.reduce((to, [title, n]) => to.set(title, (to.get(title) || 0) + n), new Map());
  const jobsAt = (size) => {
    const { top, departments } = orgAt(size);
    const teams = departments.flatMap((d) => d.teams);
    const groups = teams.flatMap((t) => t.groups);
    return tally([...top, ...departments.map((d) => [d.head, 1]), ...teams.flatMap((t) => [[t.lead, 1], ...t.roles]), ...groups.flatMap((g) => [[g.manager, g.managers], ...g.roles])]);
  };
  assert.deepEqual([...jobsAt(46)].sort(), [...tally(crews[0].people.map((p) => [p.job.title, 1]))].sort());
  for (let size = SIZES[0]; size <= SIZES.at(-1); size++) {
    assert.equal([...jobsAt(size).values()].reduce((a, b) => a + b), size);
    for (const t of orgAt(size).departments.flatMap((d) => d.teams)) {
      const direct = [...t.roles, ...t.groups.map((g) => [g.manager, g.managers])].reduce((sum, [, n]) => sum + n, 0);
      assert.ok(Math.max(direct, ...t.groups.flatMap((g) => g.spans)) <= 13, `${t.name} at ${size}`);
    }
  }
  const up = movesBetween(46, 80).join;
  assert.equal(up.length, 34);
  assert.deepEqual(movesBetween(80, 46).leave, [...up].reverse());
});

test("the org chart shows everyone once, each under the right boss", () => {
  const { people } = crews[0];
  const { ceo, departments } = globalThis.hierarchy(people);
  const shown = [ceo, ...departments.flatMap(({ head, teams }) => [head, ...teams.flatMap((t) => [t.lead, ...t.reports])])];
  assert.equal(shown.length, people.length);
  assert.equal(new Set(shown).size, people.length);
  assert.equal(departments.reduce((sum, d) => sum + d.size, 1), people.length);
  for (const { head, teams } of departments) {
    assert.equal(head.job.rank, 3);
    for (const { lead, reports } of teams) assert.ok(lead.job.rank === 2 && reports.length > 0, lead.job.title);
  }
});

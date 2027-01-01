// Who is on whose side, and who knows what about whom. Alliances are shared. Enmity is
// not: it is how one person sees another, and the other may have no idea.
{
  const sameTeam = (a, b) => a.job.dept === b.job.dept && a.job.team === b.job.team && a.job.team;
  const sameDept = (a, b) => a.job.dept === b.job.dept;
  const isBossOf = (a, b) =>
    a.job.rank > b.job.rank &&
    (a.job.rank === 4 ? b.job.rank === 3 : sameDept(a, b) && (a.job.rank === 3 || sameTeam(a, b)));
  const manages = (p) => p.job.rank > 1;
  /** Politics from -1, conservative, to 1, progressive. */
  const leaning = (p) => (50 - p.politics) / 50;

  // How well people know each other before anyone gossips, closest tie first.
  const TIES = [
    [(a, b) => sameTeam(a, b), 0.8],
    [(a, b) => isBossOf(a, b) || isBossOf(b, a), 0.65],
    [(a, b) => sameDept(a, b), 0.5],
    [(a, b) => a.job.rank >= 3 && b.job.rank >= 3, 0.5],
    [(a, b) => a.job.rank === 2 && b.job.rank === 2, 0.25],
    [() => true, 0.08],
  ];

  // What is plain to see, and what you only learn by knowing someone or hearing about it.
  const PLAIN = {
    beauty: 1, extraversion: 0.7, conscientiousness: 0.6, neuroticism: 0.5, agreeableness: 0.5,
    openness: 0.4, gossip: 0.3, competence: 0.2, politics: 0.15, integrity: 0.05,
  };

  function createRelations(people, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const allies = people.map(() => new Set());
    const enemies = people.map(() => new Set()); // whom each one regards as an enemy
    const off = (p, trait) => (p.traits[trait] - 50) / 50; // -1 to 1

    // ---- allies

    /** What draws two people together. */
    function affinity(a, b) {
      let score = normal() * 12;
      if (sameTeam(a, b)) score += 16;
      else if (sameDept(a, b)) score += 8;
      if (a.job.rank >= 3 && b.job.rank >= 3) score += 12;
      score += 12 - Math.abs(a.politics - b.politics) * 0.45;
      if (a.age === b.age) score += 6;
      if (a.race !== "white" && b.race !== "white") score += 14;
      if (a.sex === "woman" && b.sex === "woman") score += 7;
      score += (charm(a) + charm(b)) * 8;
      score += (off(a, "agreeableness") + off(b, "agreeableness")) * 4;
      // Progressives mix across ranks; conservatives keep more to their own.
      score += (leaning(a) + leaning(b)) * 2 * Math.abs(a.job.rank - b.job.rank);
      // Management notices the capable and the reliable.
      const [senior, junior] = a.job.rank > b.job.rank ? [a, b] : [b, a];
      if (manages(senior) && senior.job.rank > junior.job.rank)
        score += Math.max(0, off(junior, "competence")) * 14 + Math.max(0, off(junior, "conscientiousness")) * 14;
      return score;
    }

    function befriend(a, b) {
      allies[a.id].add(b.id);
      allies[b.id].add(a.id);
    }

    /** Rank, looks, gossip and an open manner widen a circle; women's circles run larger. */
    const circle = people.map((p) => {
      const base = [0, between(1, 3), between(2, 4), between(3, 6), between(4, 7)][p.job.rank];
      return Math.max(1, Math.round(
        base + charm(p) * 1.5 + off(p, "extraversion") + Math.max(0, off(p, "gossip")) * 1.5 + (p.sex === "woman" ? 0.7 : 0),
      ));
    });

    const pairs = [];
    for (const a of people)
      for (const b of people) if (a.id < b.id) pairs.push({ a, b, score: affinity(a, b) });
    pairs.sort((x, y) => y.score - x.score);
    const room = (p) => allies[p.id].size < circle[p.id];
    for (const { a, b } of pairs) if (room(a) && room(b)) befriend(a, b);
    for (const p of people)
      if (!allies[p.id].size) {
        const { a, b } = pairs.find((pair) => pair.a === p || pair.b === p);
        befriend(a, b);
      }
    // Women's networks close up: an ally's ally tends to become an ally.
    const women = people.filter((p) => p.sex === "woman");
    for (const { a, b } of pairs) {
      if (!women.includes(a) || !women.includes(b) || allies[a.id].has(b.id)) continue;
      const shared = women.some((c) => allies[a.id].has(c.id) && allies[b.id].has(c.id));
      const full = (p) => allies[p.id].size >= circle[p.id] + 2;
      if (shared && !full(a) && !full(b) && random() < 0.4) befriend(a, b);
    }

    // ---- enemies

    /** How much of a threat or an irritation `b` is, as `a` sees it. */
    function grievance(a, b) {
      const hostile = Math.max(0, -off(a, "agreeableness"));
      const crooked = Math.max(0, -off(a, "integrity"));
      const better = Math.max(0, b.traits.competence - a.traits.competence) / 50;
      let score = normal() * 10 + Math.abs(a.politics - b.politics) * 0.4;
      if (sameTeam(a, b)) score += 8;
      else if (sameDept(a, b)) score += 5;
      if (sameDept(a, b)) {
        // Incompetence grates on the disagreeable, and so does a rival of the same rank.
        score += hostile * (Math.max(0, -off(b, "competence")) * 30 + (a.job.rank === b.job.rank ? 14 : 0));
      }
      if (a.job.rank >= 3 && b.job.rank >= 3) score += 14;
      // The unscrupulous see ability as a threat, a subordinate's most of all.
      score += crooked * better * (isBossOf(a, b) ? 70 : sameDept(a, b) ? 30 : 10);
      // Those who talk about everybody are resented for it.
      score += Math.max(0, off(b, "gossip")) * 14;
      score += off(a, "neuroticism") * 4 - charm(b) * 6;
      return score;
    }

    for (const a of people) {
      const base = [0, between(1, 2), between(1, 3), between(2, 5), between(3, 6)][a.job.rank];
      const wanted = Math.max(1, Math.round(base - off(a, "agreeableness") - off(a, "integrity")));
      people
        .filter((b) => b !== a && !allies[a.id].has(b.id))
        .map((b) => ({ b, score: grievance(a, b) }))
        .sort((x, y) => y.score - x.score)
        .slice(0, wanted)
        .forEach(({ b }) => enemies[a.id].add(b.id));
    }

    // ---- what they know of each other

    // knows[a][b]: how well a knows b, from 0 to 1, and who a heard it from, if anyone.
    const knows = people.map((a) =>
      people.map((b) => {
        if (a === b) return { depth: 1, from: null };
        const tie = TIES.find(([applies]) => applies(a, b))[1];
        const open = off(b, "openness") * 0.1 + off(b, "extraversion") * 0.05;
        const close = allies[a.id].has(b.id) ? 0.2 : 0;
        return { depth: Math.min(0.95, Math.max(0.02, tie + open + close + between(-0.06, 0.06))), from: null };
      }),
    );
    // Rumour colours a view: how much warmer or colder than the truth a sees b.
    const slant = people.map((a) =>
      people.map((b) => charm(b) * 8 + (allies[a.id].has(b.id) ? 10 : 0) - (enemies[a.id].has(b.id) ? 14 : 0)),
    );
    const misread = people.map(() => people.map(() => Object.fromEntries(Object.keys(PLAIN).map((t) => [t, normal() * 22]))));

    /** One person talks to another about a third. Returns whom it was about, or null. */
    function gossip(teller, listener) {
      if (teller === listener) return null;
      const news = people.filter(
        (p) => p !== teller && p !== listener &&
          knows[teller.id][p.id].depth * 0.8 > knows[listener.id][p.id].depth,
      );
      if (!news.length) return null;
      // Enemies make the best stories, then allies, then whoever they know most about.
      const weight = (p) =>
        knows[teller.id][p.id].depth * (enemies[teller.id].has(p.id) ? 4 : allies[teller.id].has(p.id) ? 1.5 : 1);
      let roll = random() * news.reduce((sum, p) => sum + weight(p), 0);
      const about = news.find((p) => (roll -= weight(p)) <= 0) || news[0];
      const heard = knows[listener.id][about.id];
      heard.depth += (knows[teller.id][about.id].depth * 0.8 - heard.depth) * 0.6;
      heard.from = teller.id;
      // The teller's slant comes with it, less so from the scrupulous.
      const spin = teller.traits.integrity > 60 ? 0.15 : 0.4;
      slant[listener.id][about.id] += (slant[teller.id][about.id] - slant[listener.id][about.id]) * spin;
      return about;
    }

    /** How likely one person is to tell another something they shouldn't, from 0 to 1. */
    function indiscretion(teller, listener) {
      if (enemies[teller.id].has(listener.id)) return 0.02;
      const ally = allies[teller.id].has(listener.id);
      return Math.max(0, Math.min(0.95, (teller.traits.gossip / 100) * (ally ? 1 : 0.35)));
    }

    // Years of coffee breaks before the player ever walked in.
    for (let round = 0; round < 6; round++)
      for (const p of people)
        for (const id of allies[p.id]) if (random() < indiscretion(p, people[id])) gossip(p, people[id]);

    /**
     * What `a` believes about `b`: every trait and politics, on the usual scale. The less
     * `a` knows, the nearer to a guess. Beauty and allies flatter, enemies blacken.
     */
    function opinion(a, b) {
      const { depth, from } = knows[a.id][b.id];
      const truth = { ...b.traits, politics: b.politics };
      const believed = {};
      for (const [trait, plain] of Object.entries(PLAIN)) {
        const sure = a === b ? 1 : Math.max(plain, depth);
        const guess = 50 + misread[a.id][b.id][trait];
        let value = truth[trait] * sure + guess * (1 - sure);
        if (a !== b && ["competence", "integrity"].includes(trait)) value += slant[a.id][b.id];
        believed[trait] = Math.round(Math.min(100, Math.max(1, value)));
      }
      return { depth, from: from === null ? null : people[from], believed };
    }

    /** Something `a` was told about `b` changes how they see them. */
    const sway = (a, b, points) => {
      slant[a.id][b.id] = Math.max(-40, Math.min(40, slant[a.id][b.id] + points));
    };

    const strikes = people.map(() => 0); // complaints that stuck

    /** `by` reports `about` to somebody in People. It helps to have friends there. */
    function complain(by, about, to) {
      const merit = 0.3 + off(by, "integrity") * 0.2 - off(about, "integrity") * 0.3 - charm(about) * 0.15;
      const bias = (allies[to.id].has(by.id) ? 0.4 : 0) - (allies[to.id].has(about.id) ? 0.6 : 0);
      const upheld = random() < merit + bias;
      if (upheld) strikes[about.id] += 1;
      return upheld;
    }

    const isAlly = (a, b) => allies[a.id].has(b.id);
    const isEnemy = (a, b) => enemies[a.id].has(b.id);

    /** Weight in the company's affairs. Compliance and HR punch above their rank. */
    const clout = (p) => p.job.rank + (["Legal", "People"].includes(p.job.team) ? 1.5 : 0) + (p.job.dept === "hr" && p.job.rank === 3 ? 1 : 0);

    /**
     * How much good work somebody gets done, from 1 to 100. Ability first, then being
     * organised, less whatever nerves cost them.
     */
    const output = (p) =>
      Math.round(Math.min(100, Math.max(1, 50 + off(p, "competence") * 38 + off(p, "conscientiousness") * 12 - off(p, "neuroticism") * 10)));

    /**
     * How someone's career is going, from 1 to 100. Ability counts for less than who is
     * for you, who is against you, and how you look while it is decided.
     */
    function standing(p) {
      const weigh = (list) => list.reduce((sum, q) => sum + clout(q), 0);
      const backers = weigh([...allies[p.id]].map((id) => people[id]));
      const foes = weigh(people.filter((q) => isEnemy(q, p)));
      const score = 40 + ((output(p) - 50) / 50) * 20 + charm(p) * 9 + backers * 1.6 - foes * 2.2 - strikes[p.id] * 6;
      return Math.round(Math.min(100, Math.max(1, score)));
    }

    /** `p` is somebody new. They know their own team a little, and everyone else by sight. */
    function renew(p) {
      for (const q of people) {
        allies[p.id].delete(q.id);
        allies[q.id].delete(p.id);
        enemies[p.id].delete(q.id);
        enemies[q.id].delete(p.id);
        if (p === q) continue;
        const tie = TIES.find(([applies]) => applies(p, q))[1] * 0.45;
        knows[p.id][q.id] = { depth: Math.max(0.02, tie + between(-0.04, 0.06)), from: null };
        knows[q.id][p.id] = { depth: Math.max(0.02, tie + between(-0.04, 0.06)), from: null };
        for (const [a, b] of [[p, q], [q, p]]) {
          slant[a.id][b.id] = charm(b) * 8;
          misread[a.id][b.id] = Object.fromEntries(Object.keys(PLAIN).map((t) => [t, normal() * 22]));
        }
      }
      strikes[p.id] = 0;
      const [friend] = people.filter((q) => q !== p && sameDept(p, q)).map((q) => ({ q, score: affinity(p, q) })).sort((x, y) => y.score - x.score);
      if (friend) befriend(p, friend.q);
    }

    /** `to` is now the person that `from` was, at another desk. */
    function inherit(from, to) {
      renew(to);
      for (const q of people) {
        if (q === from || q === to) continue;
        for (const ties of [allies, enemies]) {
          ties[to.id][ties[from.id].has(q.id) ? "add" : "delete"](q.id);
          ties[q.id][ties[q.id].has(from.id) ? "add" : "delete"](to.id);
        }
        for (const table of [knows, slant, misread]) {
          table[to.id][q.id] = structuredClone(table[from.id][q.id]);
          table[q.id][to.id] = structuredClone(table[q.id][from.id]);
        }
      }
      strikes[to.id] = strikes[from.id];
    }

    return {
      renew, inherit,
      /** How well `a` knows `b`, from 0 to 1. */
      familiar: (a, b) => knows[a.id][b.id].depth,
      allies: (p) => [...allies[p.id]].map((id) => people[id]),
      enemies: (p) => [...enemies[p.id]].map((id) => people[id]),
      isAlly, isEnemy, gossip, indiscretion, opinion, sway, complain, standing, output,
    };
  }

  Object.assign(globalThis, { createRelations, leaning });
}

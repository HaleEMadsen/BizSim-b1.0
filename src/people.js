// Who works here this time. Every new game hires a fresh company into the same org chart:
// sex, age and race by quota, nine traits rolled on a bell curve and then nudged, politics
// that follow from those, and a web of allies and enemies nobody will admit to.
// Busyness is rolled afresh each round. None of it is ever shown to the player. docs/people.md is the full specification.
{
  const TRAITS = [
    "beauty", "competence", "gossip", "integrity", "extraversion",
    "agreeableness", "neuroticism", "openness", "conscientiousness",
  ];

  // ---- the org chart

  // `men` is how likely the job is to go to a man, against the company average of 0.5, and
  // `young` how likely to someone young, against 1. `remote` jobs may be done from home.
  // The order within a team is the order of its desks in tools/art/rooms.py.
  const job = (title, dept, team, rank, rest = {}) =>
    ({ title, dept, team, rank, men: 0.5, young: 1, remote: false, ...rest });
  const many = (count, ...args) => Array.from({ length: count }, () => job(...args));
  const AT_HOME = 12; // which leaves 34 in the office
  const HEAD = { senior: true };
  const JOBS = [
    job("Chief Executive Officer", "executive", null, 4, { ...HEAD, men: 0.7 }),
    job("Receptionist", "lobby", "Front desk", 1, { men: 0.2, young: 1.5 }),

    job("Chief Financial Officer", "cfo", null, 3, { ...HEAD, men: 0.8 }),
    job("Controller", "cfo", "Accounting", 2),
    ...many(2, "Accountant", "cfo", "Accounting", 1, { men: 0.2 }),
    job("Billing & Payroll Specialist", "cfo", "Accounting", 1),
    job("Financial Planning Analyst", "cfo", "Accounting", 1, { analyst: true, remote: true }),
    job("Corporate Development Lead", "cfo", "Corporate Development", 2, { men: 0.8 }),
    job("Corporate Development Analyst", "cfo", "Corporate Development", 1, { men: 0.8, analyst: true, remote: true }),

    job("Chief Operating Officer", "coo", null, 3, { ...HEAD, men: 0.7 }),
    job("Engineering Lead", "coo", "Engineering", 2, { men: 0.8, young: 1.5 }),
    ...many(6, "Developer", "coo", "Engineering", 1, { men: 0.8, young: 2, remote: true }),
    job("DevOps Engineer", "coo", "Engineering", 1, { men: 0.8, young: 2, remote: true, devops: true }),
    job("Product Manager", "coo", "Product", 2, { young: 1.5 }),
    job("Associate Product Manager", "coo", "Product", 1, { young: 2 }),
    job("Product Designer", "coo", "Product", 1, { young: 2, remote: true }),
    job("Customer Success Lead", "coo", "Customer Success", 2, { men: 0.2, young: 1.5 }),
    ...many(3, "Support Representative", "coo", "Customer Success", 1, { men: 0.2, young: 2, remote: true }),

    job("VP of Sales & Marketing", "sales", null, 3, { ...HEAD, men: 0.7 }),
    job("Sales Manager", "sales", "Sales", 2, { men: 0.8, young: 1.5 }),
    ...many(3, "Account Executive", "sales", "Sales", 1, { men: 0.8, young: 2, remote: true }),
    ...many(2, "Sales Development Representative", "sales", "Sales", 1, { men: 0.8, young: 3, rookie: true }),
    job("Marketing Lead", "sales", "Marketing", 2, { men: 0.2, young: 1.5 }),
    job("Content Writer", "sales", "Marketing", 1, { men: 0.2, young: 2, remote: true }),
    job("Growth Specialist", "sales", "Marketing", 1, { men: 0.2, young: 2 }),
    job("Marketing Designer", "sales", "Marketing", 1, { men: 0.2, young: 2, remote: true }),

    job("VP of People & Legal", "hr", null, 3, { ...HEAD, men: 0.25 }),
    job("Legal Counsel", "hr", "Legal", 2, { men: 0.3, young: 0.4 }),
    job("Paralegal", "hr", "Legal", 1, { men: 0.25, young: 0.4 }),
    job("Compliance Analyst", "hr", "Legal", 1, { men: 0.25, young: 0.4 }),
    job("HR Lead", "hr", "People", 2, { men: 0.2, young: 0.4 }),
    job("Recruiter", "hr", "People", 1, { men: 0.2, young: 0.4 }),
    job("Office Manager", "hr", "Office", 2, { men: 0.25, young: 0.4 }),
    job("IT Support", "hr", "Office", 1, { men: 0.6, young: 0.4 }),
    job("Office Coordinator", "hr", "Office", 1, { men: 0.25, young: 0.4 }),
  ];

  // ---- what moves a trait. Every nudge there is, in one place.

  const NUDGES = [
    [(p) => p.sex === "woman", { extraversion: 2, beauty: 4, gossip: 5, agreeableness: 4, neuroticism: 4, conscientiousness: 2 }],
    [(p) => p.sex === "man", { extraversion: -2, agreeableness: -3, neuroticism: -3 }],
    [(p) => p.age === "young", { beauty: 7, competence: -3, agreeableness: 3 }],
    [(p) => p.age === "old", { beauty: -5, competence: 8, neuroticism: -7 }],
    [(p) => p.job.senior, { beauty: 10, competence: 7, agreeableness: -3, conscientiousness: 3 }],
    [(p) => p.job.dept === "cfo", { conscientiousness: 10, integrity: 5 }],
    [(p) => p.job.analyst, { openness: 5, extraversion: -5 }],
    [(p) => p.job.team === "Sales", { extraversion: 15, neuroticism: -5, agreeableness: -5 }],
    [(p) => p.job.rookie, { competence: -5 }],
    [(p) => p.job.team === "Marketing", { openness: 15 }],
    [(p) => p.job.team === "Engineering", { openness: 10, extraversion: -10 }],
    [(p) => p.job.devops, { conscientiousness: 10 }],
    [(p) => p.job.team === "Product", { openness: 10, extraversion: 5 }],
    [(p) => p.job.team === "Customer Success", { agreeableness: 10, neuroticism: -5 }],
    [(p) => p.job.dept === "hr", { neuroticism: 5 }],
    [(p) => p.job.team === "People", { agreeableness: 10, extraversion: 5 }],
    [(p) => p.job.team === "Legal", { conscientiousness: 10, openness: -5, agreeableness: -5 }],
    [(p) => p.job.team === "Office", { conscientiousness: 5 }],
  ];

  // Politics runs from 1, progressive, to 100, conservative. It is rolled last, so it leans
  // on the traits and never the other way round.
  const LEANINGS = [
    [(p) => p.age === "old", 10],
    [(p) => p.age === "young", -4],
    [(p) => p.age === "young" && p.sex === "woman", -7],
    [(p) => p.sex === "man", 4],
    [(p) => p.race !== "white", -16],
    [(p) => ["cfo", "coo"].includes(p.job.dept), 8],
    [(p) => p.job.dept === "hr", -13],
    [(p) => p.job.senior, 8],
  ];
  const LEANS_ON = { openness: -0.35, neuroticism: -0.15, gossip: -0.15, agreeableness: -0.08, conscientiousness: 0.12 };

  // About one in seven is overweight, more often the older. It costs them some of their looks.
  const HEAVY = 0.15;
  const HEAVIER = { young: 0.5, "middle-aged": 1, old: 1.7 };
  const HEAVY_LOOKS = -10;
  /** Chance from a name, from 0 to 1, so that it takes nothing from the dice older games were rolled with. */
  function fate(name) {
    let hash = 2166136261;
    for (const c of `build-${name}`) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    return (((hash ^ (hash >>> 13)) >>> 0) + 1) / 4294967297;
  }

  const SPREAD = 18; // standard deviation of a trait before the nudges
  const TOGETHER = 0.4; // how far conscientiousness and competence go hand in hand

  const NAMES = {
    woman: {
      young: ["Emma", "Chloe", "Zoe", "Hannah", "Paige", "Lily", "Jada", "Tessa", "Ruby"],
      "middle-aged": ["Jennifer", "Melissa", "Nicole", "Erin", "Monica", "Heather", "Vanessa", "Rachel", "Allison", "Tamara", "Kristen", "Diana", "Leah", "Renee", "Bridget"],
      old: ["Carol", "Linda", "Barbara", "Deborah", "Gloria", "Judith", "Marianne", "Elaine", "Patricia", "Yvonne", "Ruth"],
    },
    man: {
      young: ["Tyler", "Jordan", "Mason", "Ethan", "Dylan", "Caleb", "Isaiah", "Logan", "Owen", "Connor", "Eli", "Miles", "Austin"],
      "middle-aged": ["Brian", "Kevin", "Marcus", "Jason", "Eric", "Derek", "Scott", "Andre", "Ryan", "Todd", "Victor", "Craig", "Neil", "Sean", "Aaron", "Grant", "Damon", "Joel", "Wesley"],
      old: ["Gary", "Walter", "Dennis", "Frank", "Harold", "Leonard", "Ronald", "Stanley", "Vernon", "Russell", "Clyde", "Douglas", "Eugene"],
    },
  };
  // Many, though not all, of the company's brown colleagues go by names like these.
  const HERITAGE = {
    woman: ["Sofia", "Priya", "Camila", "Maya", "Leila", "Rosa", "Anita", "Marisol"],
    man: ["Mateo", "Raj", "Hector", "Omar", "Diego", "Sanjay", "Luis", "Tariq"],
    last: ["Delgado", "Reyes", "Shah", "Patel", "Mendoza", "Khan", "Ramirez", "Nair", "Vargas", "Haddad"],
  };
  const SURNAMES = [
    "Abbott", "Barnes", "Calloway", "Chandler", "Cole", "Dawson", "Ellison", "Fairchild", "Fletcher",
    "Garrison", "Hale", "Hargrove", "Holloway", "Hutchins", "Jennings", "Kessler", "Langley", "Lockhart", "Maddox",
    "Marsh", "Mercer", "Monroe", "Nash", "Novak", "Osborne", "Parrish", "Pemberton", "Prescott", "Quinn",
    "Ramsey", "Rhodes", "Sawyer", "Sinclair", "Sterling", "Sutton", "Tate", "Thornton",
    "Underwood", "Vance", "Vaughn", "Wallace", "Webb", "Whitaker", "Winslow", "Wolfe", "York", "Zimmerman",
  ];

  const clamp = (value, low = 1, high = 100) => Math.min(high, Math.max(low, value));

  /**
   * How much better than they deserve someone is treated for their looks, from -1 to 1.
   * For women it rises steadily. For men nobody notices below 80, and again at 90.
   */
  function charm({ sex, traits: { beauty } }) {
    if (sex === "woman") return (beauty - 50) / 50;
    return beauty >= 90 ? 1 : beauty >= 80 ? 0.5 : 0;
  }

  /** Hire a company. The result is a list of people and what they make of each other. */
  function createPeople(chance = Math.random) {
    let stream = chance;
    const random = () => stream();
    const between = (a, b) => a + random() * (b - a);
    const whole = (a, b) => Math.floor(between(Math.ceil(a), Math.floor(b) + 1));
    const pick = (list) => list[Math.floor(random() * list.length)];
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

    const people = JOBS.map((job, id) => ({ id, job, remote: false }));
    const count = people.length;

    /** Draw `n` of `list`, the heavier ones more often. */
    function draw(list, n, weight) {
      const keyed = list.map((p) => [random() ** (1 / weight(p)), p]);
      return keyed.sort((a, b) => b[0] - a[0]).slice(0, n).map(([, p]) => p);
    }

    // ---- demographics, by quota

    const men = draw(people, whole(count * 0.5, count * 0.7), ({ job }) => (job.men / (1 - job.men)) ** 0.8);
    const young = draw(people.filter((p) => !p.job.senior), whole(count * 0.2, count * 0.3), ({ job }) => job.young ** 1.5);
    const rest = people.filter((p) => !young.includes(p));
    // The People & Legal department is mostly middle-aged.
    const middle = draw(rest, whole(count * 0.5, count * 0.6), ({ job }) => (job.dept === "hr" ? 3 : 1));
    const white = draw(people, whole(count * 0.7, count * 0.9), () => 1);
    const taken = new Set();
    for (const p of people) {
      p.sex = men.includes(p) ? "man" : "woman";
      p.age = young.includes(p) ? "young" : middle.includes(p) ? "middle-aged" : "old";
      p.race = white.includes(p) ? "white" : pick(["black", "brown"]);
      christen(p);
    }

    function christen(p) {
      const unused = (list) => pick(list.filter((name) => !taken.has(name)));
      const firsts = NAMES[p.sex];
      const heritage = p.race === "brown" && random() < 0.8;
      p.first = unused(heritage ? HERITAGE[p.sex] : firsts[p.age]) || unused(Object.values(firsts).flat());
      p.last = unused(heritage ? HERITAGE.last : SURNAMES) || unused(SURNAMES) || pick(SURNAMES);
      taken.add(p.first).add(p.last);
      p.name = `${p.first} ${p.last}`;
    }

    // ---- traits, then politics

    const byBuild = [...people].sort((a, b) => fate(b.name) ** (1 / HEAVIER[b.age]) - fate(a.name) ** (1 / HEAVIER[a.age]));
    byBuild.forEach((p, n) => (p.heavy = n < Math.round(count * HEAVY)));
    people.forEach(temper);

    function temper(p) {
      const rolls = Object.fromEntries(TRAITS.map((trait) => [trait, normal()]));
      rolls.competence = TOGETHER * rolls.conscientiousness + Math.sqrt(1 - TOGETHER ** 2) * rolls.competence;
      p.traits = {};
      for (const trait of TRAITS) {
        const nudge = NUDGES.reduce((sum, [applies, by]) => sum + (applies(p) ? by[trait] || 0 : 0), 0);
        p.traits[trait] = Math.round(clamp(clamp(50 + rolls[trait] * SPREAD) + nudge));
      }
      if (p.heavy) p.traits.beauty = clamp(p.traits.beauty + HEAVY_LOOKS);
      let lean = 50 + normal() * 12;
      for (const [applies, by] of LEANINGS) if (applies(p)) lean += by;
      for (const [trait, by] of Object.entries(LEANS_ON)) lean += (p.traits[trait] - 50) * by;
      p.politics = Math.round(clamp(lean));
    }

    // ---- who works from home: a dozen, and never more than half a team

    for (const p of draw(people.filter((q) => q.job.remote), count, () => 1)) {
      const team = people.filter((q) => q.job.team === p.job.team && q.job.dept === p.job.dept);
      if (people.filter((q) => q.remote).length >= AT_HOME) break;
      if (team.filter((q) => q.remote).length < Math.floor(team.length / 2)) p.remote = true;
    }

    // ---- how much is on their plate, from 1 to 100

    const WORKLOAD = [0, 46, 55, 62, 68]; // the average, by rank
    /** Roll everybody's work for a month or a quarter. Last round's backlog carries over. */
    function newRound() {
      for (const p of people) {
        const fresh = clamp(WORKLOAD[p.job.rank] + normal() * 20);
        p.busyness = Math.round(p.busyness ? p.busyness * 0.35 + fresh * 0.65 : fresh);
      }
    }
    const relations = createRelations(people, random);
    newRound();
    const repute = createRepute(people, random, relations.indiscretion);

    /**
     * Somebody has left, and a stranger has their desk and their job. The object stays the
     * same, so whoever is simulating them needn't know. `chance` makes it repeatable.
     */
    function replace(p, chance = random) {
      const before = stream;
      stream = chance;
      p.sex = random() < p.job.men * 0.7 + 0.18 ? "man" : "woman";
      const roll = random();
      p.age = p.job.senior ? (roll < 0.6 ? "middle-aged" : "old") : roll < 0.3 * p.job.young ? "young" : roll < 0.8 ? "middle-aged" : "old";
      p.race = random() < 0.78 ? "white" : pick(["black", "brown"]);
      const was = [p.first, p.last];
      christen(p);
      for (const name of was) taken.delete(name);
      p.heavy = fate(p.name) < HEAVY * HEAVIER[p.age];
      temper(p);
      relations.renew(p);
      repute.renew(p);
      Object.assign(p, { lastTalk: null, memory: null, busyness: 40 });
      stream = before;
      return p;
    }

    /** `p` moves up to the desk of `to`, taking along who they are, whom they know and what they think. */
    function promote(p, to) {
      for (const name of [to.first, to.last]) taken.delete(name);
      const { sex, age, race, heavy, first, last, name, traits, politics, regard, hunch, lastTalk, memory } = p;
      Object.assign(to, { sex, age, race, heavy, first, last, name, traits: { ...traits }, politics, regard, hunch, lastTalk, memory });
      relations.inherit(p, to);
      repute.known(to).splice(0, Infinity, ...repute.known(p));
    }
    /** Names that somebody has, whatever became of the desk they had them at. */
    const keepNames = () => people.forEach((p) => taken.add(p.first).add(p.last));

    return { people, newRound, ...relations, ...repute, replace, promote, keepNames };
  }

  Object.assign(globalThis, { createPeople, charm, TRAITS, JOBS });
}

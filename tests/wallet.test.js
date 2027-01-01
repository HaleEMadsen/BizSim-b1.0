// Run with:  node --test
// The player's own money: the taxes have to be right, nothing may appear or vanish, and a game
// from before there was a wallet has to get one.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
for (const name of ["rng", "ledger", "library/world", "library/moneyrules", "career", "wallet"]) require(`../src/${name}.js`);
const { createWallet, takeHome, foresee, marketIn, createLedger, createDice, createRandom, seedFrom, LEVELS, PLACES, LIVING } = globalThis;

const near = (a, b, by = 1) => assert.ok(Math.abs(a - b) <= by, `${a} should be ${b}`);
function game(history = "plodder", saved = {}, career = {}) {
  let at = 1;
  const state = { level: 0, promotions: [], trail: [], ...career };
  const job = { state, pay: () => LEVELS[state.level].pay };
  const wallet = createWallet(saved, { ledger: createLedger(history), career: job, levels: LEVELS, roll: (word) => createDice(createRandom(seedFrom(7, word))), month: () => at });
  return { wallet, state, to: (m) => { for (; at < m;) wallet.open(++at); }, begin: () => wallet.open(1), at: (m) => (at = m) };
}

test("a year's federal tax, worked out by hand", () => {
  // 2019, $60,000, Texas: insurance 1,560 off the top, then 12,200 untaxed, leaving 46,240.
  const year = takeHome({ salary: 60000, place: "austin", year: 2019 });
  near(year.fed, 970 + (39475 - 9700) * 0.12 + (46240 - 39475) * 0.22);
  near(year.social, 58440 * 0.062);
  near(year.medicare, 58440 * 0.0145);
  assert.equal(year.local, 0);
  near(year.net, 60000 - 1560 - year.tax);
  // The same pay for a family of four: 24,400 untaxed, wider brackets, and two children's credits.
  const family = takeHome({ salary: 90000, place: "rapid", people: 4, year: 2019 });
  near(family.fed, 1940 + (90000 - family.health - 24400 - 19400) * 0.12 - 4000);
  // And in 2016, when everybody in the house counted.
  near(takeHome({ salary: 50000, place: "rapid", people: 2, year: 2016 }).fed, 1855 + (50000 - 273 * 12 - 12600 - 8100 - 18550) * 0.15);
  near(takeHome({ salary: 400000, place: "austin", year: 2019 }).social, 132900 * 0.062);
});

test("each year of the market comes to what it really was", () => {
  for (const [y, total] of [[2015, 0.0138], [2018, -0.0438], [2020, 0.184], [2022, -0.1811], [2023, 0.2629]]) {
    let grown = 1;
    for (let m = 1; m <= 12; m++) grown *= 1 + marketIn(`${y}-${String(m).padStart(2, "0")}`);
    near(grown - 1, total, 0.0001);
  }
});

test("money neither appears nor vanishes, wherever and however you live", () => {
  for (const history of ["winner", "plodder", "cautionary-tale"]) for (const place of Object.keys(PLACES)) for (const living of LIVING.keys()) for (const people of [1, 4]) {
    const { wallet, to, begin } = game(history, { place, living, people, saved: 10, loanExtra: 20 }, { trail: [{ average: 80 }] });
    begin();
    to(60);
    assert.equal(wallet.state.months.length, 59);
    let cash = 3500;
    for (const month of wallet.state.months) {
      if (month.lines) near(month.lines.reduce((total, [, amount]) => total + amount, cash), month.cash, 12); // each line is rounded
      cash = month.cash;
      for (const name of ["cash", "card", "loan", "index", "plan", "stock"]) assert.ok(month[name] >= 0, `${history}, ${place}, ${living}: ${name} is ${month[name]}`);
    }
    for (const month of wallet.state.months.slice(-24)) for (const slip of month.slips) near(slip.gross - slip.put - slip.health - slip.fed - slip.social - slip.medicare - slip.local, slip.net, 0.011);
    assert.ok(Number.isFinite(wallet.worth()));
    assert.ok(!/NaN|undefined/.test(JSON.stringify(wallet.state) + wallet.advice()));
  }
});

test("the year's taxes are settled in April, and rent isn't free in San Francisco", () => {
  const [home, bay] = ["madison", "francisco"].map((place) => {
    const it = game("winner", { place });
    it.begin();
    it.to(17);
    return it.wallet;
  });
  assert.ok(home.state.years[0].filed);
  assert.ok(Math.abs(home.state.years[0].refund) < 1500);
  assert.ok(home.worth() > bay.worth());
  assert.ok(bay.state.card > 0);
});

test("a promotion pays from the month after, and brings shares", () => {
  const it = game();
  it.begin();
  it.to(15);
  Object.assign(it.state, { level: 1, promotions: [{ n: 5 }] });
  it.to(17);
  const [before, after] = it.wallet.state.months.slice(-2);
  assert.equal(before.pay, 58000);
  assert.equal(after.pay, 74000);
  assert.equal(it.wallet.state.grants.length, 2);
});

test("a game that began before the wallet is caught up, once", () => {
  const it = game("winner", {}, { level: 1, promotions: [{ n: 5 }] });
  const { wallet } = it;
  it.at(20);
  wallet.open(20);
  const again = game("winner", structuredClone(wallet.state), { level: 1, promotions: [{ n: 5 }] });
  assert.deepEqual(wallet.state.months.map((x) => x.pay).slice(13, 16), [58000, 58000, 74000]);
  again.at(20);
  again.wallet.open(20);
  assert.deepEqual(again.wallet.state, wallet.state);
});

test("moving money by hand keeps the total, less the tax on what was made", () => {
  const { wallet, begin, to } = game();
  begin();
  to(12);
  const before = wallet.worth();
  wallet.move("cash", "index", 500);
  wallet.move("cash", "loan", 300);
  near(wallet.worth(), before, 0.05);
  const made = wallet.state.index - wallet.state.basis;
  wallet.move("index", "cash", 1e9);
  assert.equal(wallet.state.index, 0);
  near(wallet.worth(), before - Math.max(0, made) * 0.15, 0.1);
  assert.equal(wallet.move("index", "cash", 100), false);
  assert.equal(wallet.move("cash", "index", -5), false);
});

test("more pay, less spending and more time all mean more in the end", () => {
  const base = { salary: 90000, place: "madison", living: 2, year: 2019, key: "2019-01" };
  const end = (more) => foresee({ ...base, ...more }).rows.at(-1).worth;
  assert.ok(end({ salary: 120000 }) > end({}));
  assert.ok(end({ living: 0 }) > end({}) && end({}) > end({ living: 4 }));
  assert.ok(end({ people: 1 }) > end({ people: 4 }));
  assert.ok(end({ place: "rapid" }) > end({}));
  assert.ok(end({ years: 40 }) > end({}) && end({ creep: 100 }) < end({ creep: 0 }));
  assert.equal(foresee(base).rows.length, 31);
});

test("the wallet rides along in a real game, and comes back with a save", () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  const page = readFileSync(join(__dirname, "..", "index.html"), "utf8");
  const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => src);
  // Everything the page loads up to the game's rules. What comes after needs a screen.
  for (const src of scripts.slice(0, scripts.indexOf("src/run.js") + 1).filter((name) => !/figures|staff|manners|scenery|orgchart|furniture|sound|looks/.test(name))) require(`../${src}`);
  const { createPeople, createCompany, createRun, CFO_LADDER } = globalThis;
  for (const track of [null, "cfo"]) {
    const play = (saved) => {
      const company = createCompany();
      company.open({ mode: "apprentice", role: "ceo", outlook: "base" }, () => 0.5);
      return createRun({ seed: 5, crew: createPeople(createRandom(seedFrom(5, "crew"))), company, saved, track });
    };
    const run = play(null);
    run.begin();
    for (let m = 1; m < 5; m++) run.goOn();
    assert.equal(run.wallet.state.months.length, 4);
    assert.equal(run.wallet.state.terms.pay, (track ? CFO_LADDER.levels : LEVELS)[0].pay * 1000);
    const again = play(JSON.parse(JSON.stringify(run.save())));
    assert.equal(again.wallet.worth(), run.wallet.worth());
    const { wallet, ...old } = JSON.parse(JSON.stringify(run.save()));
    assert.equal(play(old).wallet.state.months.length, 4, "a save from before it");
  }
});

test("nobody out-earns their boss, however well they asked and whatever the shares did", () => {
  const { CFO_LADDER, OWN_PAY_CFO, OWN_PAY, SALARIES, salaryFor, JOBS, sealEnvelope, WALLET } = globalThis;
  for (const { title, dept, rank } of JOBS) {
    assert.ok(SALARIES[title], title);
    const head = JOBS.find((j) => j.rank === 3 && j.dept === dept) ?? JOBS.find((j) => j.rank === 4);
    if (rank < 3) assert.ok(salaryFor(title, 1).total < salaryFor(head.title, 0).total, title);
    if (rank === 3) assert.ok(salaryFor(title, 1).total < salaryFor("Chief Executive Officer", 0).total, title);
  }
  const cfo = salaryFor("Chief Financial Officer", 0);
  for (const [ladder, kase] of [[CFO_LADDER, OWN_PAY_CFO], [{ levels: LEVELS }, OWN_PAY]]) for (let seed = 0; seed < 200; seed++) {
    const asked = sealEnvelope(kase, createDice(createRandom(seed)), { limit: ladder.levels[2].pay }).reserve;
    assert.ok(asked < cfo.salary, `${asked} against ${cfo.salary}`);
    // In an ordinary year, as the app counts it: the bonus aimed at, and a quarter of the shares.
    assert.ok(asked * (1 + WALLET.EXTRAS[2].bonus + WALLET.EXTRAS[2].shares / 4) < cfo.total, String(asked));
  }
});

test("pay that was agreed before Finance's was put right comes down with it, once", () => {
  const { createCareer, CFO_LADDER } = globalThis;
  const ceo = { regard: 50, strict: 0, trust: 1 };
  const old = { ...createCareer(ceo, null, CFO_LADDER).state, level: 2, pay: 231, scaled: undefined };
  const career = createCareer(ceo, old, CFO_LADDER);
  assert.equal(career.pay(), Math.round((231 * 145) / 210));
  assert.equal(createCareer(ceo, structuredClone(career.state), CFO_LADDER).pay(), career.pay());
});

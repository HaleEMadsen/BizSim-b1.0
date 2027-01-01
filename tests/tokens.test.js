// The small political thing on a desk: whose it is, who has it taken down, and what follows.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../assets/ledger.js");
require("../assets/detail.js");
// Whatever the page loads that needs no screen, in the page's own order.
const page = require("node:fs").readFileSync(`${__dirname}/../index.html`, "utf8");
const from = [...page.matchAll(/src="(src\/[^"]+\.js)"/g)].map(([, path]) => path);
for (const path of from.slice(0, from.indexOf("src/store.js"))) if (!/\/(furniture|boards|orgchart|scenery|critters|sound|earshot|staff|manners|printing|desks|looks|remarks|talk)\.js/.test(path)) require(`../${path}`);
const { ODDS, DESK_TOKENS, createRun, createPeople, createCompany, createRandom, seedFrom } = globalThis;
const bad = /undefined|NaN|null|\[object|\{\w+\}/;

function start({ seed = 1, saved = null, track = null } = {}) {
  const company = createCompany();
  company.open({ mode: "apprentice", role: track ?? "ceo", outlook: "base" });
  return createRun({ seed, crew: createPeople(createRandom(seedFrom(seed, "crew"))), company, saved, track });
}

test("only those with strong politics have one, progressives three times as often, it's tiny, and a boss with a reason may have it down", () => {
  for (const { dots } of DESK_TOKENS) for (const [, x, y, w, h] of dots) assert.ok(x + w <= 5 && y + h <= 4);
  let [left, right, rows, careers, talked] = [0, 0, 0, 0, 0];
  const ends = new Set();
  const kinds = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const run = start({ seed: seed * 11, track: seed % 4 ? null : "cfo" });
    run.begin();
    careers++;
    for (const p of run.crew.people) {
      const it = run.tokens.on(p);
      if (!it) continue;
      assert.ok(!p.remote && p.job.rank < 4);
      if (DESK_TOKENS.find((t) => t.id === it.id).side === "left") left++, assert.ok(p.politics <= ODDS.token.progressive);
      else right++, assert.ok(p.politics >= ODDS.token.conservative);
    }
    do {
      const row = run.tokens.pending();
      if (row) {
        rows++;
        kinds.add(row.kind);
        const q = run.person(row.q);
        const side = DESK_TOKENS.find((t) => t.id === row.what).side;
        assert.ok(row.kind === "politics" ? (side === "left" ? q.politics >= ODDS.token.staunch : q.politics <= 100 - ODDS.token.staunch) && run.tokens.on(q) : q.traits.conscientiousness >= ODDS.token.stickler);
        assert.equal(run.tokens.on(run.person(row.p)), null, "it's in a drawer");
        const view = run.tokens.scene(row);
        const out = run.tokens.answer(row, view.ways[seed % view.ways.length].id);
        assert.ok(!bad.test(JSON.stringify([view, out])), JSON.stringify([view, out]));
      }
      for (const r of run.tokens.state.rows) {
        if (r.end) ends.add(r.end);
        if (r.spread && r.due === run.state.month) assert.ok(r.spread.length >= 3 && r.spread.every(({ id }) => run.tokens.on(run.person(id))));
      }
      for (const work of run.open()) work.status = "skipped";
    } while (run.goOn());
    talked += run.tokens.state.list.filter((x) => x.talked).length;
    for (const t of run.state.buzz.topics) assert.ok(!bad.test(t.text), t.text);
    assert.ok(run.tokens.state.rows.length <= ODDS.token.most);
    assert.ok(run.tokens.state.rows.every((r) => !r.spread), "and in the end they're gone again");
    const again = start({ seed: seed * 11, track: seed % 4 ? null : "cfo", saved: JSON.parse(JSON.stringify(run.save())) });
    assert.deepEqual(again.tokens.state, JSON.parse(JSON.stringify(run.tokens.state)));
  }
  console.log(`${(left / careers).toFixed(2)} progressive desks with one, ${(right / careers).toFixed(2)} conservative, ${(talked / careers).toFixed(1)} talked about, ${(rows / careers).toFixed(2)} rows in a career`, [...ends], [...kinds]);
  assert.ok(left / careers > 1.5 && left / careers < 5);
  assert.ok(left / right > 2.2 && left / right < 4, `${left / right} times as often`);
  assert.ok(talked > 0);
  assert.ok(rows / careers > 0.25 && rows / careers < 1.5);
  assert.deepEqual([...ends].sort(), ["quiet", "settled", "spread"]);
  assert.equal(kinds.size, 2);
});

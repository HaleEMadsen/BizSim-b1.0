// Saves: several careers, moments to go back to, the backup file, and games kept by older versions.
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/store.js");

const game = (month, extra = {}) => ({ choices: { role: "ceo" }, run: { seed: 7, month, minds: [], pad: "é".repeat(100000) }, warnings: 0, ...extra });
const describe = ({ run }) => ({ when: `month ${run.month}` });

/** A browser with so many characters of room. */
function browser(room = Infinity) {
  const kept = new Map();
  globalThis.localStorage = {
    get length() { return kept.size; },
    key: (n) => [...kept.keys()][n],
    getItem: (key) => kept.get(key) ?? null,
    removeItem: (key) => kept.delete(key),
    setItem(key, value) {
      const used = [...kept].reduce((sum, [k, v]) => sum + (k === key ? 0 : v.length), 0);
      if (used + value.length > room) throw new Error("full");
      kept.set(key, value);
    },
  };
  return kept;
}

/** A database like claude.ai's. `docs` outlives a visit. */
function online(docs = new Map(), { late = 0 } = {}) {
  const snap = (path) => ({ id: path.split("/").at(-1), exists: docs.has(path), data: () => docs.get(path), metadata: { fromCache: false } });
  const state = { docs, broken: false };
  const check = async () => { if (state.broken) throw new Error("down"); };
  const doc = (path) => {
    assert.equal(path.split("/").length % 2, 0, path);
    return {
      get: async () => (await check(), snap(path)), delete: async () => (await check(), void docs.delete(path)),
      async set(body) {
        await check();
        assert.ok(JSON.stringify(body).length < 200000 && !Object.values(body).includes(undefined));
        docs.set(path, structuredClone(body));
      },
    };
  };
  const collection = (path) => {
    assert.equal(path.split("/").length % 2, 1, path);
    return { doc: (id) => doc(`${path}/${id}`), get: async () => (await check(), { docs: [...docs.keys()].filter((each) => each.startsWith(`${path}/`) && !each.slice(path.length + 1).includes("/")).map(snap), metadata: { fromCache: false } }) };
  };
  globalThis.claude = { use: async (name) => (late && (await new Promise((done) => setTimeout(done, late))), name === "db" ? { collection } : { id: async () => "me" }) };
  return state;
}
const offline = () => delete globalThis.claude;
async function visit(options = {}) {
  const store = createStore({ describe, wait: 500, ...options });
  store.record = await store.load();
  return store;
}

test("a game from before there were several goes on, untouched", async () => {
  browser();
  const { docs } = online();
  const text = JSON.stringify(game(9));
  docs.set("data/users/me/game", { slot: 1, parts: 2, stamp: 5 });
  docs.set("data/users/me/game-1-0", { stamp: 5, text: text.slice(0, 90000) });
  docs.set("data/users/me/game-1-1", { stamp: 5, text: text.slice(90000) });
  docs.set("data/users/me/career", { slot: 0, parts: 1, stamp: 5 });
  docs.set("data/users/me/career-0-0", { stamp: 5, text: '{"seen":["a"],"runs":[]}' });
  let store = await visit();
  assert.deepEqual(store.record.seen, ["a"]);
  assert.equal(store.latest().id, "game");
  assert.equal(store.latest().about.when, "month 9");
  // A new career leaves it alone.
  store.start();
  await store.keep("game", game(1));
  store = await visit();
  assert.equal(store.all().length, 2);
  assert.deepEqual(await store.read("game"), game(9));
  // And it can be gone on with.
  store.resume("game");
  await store.keep("game", game(10));
  browser(); // another computer
  store = await visit();
  assert.equal(store.latest().id, "game");
  assert.equal((await store.read("game")).run.month, 10);
});

test("the same from the browser alone, as in a downloaded copy", async () => {
  offline();
  const kept = browser();
  kept.set("bizsim-game", JSON.stringify({ stamp: 5, data: game(9) }));
  const store = await visit();
  assert.equal(store.latest().id, "game");
  assert.equal(store.everywhere(), false);
  assert.deepEqual(await store.read("game"), game(9));
});

for (const [where, connect] of [["on claude.ai", online], ["in the browser", offline]]) test(`going back to a moment, and changing your mind, ${where}`, async () => {
  browser();
  connect();
  let store = await visit();
  store.start();
  await store.keep("game", game(3));
  const point = await store.mark(game(3), "Before the vote");
  await store.keep("game", game(8));
  await store.open(point);
  store = await visit();
  assert.equal((await store.read(store.latest().id)).run.month, 3);
  store.resume(store.latest().id);
  await store.keep("game", game(4));
  assert.equal((await store.read(point)).run.month, 3, "playing on doesn't change the save");
  const before = store.all().find(({ name }) => name === "Before you went back");
  await store.open(before.id);
  assert.equal((await store.read(store.latest().id)).run.month, 8);
  assert.equal((await store.read(before.id)).run.month, 8, "a copy isn't written over by going back to it");
  const copies = store.all().filter(({ name }) => name === "Before you went back");
  assert.deepEqual(await Promise.all(copies.map(async ({ id }) => (await store.read(id)).run.month)).then((months) => months.sort()), [4, 8], "and nothing is lost");
  // The verdict clears the career, but not what was saved of it.
  await store.keep("game", null);
  store = await visit();
  assert.equal(store.latest(), null);
  assert.equal(store.all().length, 3);
  await store.open(point);
  assert.equal((await store.read(store.latest().id)).run.month, 3);
});

test("names and deletions last", async () => {
  browser();
  const { docs } = online();
  let store = await visit();
  store.start();
  await store.keep("game", game(3));
  const { id } = store.latest();
  const point = await store.mark(game(3), null);
  await store.rename(id, "The good one");
  await store.keep("game", game(4));
  assert.equal(await store.remove(point), true);
  store = await visit();
  assert.deepEqual(store.all().map(({ name, about }) => [name, about.when]), [["The good one", "month 4"]]);
  assert.ok(![...docs.keys()].some((path) => path.includes(`save-${point}`)), "nothing is left lying about");
});

test("what was saved while claude.ai was out of reach gets there later", async () => {
  browser();
  const state = online();
  let store = await visit();
  store.start();
  await store.keep("game", game(3));
  state.broken = true;
  assert.equal(await store.keep("game", game(5)), true, "the browser has it");
  const point = await store.mark(game(5), "Offline");
  state.broken = false;
  store = await visit();
  await store.settled();
  browser();
  store = await visit();
  assert.equal((await store.read(store.latest().id)).run.month, 5);
  assert.equal((await store.read(point)).run.month, 5);
});

test("a slow connection never costs anybody a career", async () => {
  browser();
  const { docs } = online();
  let store = await visit();
  store.start();
  await store.keep("game", game(3));
  const { id } = store.latest();
  const old = new Map([...localStorage.getItem ? [[`bizsim-save-${id}`, localStorage.getItem(`bizsim-save-${id}`)]] : []]);
  await store.keep("game", game(20)); // on another computer, as far as this browser knows
  for (const [key, value] of old) localStorage.setItem(key, value);
  online(docs, { late: 60 });
  let told = 0;
  store = await visit({ wait: 10, onChange: () => told++ });
  store.resume(store.latest().id);
  await store.keep("game", game(4));
  await new Promise((done) => setTimeout(done, 150));
  await store.settled();
  assert.equal(told, 1);
  assert.equal((await store.read(id)).run.month, 20);
  assert.deepEqual(store.all().map(({ about }) => about.when).sort(), ["month 20", "month 4"]);
  await store.keep("game", game(5));
  assert.equal((await store.read(id)).run.month, 20);
});

test("a full browser says so, and keeps what it had", async () => {
  offline();
  browser(250000);
  const store = await visit();
  store.start();
  assert.equal(await store.keep("game", game(3)), true);
  await store.mark(game(3), "One");
  await assert.rejects(store.mark(game(3), "Two"), /couldn't be saved/);
  assert.equal(store.all().length, 2);
  assert.equal(await store.keep("game", game(3, { more: "x".repeat(90000) })), false);
  assert.deepEqual(await store.read(store.latest().id), game(3));
});

test("a backup brings everything back, and replaces nothing", async () => {
  browser();
  online();
  let store = await visit();
  store.start();
  await store.keep("game", game(3));
  const point = await store.mark(game(2), "Early");
  const file = await store.backup({ seen: ["a"], runs: [] });
  assert.deepEqual((({ added, already }) => [added, already])(await store.restore(file)), [0, 2]);
  await store.keep("game", game(9));
  const { id } = store.latest();
  assert.deepEqual((({ added, already }) => [added, already])(await store.restore(file)), [1, 1]);
  assert.equal((await store.read(id)).run.month, 9);
  assert.equal(store.latest().id, id, "the newer one is still the one to go on with");
  // On a clean computer, all of it.
  browser();
  online();
  store = await visit();
  const { added, record } = await store.restore(file);
  assert.equal(added, 2);
  assert.deepEqual(record.seen, ["a"]);
  await store.open(point);
  assert.equal((await store.read(id)).run.month, 2);
  for (const bad of ["", "null", "{}", '{"app":"BizSim","format":1,"saves":[]}', '{"app":"BizSim","format":1,"saves":[{"id":"x","kind":"career","stamp":1,"data":{}}]}']) await assert.rejects(store.restore(bad), /backup/);
  await assert.rejects(store.restore('{"app":"BizSim","format":2,"saves":[]}'), /newer/);
});

test("there's a limit to how many moments are kept, but never to going back", async () => {
  offline();
  browser();
  const small = { choices: {}, run: { seed: 1, month: 1, minds: [] } };
  const store = await visit();
  store.start();
  await store.keep("game", small);
  let id;
  for (let n = 0; n < 40; n++) id = await store.mark(small, `${n}`);
  await assert.rejects(store.mark(small, "one more"), /room for 40/);
  await store.open(id);
});

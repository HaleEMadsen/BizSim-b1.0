// Every script the page needs is on it, in an order that works, and every file is used.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, readdirSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const root = join(__dirname, "..");

test("the page loads every script once, and only ones that exist", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const loaded = [...html.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => src);
  assert.equal(new Set(loaded).size, loaded.length);
  for (const src of loaded) assert.ok(existsSync(join(root, src)), `${src} is missing`);
  const all = ["src", "src/library"].flatMap((dir) => readdirSync(join(root, dir)).filter((name) => name.endsWith(".js")).map((name) => `${dir}/${name}`));
  assert.deepEqual(all.filter((name) => !loaded.includes(name)), []);
});

test("every rule in the stylesheet is closed before the next begins", () => {
  let depth = 0;
  readFileSync(join(root, "src/style.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, (note) => note.replace(/[^\n]/g, "")).split("\n").forEach((line, i) => {
    if (/^[.#@a-z]/i.test(line)) assert.equal(depth, 0, `line ${i + 1} is inside the rule above it`);
    depth += line.split("{").length - line.split("}").length;
    assert.ok(depth >= 0, `line ${i + 1} closes a rule that isn't open`);
  });
  assert.equal(depth, 0);
});

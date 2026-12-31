// Run with:  node --test
// The spreadsheet engine: does it work things out the way Google Sheets would?
const test = require("node:test");
const assert = require("node:assert/strict");
require("../src/formula.js");
const { createCalc, formulaParts: { shift } } = globalThis;

const sheets = [
  { name: "Sheet1", rows: [[10, 20, 30], [1, 2, 3], ["Rent", "x", null]] },
  { name: "Account detail", rows: [["Quarter", "Account", "Actual"], ["Y1 Q1", "Hosting", 100], ["Y1 Q1", "Travel", 40], ["Y1 Q2", "Hosting", 130], ["Y1 Q1", "Hosting", { v: 5, s: "usd" }]] },
];
const at = (formula, edits = {}) => createCalc(sheets, { ...edits, "Sheet1!H1": formula }).value("Sheet1", 0, 7);
const near = (a, b, room = 1e-6) => assert.ok(Math.abs(a - b) < room, `${JSON.stringify(a)} is not ${b}`);

test("sums, order of working, and comparisons", () => {
  for (const [formula, value] of [["=1+2*3", 7], ["=(1+2)*3", 9], ["=2^3^1", 8], ["=-2+5", 3], ["=10%*50", 5], ["=A1+B1", 30], ["=SUM(A1:C2)", 66], ["=SUM(A1:B1,5)", 35], ["=A1/A2", 10], ["=A3&\" due\"", "Rent due"], ["=A1>=10", true], ["=\"a\"=\"A\"", true], ["=average(A1:C1)", 20], ["=ROUND(2.345,2)", 2.35], ["=ROUND(-2.5,0)", -3], ["=IF(A1>5,\"yes\",\"no\")", "yes"], ["=MEDIAN(A1:C1)", 20], ["=COUNTA(A3:C3)", 2], ["=1=2", false], ["=SUM(A:A)", 11]]) assert.equal(at(formula), value, formula);
});

test("adding up a list by what's beside it", () => {
  assert.equal(at("=SUMIFS('Account detail'!C:C,'Account detail'!A:A,\"Y1 Q1\",'Account detail'!B:B,\"Hosting\")"), 105);
  assert.equal(at("=SUMIF('Account detail'!B2:B5,\"host*\",'Account detail'!C2:C5)"), 235);
  assert.equal(at("=COUNTIF('Account detail'!C2:C5,\">=100\")"), 2);
  assert.equal(at("=VLOOKUP(\"Travel\",'Account detail'!B2:C5,2,FALSE)"), 40);
  assert.equal(at("=INDEX('Account detail'!C2:C5,MATCH(\"Travel\",'Account detail'!B2:B5,0))"), 40);
  assert.equal(at("=SUMPRODUCT(A1:C1,A2:C2)"), 140);
});

test("money over time", () => {
  near(at("=NPV(10%,110,121)"), 200);
  near(at("=IRR(D1:F1)", { "Sheet1!D1": "-100", "Sheet1!E1": "60", "Sheet1!F1": "60" }), 0.130662, 1e-5);
  near(at("=PMT(0.01,12,-1000)"), 88.848789, 1e-5);
  near(at("=PV(0.05,10,-100)"), 772.173493, 1e-5);
  near(at("=FV(0.05,10,-100)"), 1257.789254, 1e-5);
  assert.equal(at("=CHOOSE(2,A1,B1,C1)"), 20);
});

test("mistakes are said, and spread, and circles are noticed", () => {
  assert.equal(at("=A1/0").error, "#DIV/0!");
  assert.equal(at("=1+(A1/0)").error, "#DIV/0!");
  assert.equal(at("=A3*2").error, "#VALUE!");
  assert.equal(at("=NOSUCH(1)").error, "#NAME?");
  assert.equal(at("=1+").error, "#ERROR!");
  assert.equal(at("=H1+1").error, "#REF!");
  assert.equal(at("=Nowhere!A1").error, "#REF!");
  assert.equal(at("=IFERROR(A1/0,7)"), 7);
  assert.equal(createCalc(sheets, { "Sheet1!H1": "=NOSUCH(1)" }, { "Sheet1!H1": 42 }).value("Sheet1", 0, 7), 42);
});

test("what's typed is read as money, percentages or words", () => {
  const calc = createCalc(sheets, { "Sheet1!D1": "$1,250", "Sheet1!D2": "(40)", "Sheet1!D3": "12.5%", "Sheet1!E1": "Late", "Sheet1!E2": "" });
  assert.deepEqual([0, 1, 2].map((r) => calc.value("Sheet1", r, 3)), [1250, -40, 0.125]);
  assert.equal(calc.value("Sheet1", 0, 4), "Late");
  assert.equal(calc.value("Sheet1", 1, 4), null);
  assert.deepEqual(createCalc(sheets, { "Sheet1!D1": "=A1*2" }).grid("Sheet1")[0][3], { v: 20, t: "20", f: "=A1*2" });
});

test("copying a formula moves what isn't pinned", () => {
  assert.equal(shift("=A1+$B$2*C$3", 1, 1), "=B2+$B$2*D$3");
  assert.equal(shift("=SUM('Account detail'!C2:C5)", 2, 0), "=SUM('Account detail'!C4:C7)");
  assert.equal(shift("=A1", -1, 0), "=#REF!");
  assert.equal(shift("plain", 1, 1), "plain");
});

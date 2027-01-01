// What's going on in the office this month: bunting after a good quarter, pizza at the end of a
// hard one, an egg hunt, the World Cup. About every other month has something, never two things
// at once, and it isn't the same every year. It's all worked out from the seed and the company's
// results, so a saved game shows the same. The occasions are in library/occasions.js, and
// festoons.js draws them.
{
  const LATE = 330; // seconds into the last month of a quarter before the evening sets in

  function createOccasions(state, { ledger, roll, month, seed, shut = () => false }) {
    const own = createDice(createRandom(seedFrom(seed, "founded"))).int(1, 12);
    const drawn = new Map();

    /** What's on in month `m`, or null. */
    function of(m) {
      if (m < 2 || shut(m)) return null; // nobody hangs up bunting on a ruin
      if (drawn.has(m)) return drawn.get(m);
      const key = ledger.keyOf(m);
      const n = ledger.quarterOf(m);
      const place = Number(key.slice(5, 7));
      const { cutting } = ledger.facts(m);
      const past = n > 1 ? ledger.quarter(n - 1) : null;
      const best = past && n > 2 && Array.from({ length: n - 2 }, (_, k) => ledger.quarter(k + 1).revenue).every((x) => x < past.revenue);
      const about = { key, place, first: ledger.placeOf(m) === 1, last: ledger.placeOf(m) === 3, good: Boolean(best && past.qoq > 0.02 && !cutting), own: place === own && m > 6 };
      const d = roll(`occasion-${m}`);
      // When people are being let go, nobody hangs up bunting.
      const found = OCCASIONS.find((o) => o.when(about) && d.chance(o.chance * (cutting && !["crunch", "worldcup"].includes(o.id) ? 0.15 : o.id === "record" && m > 12 ? 0.5 : 1))) ?? null;
      drawn.set(m, found);
      return found;
    }
    const now = () => of(Math.max(1, month()));

    /** A month has begun: the evening is a long way off. */
    function openMonth() {
      state.t = 0;
      state.told = false;
    }
    /** Time passing. Returns "late" once, when the light goes and the pizza comes. */
    function tick(dt) {
      state.t = (state.t ?? 0) + dt;
      if (state.told || now()?.id !== "crunch" || state.t < LATE) return null;
      state.told = true;
      return "late";
    }
    /** How far the evening has got, 0 to 1. */
    const dusk = () => (now()?.id === "crunch" ? Math.max(0, Math.min(1, ((state.t ?? 0) - LATE) / 40)) : 0);

    return { of, now, month: openMonth, tick, dusk, own };
  }

  globalThis.createOccasions = createOccasions;
}

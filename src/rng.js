// Chance that can be repeated. A run is drawn from one seed, so a saved game only has to
// remember the seed and what changed, not every roll.
{
  /** Numbers from 0 to 1, always the same ones for the same seed. */
  function createRandom(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** The usual ways of using them. */
  function createDice(random) {
    const pick = (list) => list[Math.floor(random() * list.length)];
    return {
      random, pick,
      chance: (p) => random() < p,
      /** A whole number from `low` to `high`, in steps. */
      int: (low, high, step = 1) => low + step * Math.floor(random() * (Math.floor((high - low) / step) + 1)),
      between: (low, high) => low + random() * (high - low),
      shuffle(list) {
        const all = list.slice();
        for (let n = all.length - 1; n > 0; n--) {
          const other = Math.floor(random() * (n + 1));
          [all[n], all[other]] = [all[other], all[n]];
        }
        return all;
      },
      /** One of `list`, the heavier ones more often; null if nothing weighs anything. */
      weighted(list, weight) {
        const weights = list.map(weight);
        const total = weights.reduce((a, b) => a + b, 0);
        if (!(total > 0)) return null;
        let roll = random() * total;
        return list.find((_, n) => weights[n] > 0 && (roll -= weights[n]) <= 0) ?? list[weights.findLastIndex((w) => w > 0)];
      },
    };
  }

  /** A number for a word, to give each part of a run its own stream of chance. */
  const seedFrom = (seed, word) => [...String(word)].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, (seed ^ 2166136261) >>> 0);

  Object.assign(globalThis, { createRandom, createDice, seedFrom });
}

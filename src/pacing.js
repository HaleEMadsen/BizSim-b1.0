// One limit on drama for the whole game. Crises, negotiations, hard conversations and power
// plays all ask here, so that they never pile up: about one in a quarter, sometimes two,
// some quarters none, and nobody can tell which it will be. Ordinary work, surprises and gossip
// don't count.
//
// A feature says once what it has to offer. At the start of each quarter deal() draws what will
// happen and in which month. The feature then asks has() whether it is its turn.
{
  /** `state` is plain data in the saved game. `roll(word)` gives repeatable dice. */
  function createPacing(state, roll) {
    state.events ??= []; // { n, m, kind }
    state.dealt ??= []; // how many each quarter was allowed: [n, count]
    const offers = new Map();

    /**
     * `share` is about how many of these a full run of 20 quarters should have, and `most` the
     * limit. `from` and `to` are the quarters it can fall in. `ready(n)` may refuse for now.
     */
    function offer(kind, { share, most = Math.ceil(share * 1.4), from = 2, to = 20, ready = () => true }) {
      offers.set(kind, { share, most, from, to, ready });
    }
    const count = (kind) => state.events.filter((e) => e.kind === kind).length;
    const inQuarter = (n) => state.events.filter((e) => e.n === n);

    /** How many a quarter may have. The first is for settling in, and calm and storm don't last. */
    function allowance(n, d) {
      if (n < 2) return 0;
      const before = state.dealt.at(-1)?.[1] ?? 1;
      const x = d.random();
      if (before === 0) return x < 0.7 ? 1 : 2;
      if (before >= 2) return x < 0.4 ? 0 : 1;
      return x < 0.22 ? 0 : x < 0.76 ? 1 : 2;
    }

    /** Draw the quarter's events. Returns [{ n, m, kind }], `least` of them or more. Asking again changes nothing. */
    function deal(n, least = 0) {
      if (state.dealt.some(([q]) => q === n)) return inQuarter(n);
      const d = roll(`pace-${n}`);
      const allowed = Math.max(least, allowance(n, d));
      state.dealt.push([n, allowed]);
      const months = d.shuffle([1, 2, 3]);
      // Something the player brought on themselves may already be booked.
      for (let k = inQuarter(n).length; k < allowed; k++) {
        const taken = inQuarter(n);
        const open = [...offers].filter(([kind, o]) => n >= o.from && n <= o.to && count(kind) < o.most && !taken.some((e) => e.kind === kind) && o.ready(n));
        const kind = d.weighted(open, ([name, o]) => {
          const due = (o.share * (n - o.from + 1)) / (o.to - o.from + 1) - count(name); // how far behind it is
          const again = state.events.some((e) => e.kind === name && e.n === n - 1) ? 0.4 : 1;
          return due < -1 ? 0 : o.share * again * Math.max(0.15, 1 + due * 0.6);
        })?.[0];
        if (!kind) break;
        const m = (n - 1) * 3 + months.find((place) => !taken.some((e) => e.m === (n - 1) * 3 + place));
        state.events.push({ n, m, kind });
      }
      return inQuarter(n);
    }

    /** Is it this kind's turn this month? */
    const has = (kind, m) => state.events.some((e) => e.kind === kind && e.m === m);

    /** Something big that couldn't wait to be dealt, such as the player's own doing. It counts. */
    function book(kind, m) {
      if (!has(kind, m)) state.events.push({ n: Math.ceil(m / 3), m, kind });
    }

    /** It turned out not to happen, for want of anybody to be in it. */
    function drop(kind, m) {
      state.events = state.events.filter((e) => e.kind !== kind || e.m !== m);
    }

    return { offer, deal, has, book, drop, busy: (m) => state.events.some((e) => e.m === m), inQuarter, count };
  }

  globalThis.createPacing = createPacing;
}

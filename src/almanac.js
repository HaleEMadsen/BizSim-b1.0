// What time does to the office: the season outside, whose birthday it is, the desks that empty
// when people go, the comforts a good year buys, and what gathers on the player's own desk. It's
// all worked out from the record, so it holds for games begun before it existed, and nothing
// here changes how the game goes. decor.js draws it.
{
  const SEASONS = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
  const FINE = 80; // the mark that gets a piece of work framed

  function createAlmanac({ state, seed, ledger, people, career, open }) {
    const dice = (word) => createDice(createRandom(seedFrom(seed, word)));
    const month = () => Math.max(1, state.month);
    const place = () => Number(ledger.keyOf(month()).slice(5, 7)); // 1 to 12

    /** The season and this month's weather, always the same for the same month. */
    function outside() {
      const m = place();
      const d = dice(`weather-${month()}`);
      const season = SEASONS[m - 1];
      const weather = season === "winter" ? d.pick(["snow", "snow", "grey", "clear"]) : season === "summer" ? d.pick(["clear", "clear", "clear", "rain"]) : d.pick(["clear", "clear", "rain", "grey"]);
      return { season, weather, month: m };
    }

    const bornIn = (p) => dice(`born-${p.name}`).int(1, 12);
    let party = { key: "", who: null };
    /** Whoever has cake this month, or null: most months, nobody remembers. */
    function birthday() {
      const key = `${state.month}/${people.length}`;
      if (party.key === key) return party.who;
      const d = dice(`cake-${state.month}`);
      const due = people.filter((p) => !p.remote && p.job.dept !== "lobby" && bornIn(p) === place());
      party = { key, who: due.length && d.chance(0.6) ? d.pick(due) : null };
      return party.who;
    }
    const holiday = () => place() === 12;

    /** Desks standing empty: how many jobs went lately, and whose desk has a newcomer's box on it. */
    function empty() {
      const n = ledger.quarterOf(month());
      const heads = (k) => (k < 1 ? 46 : ledger.quarter(k).headcount);
      const gone = Math.max(0, heads(n - 2) - heads(n - 1), heads(n - 3) - heads(n - 2));
      return { cut: n > 1 && gone > 1 ? gone : 0, fresh: state.left.filter((x) => x.n === state.month).map((x) => x.id) };
    }

    /** What the company has treated itself to: one more thing for each good year, and fewer after a bad one. */
    function comforts() {
      let level = 0;
      for (let y = 1; y * 4 < ledger.quarterOf(month()); y++) {
        const sum = (year, what) => [1, 2, 3, 4].reduce((total, k) => total + ledger.quarter((year - 1) * 4 + k)[what], 0);
        const grew = y > 1 ? sum(y, "revenue") / sum(y - 1, "revenue") - 1 : ledger.quarter(4).revenue / ledger.quarter(1).revenue - 1;
        const made = sum(y, "net");
        if (made > 0 ? grew > 0.03 : grew > 0.25) level++;
        else if (made < 0 && grew < 0.03) level--;
      }
      return Math.max(-1, Math.min(3, level));
    }

    /** What's on the player's own desk, and on the wall behind it. */
    function desk() {
      const first = career.state.results.find((r) => !r.skipped && r.score >= FINE);
      const waiting = open();
      const late = waiting.filter((w) => w.due < state.month).length;
      return {
        level: career.state.level, first: first ? { title: first.title, n: first.n } : null,
        pile: Math.min(7, waiting.length + late * 2), behind: waiting.length + late * 2 > 4, mug: state.month > 2, plant: state.month > 12,
      };
    }

    return { outside, birthday, holiday, empty, comforts, desk, bornIn };
  }

  globalThis.createAlmanac = createAlmanac;
}

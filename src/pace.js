// How long a playthrough is, which the player chooses on the title screen as "Commitment". It decides
// how many months there are, how much work lands in each, and how much of it is large. Long is the
// game as it always was, and so is any saved game from before there was a choice.
//
// Also here: how fresh a piece of work is to somebody who has played before, so that a new game
// doesn't set what the last one did.
{
  const PACES = {
    quick: {
      id: "quick", months: 12, span: "one year", sentence: "One year", anniversary: "A year", tempo: [2], sizes: [1], stories: 2, big: [1], incidents: 2, yearly: false, chair: false, haste: 4,
      hours: "An afternoon, about four to six hours, and longer if you do things properly. One year, and mostly short jobs.",
    },
    normal: {
      id: "normal", months: 36, span: "three years", sentence: "Three years", anniversary: "Three years", tempo: [2, 3, 3], sizes: [1, 2], stories: 12, big: [2, 1, 1], incidents: 3, yearly: true, chair: true,
      hours: "About a week, at three to five hours a day. Three years, with a few of the big jobs.",
    },
    long: {
      id: "long", months: 60, span: "five years", sentence: "Five years", anniversary: "Five years", tempo: [3, 4, 4, 5, 5, 6], sizes: null, stories: 20, big: null, incidents: null, yearly: true, chair: true,
      hours: "Most of a month, at three to five hours a day. Five years, and everything there is.",
    },
  };
  const paceOf = (id) => PACES[id] ?? PACES.long;

  /** From 0.04 for what came up in the latest game to 0.5 for something from long ago, and 1 for what never has. `seen` has the latest last. */
  function freshness(seen, id) {
    const at = seen.lastIndexOf(id);
    if (at < 0) return 1;
    const ago = (seen.length - 1 - at) / 150; // in games, roughly
    return Math.min(0.5, 0.04 + 0.16 * Math.max(0, ago - 0.6));
  }
  /** Add what a game has used, as the latest. */
  const remembered = (seen, ids) => [...seen.filter((id) => !ids.includes(id)), ...new Set(ids)];

  /** Everything a game has set so far, for the next one to avoid. */
  const usedBy = (run) => [
    ...run.state.used, ...run.state.order.filter((key) => key.startsWith("story-")).map((key) => `story:${run.ledger.history}:${key.slice(6)}`),
    ...run.hard.list.map(({ id }) => `~${id}`), ...run.chairing.list.map(({ id }) => `@${id}`), ...run.state.usedSurprises.map((id) => `!${id}`), ...run.state.crises.used.map((id) => `%${id}`), ...run.state.sidelined.used.map((id) => `&${id}`),
    ...run.inbox.state.used.map((id) => `^${id}`), ...run.outside.used().map((id) => `^${id}`), ...run.happenings.state.list.map(({ id }) => `?${id}`),
    ...(run.podium.list ?? []).filter((item) => item.kind === "capstone").map((item) => `podium:${item.theme}`),
    ...(run.finance ? [...run.finance.state.incidents.map(({ id }) => `fin:!${id}`), ...run.finance.state.ones.map(({ k }) => `one:${k}`)] : []),
  ];

  Object.assign(globalThis, { PACES, paceOf, freshness, remembered, usedBy });
}

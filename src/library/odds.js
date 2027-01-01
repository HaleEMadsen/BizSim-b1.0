// How often things happen to the people and the building. Every dial is here and nowhere else,
// so this is the file to change when the office feels too quiet, or too much like a sitcom.
// Chances run from 0 (never) to 1 (always). Months count from 1 to 60.
globalThis.ODDS = {
  // Whoever the player works for.
  boss: {
    changes: [48, 37, 15], // how likely a career is to have none, one or two of them
    from: 10, to: 54, // the months it can happen in
    apart: 14, // the fewest months between two of them
    interim: 0.4, // when there are two: that the first only minds the chair
    minding: [2, 4], // and for how many months
    above: 0.25, // for an apprentice in Finance: that the CEO, one floor further up, goes as well
  },
  // Everybody else. How many leave is set by the company's own figures: see run.js.
  staff: {
    promoted: 0.45, // when a team lead leaves: that one of the team moves up
    empty: 0.12, // when somebody more junior leaves: that nobody has been found yet
    emptyFor: [1, 3], // months that the desk then stands empty
  },
  // The odd thing that nobody could have planned: see happenings.js.
  happening: { chance: 0.28, from: 2, after: [40, 240] }, // `chance` is for each month, `after` is seconds into it
  // Somebody losing their temper, and a manager's unwelcome attentions: see lapses.js. Both are
  // meant to be rare. In most careers there is no `advance` at all. Where there is, and the man is
  // low enough in integrity (under `rake`), he may do it `again`, up to `most` times, until somebody
  // stops him. `private` is that it happens somewhere out of the way, for the player to walk in on,
  // and `hidden` how many seconds it stays there before it's out in the open.
  lapse: {
    after: [60, 220], // seconds into the month
    temper: { chance: 0.045, from: 3, apart: 12, most: 2 }, // for each month
    advance: { chance: 0.017, from: 5, to: 55, private: 0.6, hidden: 180, rake: 38, again: 0.06, apart: 6, most: 3 },
  },
  // The small political thing on a desk, and the boss who minds: see tokens.js. Politics runs from
  // 1, progressive, to 100, conservative. Progressives should show theirs about three times as often.
  token: { progressive: 27, conservative: 74, talk: 0.05, shows: { left: 0.75, right: 0.25 }, staunch: 68, stickler: 76, taken: 0.05, from: 4, apart: 16, most: 2 },
  // The alarm, and everybody out on the grass.
  drill: { chance: 0.085, from: 3, apart: 8, real: 0.3, after: [50, 150] }, // `real` is that something was smoking
  // Fire, water and wind. It never strikes twice.
  disaster: { chance: 1 / 15, quarters: [4, 16] },
};

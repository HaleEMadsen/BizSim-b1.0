// A short game is there to show what there is, and nobody finds a key that they were never told about.
// So a quick game now and then mentions one, in a line over the office: one at a time, each only once,
// and never while they're busy. Anything that they've found by themselves is left out. Longer games say
// nothing. There's time enough in those to find things out.
{
  const FIRST = 25; // seconds on their feet before the first one
  const GAP = 70; // and between one and the next
  const month = (n) => (at) => at.month >= n;
  // [id, when it's worth saying, the line]. `at` is described in createCues.
  const CUES = [
    ["talk", month(1), "Walk up to somebody and press C to talk. Type whatever you like. They'll answer what you say, and remember it."],
    ["greet", month(1), "G says good morning to whoever's near. It costs nothing, and people notice who doesn't."],
    ["travel", (at) => at.rooms > 2, "Press F to go straight to any room that you've been in."],
    ["heads", (at) => at.open && at.month > 1, "Stuck on a piece of work? Ask whoever runs that department. They know things that aren't in the brief."],
    ["oracle", (at) => at.talks > 0, "Press O for the Oracle. It'll tell you frankly how you come across, and what to try next time."],
    ["quill", (at) => at.open && at.month > 1, "Quill, on your computer, will check your draft before you hand it in. It will also be wrong now and then."],
    ["curios", month(2), "Have a look at the things on the shelves. Walk up to one and press Enter."],
    ["listen", month(2), "Stand near two people who are talking. You'd be surprised what gets said by the kettle."],
    ["books", month(3), "The books are on your computer, a year back and up to date. What you decide shows up there."],
    ["analyst", month(4), "You don't have to do it all. Your analyst can draft things. Read the draft before you sign it."],
    ["slides", month(4), "There's a slide-maker on your computer. You'll have to stand up and present something before the year's out."],
    ["phone", month(5), "Look at My money on your computer. You've a salary, and a life to spend it on."],
    ["save", month(3), "Press K to save, or to go back to an earlier month and do it better."],
    ["keys", month(2), "Press H to see all the keys."],
  ];

  /**
   * `state` is kept with the game. `say(text)` puts a line over the office. `at()` describes the moment:
   * { month, rooms, talks, open, free, known }, with `free` if nothing else is going on, and `known` the
   * ids of what they've plainly found already.
   */
  function createCues({ state, say, at }) {
    state.told ??= [];
    let wait = FIRST;
    return {
      update(dt) {
        if (state.told.length >= CUES.length) return;
        wait -= dt;
        if (wait > 0) return;
        const now = at();
        if (!now.free) return;
        const [id, , line] = CUES.find(([id, when]) => !state.told.includes(id) && !now.known.includes(id) && when(now)) ?? [];
        if (!id) return void (wait = 10);
        state.told.push(id);
        wait = GAP;
        say(line);
      },
    };
  }

  Object.assign(globalThis, { createCues, CUES });
}

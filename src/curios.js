// The odd things about the office that repay a closer look, and those that don't. Most are only
// what they are. The statue in People & Legal, the ticker in Finance, a few of the books and
// one locked box know something, and what they know is true.
{
  const SECONDS = { globe: 2, cooler: 2, ticker: 2, safe: 2.6, bell: 0.6 }; // what takes a moment
  const KINDS = ["justice", "ticker", "safe", "books", "portrait", "window", "fireplace", "globe", "cooler", "trophies", "clock", "bell", "picture"];
  const q = (text) => `\u201c${text}\u201d`;

  // Slips that people have posted through the crack in the plinth, when they're no use to anybody.
  const SLIPS = [
    "Please may we have a second kettle. I've asked everyone who isn't bronze.",
    "To whoever took my stapler: I know. I've always known. I'm waiting to see what you do.",
    "The sandwiches at the all-hands were an insult to sandwiches.",
    "I've been here nine years, and I still don't know what the thing next to the printer is.",
    "Is this where we put the timesheets?",
    "Her sword is on upside down. Nobody else has noticed. I think about it every day.",
    "It was me who broke the blind. I feel better now.",
    "Somebody hums. They know who they are.",
  ];

  // In pencil, in the margins, by whoever had the book before. `safe` is the one that leads somewhere.
  const MARGINS = {
    management: ["In the margin: \u201cSays who?\u201d", "Somebody has underlined every word in this chapter, which is one way of learning nothing.", "In pencil, small: \u201cThe name on the report isn't always the name of whoever wrote it. Look for the tired one.\u201d", "A bus ticket marks the page. Whoever it was didn't get to the end."],
    accounting: ["safe", "A coffee ring, exactly over the word \u201cimmaterial\u201d.", "In red: \u201cProfit is an opinion. Cash is a fact.\u201d Under it, in blue: \u201cAnd rent is on Friday.\u201d", "Someone has worked out their own pension in the margin, and stopped halfway."],
    law: ["In the margin: \u201cGet it in writing. Then get it dated. Then find out who else has a copy.\u201d", "A pressed flower. It's hard to say whose, or why, or which clause they were on.", "The next forty pages have never been opened. You can hear the spine complain.", "On a yellow slip: \u201cAsk me about this one. Don't email.\u201d There's no name on it."],
    market: ["Somebody has drawn a moustache on the chairman of Colossus. It suits him.", "The crossword is finished, and mostly wrong.", "A coupon has been cut out of the back. The article on the other side is now about something else."],
  };

  const VIEWS = {
    snow: ["It's snowing. The car park looks almost expensive.", "Snow, and one set of footprints, leaving."],
    grey: ["Grey, with more grey behind it.", "Nothing is happening out there either. It's a comfort."],
    rain: ["Rain. Somebody is running for the door with a folder on their head. It isn't a waterproof folder.", "It's raining on the just, the unjust, and the bicycle rack."],
    clear: ["You can see all the way to the motorway. You've earned it, apparently.", "Sunshine. The office faces it bravely, with the blinds half down.", "A pigeon looks in. It has the air of a consultant."],
  };

  // From the last CEO, about this one. Each says what to watch for, and none of them says its name.
  const ABOUT_THE_CEO = {
    conflict: "They'll agree with you. They'll agree with the next person as well. If you need an unwelcome thing decided, don't leave the room until it has been.",
    charm: "They like good company, and good company knows it. When somebody delightful has been in, go and find out what the dull one said.",
    favourites: "They think they're fair. Count who gets heard first, and who gets forgiven, and see if it isn't always the same person.",
    novelty: "Everything will be the most important thing. Ask what stops so that it can start. You won't be thanked, and you'll be right.",
    pride: "They can be told nearly anything except that they were wrong. Bring it as news, and not as a receipt.",
    meddling: "They'll hand you a job, and then stand behind you and do it. Tell them where you are before they ask. It's the only thing that keeps them out.",
    goodnews: "They like good news a little too much, so that's all that people bring. If a week goes by with nothing wrong in it, be worried.",
    promises: "They say yes on the stairs. Write it down, with the date, and send it to them the same day. They don't lie. They forget who's going to have to do it.",
  };

  /**
   * `run`, `crew`, `staff` and `company` are the game's. `state` is plain data in the saved game:
   * the numbers for the safe, once found, whether it's been opened, and which slips have been read.
   */
  function createCurios({ run, crew, staff, company, random = Math.random }) {
    const state = (run.state.curios ??= {});
    const dice = (word) => createDice(createRandom(seedFrom(run.seed, `curio-${word}`)));
    const pick = (list) => list[Math.floor(random() * list.length)];
    const turns = {}; // how often each has been looked at since the game was opened
    const turn = (kind) => (turns[kind] = (turns[kind] ?? -1) + 1);
    let rings = [];
    const numbers = () => {
      const d = dice("safe");
      return [d.int(11, 39), d.int(2, 9), d.int(41, 60)].join(", ");
    };
    /** Whoever in the room could see what the player is up to. */
    const watching = (player, reach = 400) => staff.inRoom(player.room).filter((p) => !p.nap && Math.hypot(p.x - player.x, p.y - player.y) < reach);
    /** A pair that's truly at odds, or truly close, among those still here. */
    function pair(d, kind, from = crew.people) {
      const x = d.pick(from.filter((p) => crew[kind](p).length));
      return x ? [x, d.pick(crew[kind](x))] : null;
    }

    // ---- the statue

    function justice(player) {
      const m = run.state.month;
      const scales = company.state.legal.disputes ? "Her scales have tipped to one side. Legal says that it means nothing. There's a dispute open this month." : "Her scales hang level. They say in Legal that they tip when somebody takes us to court, and that it's the hinge.";
      const about = state.met ? scales : `She came with the building. There's a crack in her plinth just wide enough for a folded note, and people post through it what they'd never put their names to. ${scales}`;
      state.met = true;
      if (state.slip === m) return { title: "Justice, in bronze", note: `${about} You've read this month's note. There's nothing new.` };
      state.slip = m;
      const d = dice(`slip-${m}`);
      const found = d.chance(0.45) ? pair(d, d.chance(0.6) ? "enemies" : "allies") : null;
      const slip = !found ? d.pick(SLIPS)
        : crew.isEnemy(...found) ? d.pick([`Whoever puts teams together: ${found[0].name} will never help ${found[1].name}, and will never tell you so.`, `Ask ${found[0].name} what they think of ${found[1].name}. Then watch their hands.`])
          : d.pick([`If ${found[0].name} knows a thing, so does ${found[1].name}. Bear it in mind before you say it.`, `${found[0].name} won't budge for you. ${found[0].first} might for ${found[1].name}.`]);
      let seen = "";
      const [witness] = watching(player, 95).filter((p) => !p.talk && !p.fidget);
      if (witness && random() < 0.35) {
        const minds = witness.who.traits.integrity > 58;
        if (minds) {
          crew.learn(witness.who, "They read the private notes that people leave in the statue.", null, 0, false, -1);
          crew.think(witness.who, -1.5);
        }
        seen = minds ? `${witness.who.name} has seen you do it, and writes something down.` : `${witness.who.name} has seen you do it, and winks.`;
      }
      return { title: "Justice, in bronze", note: `${about}\n\nThere's a slip of paper in there now. ${q(slip)}${seen ? `\n\n${seen}` : ""}` };
    }

    // ---- the ticker

    function ticker() {
      const { state: books, income } = company;
      const m = run.state.month;
      const d = dice(`tape-${m}`);
      const at = (name, base) => [name, `${(base * (0.85 + d.random() * 0.3)).toFixed(1)} times its revenue`];
      const rivals = [at(RIVALS.big, 6.2), at(RIVALS.old, 2.6)];
      const low = Math.min(...rivals.map(([, text]) => parseFloat(text)));
      const { operating, investing, financing } = books.cashFlow;
      const net = operating + investing + financing;
      const size = (k) => (Math.abs(k) >= 1000 ? `$${(Math.abs(k) / 1000).toFixed(1)}M` : `$${Math.round(Math.abs(k))}K`);
      const months = net < 0 ? Math.floor(books.balance.cash / -net) : null;
      return {
        title: "The tape",
        rows: [...rivals, ["Us, if anybody asked", `${size(income().revenue * 12 * low)}, at the lower of those`], ["Our cash, at this month's rate", months === null ? "Growing" : months > 60 ? "Lasts for years" : `Gone in ${months} ${months === 1 ? "month" : "months"}`]],
        note: "It still prints what the market would pay for a firm like ours. Under the figures somebody in Finance keeps two of their own up to date, in pencil. They're the two that a buyer would ask for first.",
        term: ["Revenue multiple", "What a business sells for, divided by a year of its revenue. Growing firms fetch more. It's a guide, and not an offer."],
      };
    }

    // ---- the safe, and the way into it

    function portrait() {
      if (turn("portrait") === 0 && !state.code) return "The previous CEO. Nobody mentions the previous CEO. The frame hangs a little away from the wall.";
      state.code = true;
      return state.safe ? "The previous CEO. You've read the letter now, and the expression makes more sense." : `You look behind the frame. There are three numbers in pencil: ${numbers()}. Nobody writes that on the back of a picture for the sake of it.`;
    }

    const wants = () => state.code && !state.safe;
    function safe(player) {
      if (state.safe) return "Empty, apart from the biscuit. You leave the biscuit. It has seniority.";
      if (!state.code) return "Three dials and a brass handle. It wants three numbers, and you haven't got any. Nobody has touched it for years, to judge by the dust.";
      const [head] = watching(player).filter((p) => p.who === run.headOf("cfo"));
      if (head) return `You have the numbers. You also have ${head.who.first}'s full attention. Perhaps when the head of Finance is out of the room.`;
      state.safe = true;
      const d = dice("letter");
      const flaw = !run.finance && ABOUT_THE_CEO[run.blindspot.flaw?.id];
      const heads = ["cfo", "coo", "sales", "hr"].map(run.headOf).filter((p) => p !== run.boss);
      const foes = pair(d, "enemies", heads);
      const advice = flaw ? `About whoever has my chair now. ${flaw}` : foes ? `Keep ${foes[0].name} and ${foes[1].name} out of the same budget. ${foes[0].first} has never forgiven the other, and ${foes[1].first} may not know that there's anything to forgive.` : "Whoever tells you first isn't always whoever knows most.";
      run.state.overheard = [...(run.state.overheard ?? []), { m: run.state.month, text: advice, who: ["A letter in the safe"] }].slice(-12);
      return { title: "In the safe", note: `The dials turn, and it opens. There's no money. There's a biscuit, very old, and a letter in a firm hand.\n\n${q(`If you're reading this, you looked behind me, and that's more than the auditors did. I've one piece of advice, and I was too polite to give it in person. ${advice} The biscuit is for emergencies.`)}` };
    }

    // ---- the shelves

    /** Something in pencil beside what the book says, on about two readings in five. */
    function margin(info, reading) {
      const list = MARGINS[info];
      if (!list || reading % 5 > 1) return null;
      const note = list[(Math.floor(reading / 5) * 2 + (reading % 5)) % list.length];
      if (note !== "safe") return note;
      return state.safe ? "Inside the cover: \u201cReturn to the safe.\u201d Nobody has." : "Inside the cover, in an old hand: \u201cFor the numbers to the safe, ask me. If I've gone, ask my portrait. I never could remember them, so I keep them behind me.\u201d";
    }

    // ---- the front desk

    function bell(player, now) {
      const p = staff.people.find((x) => x.home.seat.role === "receptionist");
      if (!p || p.room !== "lobby" || p.seated !== p.home.seat) return "You ring. Nobody comes. The bell seemed to enjoy it.";
      rings = [...rings.filter((t) => now - t < 60), now];
      p.gaze = { at: player, seconds: 2.5 };
      p.hello = 1.4;
      if (rings.length > 2) {
        crew.think(p.who, -2);
        p.mood = { kind: "irritated", seconds: 6, age: 0 };
        return `${p.who.first}: ${q("I'm sitting right here. I was sitting right here the last time, as well.")}`;
      }
      const [next] = staff.schedule();
      return `${p.who.first}: ${q(next?.on ? `If you're after the conference room, the ${next.title} is on in there. I wouldn't.` : next && next.starts < 150 ? `The conference room's about to go to the ${next.title}. Be somewhere else.` : "The conference room's free for a while. Was there anything else, or did you just want to ring it?")}`;
    }

    // ---- the cups

    function trophies(room) {
      if (room !== "sales") return pick(["Best Kept Ledger, Regional, Second Place. Three years running. Nobody ever says who came first.", "A cup for \u201cMost Improved Forecast\u201d. It doesn't say what it was like before."]);
      const team = crew.people.filter((p) => p.job.team === "Sales" && p.job.rank < 3);
      const top = (score) => team.slice().sort((a, b) => score(b) - score(a))[0];
      const [praised, best] = [top(crew.standing), top(crew.output)];
      return praised === best ? `Salesperson of the Year: ${praised.name}. The other two cups are for table tennis.`
        : `Salesperson of the Year: ${praised.name}. It's a popular choice. On the shelf underneath, on a sticky note: \u201cAsk ${best.first} who really closed them.\u201d`;
    }

    const OTHERS = {
      window: () => pick(VIEWS[run.almanac.outside().weather] ?? VIEWS.clear),
      fireplace: () => pick(["You warm your hands. For a moment it's a very old-fashioned sort of company.", "In the ashes there's a corner of a memo. \u201c\u2026on no account tell\u2026\u201d The rest went up the chimney.", "The logs are real. The budget line for them says \u201cservers\u201d."]),
      globe: () => pick(["You spin it, and stop it with a finger. The Pacific. We have no customers in the Pacific.", "Two of these countries don't exist any more. Sales still has a target for one.", "It squeaks at the equator."]),
      cooler: () => pick(["Cold water, in a paper cone that can't be put down. That's how they get you back to your desk.", "It gurgles. You nod, as one does.", "You drink. You're now hydrated, and no wiser."]),
      clock: () => pick(["It's four minutes fast. Everybody knows, and everybody leaves by it.", "It ticks at you, personally."]),
      picture: () => pick(["Hills. Somebody chose it because the line goes up from left to right.", "It's hung very slightly crooked. Now you'll always know."]),
      books: () => (run.state.visited?.includes("storage") ? "You know what this one's really for. You straighten a spine, for the look of the thing." : "Every one of them is about efficiency, and none has ever been opened. There's a draught coming from somewhere behind."),
    };

    /** The player has a closer look. Returns a line of text, or a page like those in boards.js. */
    function look(use, player, now) {
      switch (use.kind) {
        case "justice": return justice(player);
        case "ticker": return ticker();
        case "portrait": return portrait();
        case "safe": return safe(player);
        case "bell": return bell(player, now);
        case "trophies": return trophies(player.room);
        default: return OTHERS[use.kind]();
      }
    }

    return { look, margin, wants, numbers };
  }

  const isCurio = (use) => !use.info && KINDS.includes(use.kind);
  Object.assign(globalThis, { createCurios, isCurio, CURIO_SECONDS: SECONDS });
}

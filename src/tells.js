// The small movements that come before the words. They lean the way somebody feels, and no
// more than lean: about half the time nothing shows, a good share is plain habit, and the
// polite hide what they think. One sigh proves nothing. Ten, over a year, might.
{
  const SHOWS = { open: 0.55, refused: 0.5, thinking: 0.2, landed: 0.5 };
  const HABIT = 0.3; // the share that is only habit
  const SLIP = 0.22; // for those who are only minding their manners: that it slips
  const FEELS = { smile: ["happy", 2.6], frown: ["irritated", 2.2], droop: ["upset", 2.2] };
  const HANDS = ["scratch", "think", "read", "tidy", "stretch", "phone"];

  const AT_A_DESK = /\b(pen|chair|folder|drawer|pages?|desk|screen|cup|pile|writing|reading|sentence)\b/i; // makes no sense on your feet

  /** `body` shows it on somebody in the office: see body.js. */
  function createTells({ random = Math.random, body = null } = {}) {
    const dice = createDice(random);
    const shown = new Map(); // what each has done lately, so that nobody is a cuckoo clock

    /** The two habits somebody was born with: always the same two. */
    const habitsOf = (who) => createDice(createRandom(seedFrom(who.id, `tic-${who.name}`))).shuffle(TICS).slice(0, 2);

    /** How likely each sort of movement is. `mood` is how they look already. */
    function leanings(who, mood) {
      const { agreeableness, neuroticism } = Nature.face(who);
      const heart = who.regard / 55 + ({ happy: 0.4, laugh: 0.4, irritated: -0.5, upset: -0.3 }[mood] ?? 0) + dice.between(-0.6, 0.6);
      const cold = Math.max(0, 0.15 - heart);
      // The agreeable smile at people they can't stand.
      const hides = cold > 0.15 && dice.chance(agreeableness / 130);
      return {
        warm: Math.max(0.12, 0.35 + heart) + (hides ? cold : 0), plain: 1.3, busy: 0.15 + (who.busyness / 100) ** 2 * 1.3,
        cold: hides ? 0 : 0.08 + cold * 1.2, uneasy: 0.08 + Math.max(0, neuroticism - 40) / 110, tired: 0.25 + who.busyness / 300,
      };
    }

    /** What the player sees, if anything: { text, act } or null. `feel` is how the last words landed. */
    function of(who, moment, { mood = null, feel = 0, seated = true } = {}) {
      if (moment === "landed" && Math.abs(feel) < 3) return null;
      if (!dice.chance(SHOWS[moment])) return null;
      const last = shown.get(who.id) ?? [];
      let from;
      // Good manners are hard work, and now and then it shows.
      if (moment === "open" && Nature.strains(who) && dice.chance(SLIP)) from = MANNERISMS.slip;
      else if (dice.chance(HABIT)) from = habitsOf(who);
      else if (moment === "thinking") from = MANNERISMS.thinking;
      // Those who hide it well show nothing worth reading.
      else if (moment === "landed") from = dice.chance(0.25) ? MANNERISMS.thinking : MANNERISMS[feel > 0 ? "pleased" : "stung"];
      else {
        const likely = leanings(who, mood);
        if (moment === "refused") likely.warm *= 0.12; // nobody beams at you and says "not now"
        from = MANNERISMS[dice.weighted(Object.keys(likely), (kind) => likely[kind])];
      }
      const fresh = from.filter(([text]) => !last.includes(text) && (seated || !AT_A_DESK.test(text)));
      if (!fresh.length) return null;
      const [text, act] = dice.pick(fresh);
      shown.set(who.id, [text, ...last].slice(0, 4));
      return { text, act };
    }

    /**
     * The body does it too. `p` is them in the office: see staff.js. `to` is whom they're talking
     * to. Returns whether there was anything to see, so that it needn't always be said.
     */
    function act(p, { act: what }, to = null) {
      if (body && (what === "aside" ? !p.seated : !["nod", "smile", "droop"].includes(what)) && body.move(p, what === "aside" ? "glance" : what, { to })) return true;
      if (what === "nod") p.nod = 0.7;
      else if (what === "aside") p.lookAside = 0.9;
      else if (FEELS[what] && !p.mood) p.mood = { kind: FEELS[what][0], seconds: FEELS[what][1], age: 0 };
      else if (HANDS.includes(what) && p.seated === p.home.seat) p.fidget = { kind: what, seconds: 1.8, total: 1.8 };
      else return false;
      return true;
    }

    return { of, act, habitsOf, leanings };
  }

  globalThis.createTells = createTells;
}

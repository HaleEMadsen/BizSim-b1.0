// Best behaviour. Nobody is quite themselves in front of somebody new, and it wears off at a
// different pace for each: the hot-tempered can't hold it for a month, and those who live by
// charm hold it longest. Somebody new at their own desk does the same, for a shorter time.
// What shows is in Nature.face() and everything that uses it. What people think of the player,
// and what they do about real offence, is never softened. The player isn't told, until the end.
{
  const SPELL = [0.6, 3]; // months that it can last, from the first day. Nobody gets past the third month
  const FADES = 1.5; // and how many it takes to wear off
  const NEWCOMER = 0.6; // somebody who came later keeps it up for this much of it

  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const off = (p, trait) => (p.traits[trait] - 50) / 50;

  /** How many months somebody can keep it up. */
  const spell = (p) => clamp(1.5 - off(p, "neuroticism") * 1.3 + Math.min(0, off(p, "agreeableness")) * 0.8 + off(p, "conscientiousness") * 0.4 + Math.max(0, -off(p, "integrity")) * 1.8 + Math.max(0, off(p, "extraversion")) * 0.3, ...SPELL);

  /** From 1, all manners, to 0, themselves, `since` months after they and the player met. */
  const strength = (p, since, later = false) => clamp((spell(p) * (later ? NEWCOMER : 1) - since) / FADES, 0, 1);

  /** `haste` makes it all wear off so many times as fast, for a short game. `left` lists who has gone and who came: see depart() in run.js. Nothing here needs saving. */
  function createWelcome({ people, left, month, haste = 1 }) {
    /** When somebody came, or null if they were here before the player. Moving up a desk doesn't make them new. */
    function came(p) {
      const last = left().findLast((x) => x.id === p.id);
      return last && !last.up ? last.came ?? last.n : null;
    }
    const at = (p, m) => {
      const from = came(p);
      return strength(p, Math.max(0, m - (from ?? 1)) * haste, from !== null);
    };
    /** Work out afresh who is still minding their manners. */
    function look() {
      for (const p of people) p.guard = at(p, Math.max(1, month()));
    }
    look();

    /** Once it's all over: who had been putting it on, the best at it first. */
    function reveal(nameOf, most = 8) {
      return people.filter((p) => !p.vacant).map((p) => {
        const from = came(p);
        const start = from ?? 1;
        let end = start;
        while (at(p, end) > 0) end++;
        return { p, faults: Nature.faults(p), end, on: end > month(), lasted: end - start };
      }).filter((x) => x.faults.length).sort((a, b) => b.lasted - a.lasted || b.faults.length - a.faults.length || b.p.job.rank - a.p.job.rank).slice(0, most).map(({ p, faults, end, on }) => ({
        head: `${p.name}, ${p.job.title}`, tag: on ? "Still keeping it up when you left" : `Until about ${nameOf(end)}`,
        text: `Underneath, somebody who ${faults.join(", and ")}.`,
      }));
    }

    return { look, came, reveal };
  }

  Object.assign(globalThis, { createWelcome, welcomeParts: { spell, strength } });
}

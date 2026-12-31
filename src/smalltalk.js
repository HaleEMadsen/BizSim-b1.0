// What people talk about when it isn't work, and what they remember: how things are at home,
// what the player has told them, and what's lately happened to the player. Any one talk brings
// up one of these at most, and most bring up none.
{
  const ASKS = 0.3; // how often somebody who knows of something asks about it
  const TELLS = 0.26; // and how often they mention home
  const PACE = 2; // months to each stage of a story
  const KEPT = 8; // things each remembers of earlier talks

  function createSmallTalk({ state, seed, people, now, quarter, news }) {
    state.told ??= {}; // by id: { name, stories: { story: stage } }
    state.asked ??= {}; // by id: what they've already asked about

    const lives = new Map();
    /** How somebody's life goes, two months at a time, with quiet stretches in it. */
    function lifeOf(p) {
      if (lives.get(p.id)?.name === p.name) return lives.get(p.id);
      const d = createDice(createRandom(seedFrom(seed, `life-${p.name}`)));
      const months = Array(d.int(0, 5)).fill(null);
      for (const story of d.shuffle(LIVES.filter((s) => s.who.includes(p.age))))
        months.push(...story.stages.flatMap((_, stage) => Array(PACE).fill({ story, stage })), ...Array(d.int(1, 5)).fill(null));
      const life = { name: p.name, months };
      lives.set(p.id, life);
      return life;
    }
    const athome = (p) => lifeOf(p).months[now() - 1] ?? null;
    const toldBy = (p) => (state.told[p.id]?.name === p.name ? state.told[p.id].stories : {});

    /** Something about the player that this person would know and hasn't asked about. */
    function event(p) {
      const asked = state.asked[p.id] ?? [];
      return news(p).find((x) => now() - x.m <= 2 && !asked.includes(`${x.key}/${p.name}`)) ?? null;
    }

    /**
     * What they bring up of their own accord, or null: { note, line, done }. `note` is for
     * Claude, and `line` is how they'd put it without.
     */
    function raise(p, random = Math.random) {
      const warm = 1 + (p.regard + p.traits.extraversion + p.traits.openness - 100) / 150;
      const roll = random();
      const about = event(p);
      if (about && p.regard > -20 && roll < ASKS * Math.max(0.3, warm)) return {
        note: `Something about them that you know: ${JSON.stringify(about.text)} Ask how it went or what it was like, in passing, as your nature has it. You know no more than that.`, line: about.ask,
        done: () => (state.asked[p.id] = [...(state.asked[p.id] ?? []), `${about.key}/${p.name}`].slice(-8)),
      };
      const home = athome(p);
      const before = home && toldBy(p)[home.story.id];
      // Those who've begun a story like to finish it.
      const eager = before === undefined ? TELLS : TELLS * 1.7;
      if (!home || before === home.stage || p.regard < -10 || random() > eager * Math.max(0.15, warm)) return null;
      const line = home.story.stages[home.stage];
      return {
        note: `Mention your life outside work, briefly, in your own words: ${JSON.stringify(line)}${before === undefined ? "" : ` They've heard the beginning: you told them, ${JSON.stringify(home.story.stages[before])}`}`, line,
        done: () => (state.told[p.id] = { name: p.name, stories: { ...toldBy(p), [home.story.id]: home.stage } }),
      };
    }

    /** One line for the brief, so that what they say about home stays true if they're asked. */
    function lines(p) {
      const home = athome(p);
      return home ? [`At home: ${JSON.stringify(home.story.stages[home.stage])} Say so only if it comes up.`] : [];
    }

    /** Something said that's worth remembering for months. The oldest goes first. */
    function remember(p, text) {
      if (!text) return;
      p.memory = [...(p.memory ?? []).filter((x) => x.text !== text), { m: now(), text }].slice(-KEPT);
    }
    const ago = (m) => (now() - m < 1 ? "This month" : now() - m === 1 ? "Last month" : now() - m < 12 ? `${now() - m} months ago` : now() - m < 24 ? "Over a year ago" : "Years ago");
    const memories = (p) => (p.memory ?? []).slice(-6).map((x) => `${ago(x.m)}: ${x.text}`);

    return { raise, lines, remember, memories, athome, state };
  }

  globalThis.createSmallTalk = createSmallTalk;
}

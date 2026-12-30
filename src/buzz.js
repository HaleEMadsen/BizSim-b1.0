// The talk of the office. When something big happens, everybody has heard by lunchtime, and
// it comes up in conversation whoever the player is talking to. Smaller news travels from
// friend to friend instead: see knowledge.js. What is about the player comes up most of all.
// Anything new and dramatic should be put in here with stir().
{
  const LASTS = [0, 1, 2, 4]; // months that something stays the talk of the office, by heat
  const URGE = { you: [0, 0.35, 0.55, 0.75], others: [0, 0.12, 0.25, 0.42] };
  const KEPT = 24;

  /** `state` is plain data in the saved game. `now()` is the month. */
  function createBuzz(state, now) {
    state.topics ??= [];
    const age = (t) => now() - t.m;
    const heat = (t) => t.heat * Math.max(0, 1 - age(t) / LASTS[t.heat]);

    /**
     * Something big has happened. `text` is what people say, in the third person. `heat` runs
     * from 1, worth a mention, to 3, nobody talks of anything else. `you` is whether it is
     * about the player, who is "the apprentice". `about` lists the ids of those in it, who
     * don't gossip about themselves. The same `key` again replaces what was said before.
     * `doubt` is for a rumour: nobody knows whether it's true, and they say so.
     */
    function stir({ key, text, heat: how = 2, you = false, about = [], doubt = false }) {
      const old = state.topics.find((t) => t.key === key);
      if (old?.text === text) return old;
      const topic = { key, m: now(), text, heat: Math.max(1, Math.min(3, how)), you, about, doubt, raised: [] };
      state.topics = [...state.topics.filter((t) => t !== old), topic].slice(-KEPT);
      return topic;
    }

    /** What is still being talked about, the hottest first. */
    const going = () => state.topics.filter((t) => heat(t) > 0).sort((a, b) => heat(b) + b.you * 0.5 - heat(a) - a.you * 0.5 || b.m - a.m);
    /** And what this person would talk about: not themselves. */
    const heardBy = (p, most = 4) => going().filter((t) => !t.about.includes(p.id)).slice(0, most);

    /** How likely somebody is to bring a thing up unasked: the nosy and the outgoing most. */
    function urge(p, t) {
      if (t.raised.includes(p.id)) return 0; // they have had their say
      const { gossip, extraversion } = p.traits;
      return URGE[t.you ? "you" : "others"][t.heat] * (0.5 + 0.5 * (heat(t) / t.heat)) * Math.max(0.2, 0.4 + gossip / 100 + (extraversion - 50) / 160) * (p.busyness > 75 ? 0.6 : 1);
    }

    /** What, if anything, this person can't help mentioning in the talk about to begin. */
    const burning = (p, random = Math.random) => heardBy(p).find((t) => random() < urge(p, t)) ?? null;
    /** They have mentioned it. Once is enough. */
    const raised = (p, t) => t.raised.includes(p.id) || t.raised.push(p.id);

    /** Complaints about the player get out once a boss has dealt with them. `cases`: see repute.js. */
    function follow(cases) {
      cases.forEach((c, n) => {
        if (c.status !== "heard" && c.status !== "told off") return;
        const did = c.kind === "leering" ? `leering at ${c.by.name}` : c.kind === "crowding" ? `squaring up to ${c.by.name}` : `saying something terrible to ${c.by.name}`;
        const key = `case-${n}`;
        if (c.told === (c.outcome ?? c.status)) return;
        c.told = c.outcome ?? c.status;
        const text = c.outcome === "warning" ? `The CEO has given the apprentice a formal warning for ${did}.`
          : c.outcome === "let_off" ? `The apprentice was accused of ${did}, and the CEO took the apprentice's word for it. People don't agree about who was telling the truth.`
            : c.status === "heard" ? `The apprentice has been up in front of the CEO, accused of ${did}.`
              : `The apprentice has been told off for ${did}.`;
        stir({ key, text, heat: c.outcome || c.status === "heard" ? 3 : 2, you: true, about: [c.by.id], doubt: c.outcome === "let_off" });
      });
    }

    return { stir, going, heardBy, burning, raised, follow, urge };
  }

  // Without Claude to put it for them, by temper: calm, dry and highly strung.
  const SAID = {
    you: [
      "I heard. I wasn't going to say anything, but I'd rather you knew that I know: {text}",
      "So you're the talk of the building. What I've been told is this: {text}",
      "Is it TRUE? Everybody's saying it! {text}",
    ],
    others: [
      "You'll have heard, I expect. {text}",
      "I see that we've got a new subject at the coffee machine. {text}",
      "Have you HEARD? {text}",
    ],
  };
  /** To the player's face they are "you". */
  const toYou = (text) => text.replace(/[Tt]he apprentice's/g, (w) => (w[0] === "T" ? "Your" : "your")).replace(/The apprentice (has|was) /g, (_, verb) => `You ${verb === "has" ? "have" : "were"} `).replace(/[Tt]he apprentice/g, (w) => (w[0] === "T" ? "You" : "you"));
  function sayBuzz(p, t) {
    const { neuroticism } = p.traits;
    const tone = neuroticism > 65 ? 2 : p.traits.agreeableness > 55 ? 0 : 1;
    return SAID[t.you ? "you" : "others"][tone].replace("{text}", () => (t.you ? toYou(t.text) : t.text));
  }

  Object.assign(globalThis, { createBuzz, sayBuzz });
}

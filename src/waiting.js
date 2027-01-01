// Figures that somebody else has. Now and then an assignment arrives with a hole in it, because
// one number is with a colleague who hasn't sent it. Some send it without being asked, some
// never would, and all of them have their own pace. The player can write a reminder or go and
// see them. It costs nothing but patience, as long as they chase it. The words are in
// library/friction.js.
{
  const MOST = 5; // in a career

  /** The first of somebody's marks that has a line. */
  const lineOf = (p, lines) => lines[Nature.marks(p).find((mark) => lines[mark])] ?? lines.other ?? null;

  function createWaiting(state, { boss, crew, career, person, holder, roll, post, task, work, month }) {
    state.count ??= 0;
    state.last ??= 0;

    /** The brief cut in three around the figure: [before, figure, after]. Null if it isn't in there. */
    function cut(key) {
      const whole = task(key);
      const marked = WAITS[work(key).id]?.find(whole.x, whole.brief);
      if (!marked) return null;
      const [before, figure, after] = marked.split("|");
      const at = whole.brief.indexOf(before + figure + after);
      if (at < 0) return null;
      const from = at + before.length;
      return [whole.brief.slice(0, from), figure, whole.brief.slice(from + figure.length)];
    }

    /** Whether this one arrives with a figure missing. Decided once, as it's sent. */
    function begin(item) {
      const kind = ["lib", "fin"].includes(item.kind) ? WAITS[item.id] : null;
      if (!kind || month() < 2 || month() - state.last < 2 || state.count >= MOST) return false;
      const d = roll(`wait-${item.key}`);
      const p = holder(kind.who);
      if (!d.chance(0.6) || !p || p === boss || p.remote || !cut(item.key)) return false;
      state.last = month();
      state.count++;
      const { conscientiousness, neuroticism } = p.traits;
      // The careless forget altogether, and so does anybody who can't stand the player.
      const forgets = p.regard < Nature.breaking(p) || d.chance((58 - conscientiousness) / 45);
      item.wait = { who: p.id, name: p.name, what: kind.what, left: forgets ? null : Math.round(Math.max(110, 330 + (50 - conscientiousness) * 5 + (neuroticism - 50) * 2 - p.regard * 2 + d.int(-60, 90))), chased: [], over: false };
      return true;
    }
    const isWaiting = (key) => Boolean(work(key)?.wait && !work(key).wait.over);
    /** What the player can see of the brief: all of it, except what they're waiting for. */
    const brief = (key) => {
      const parts = isWaiting(key) && cut(key);
      return parts ? `${parts[0]}[${person(work(key).wait.who).first} is sending this figure]${parts[2]}` : task(key).brief;
    };
    /** Who has it, what it is, and what has been said about it. */
    function view(key) {
      if (!isWaiting(key)) return null;
      const { wait } = work(key);
      return { p: person(wait.who), what: wait.what, chased: wait.chased, recent: wait.chased.at(-1)?.t };
    }

    function arrive(item, how) {
      const { wait } = item;
      const p = person(wait.who);
      const figure = cut(item.key)?.[1] ?? "";
      wait.over = how;
      if (how !== "told") {
        const opening = wait.name !== p.name ? `I've taken over from ${wait.name}, and this was lying on the desk with your name on it.` : roll(`sent-${item.key}`).pick(WAIT_SENT);
        post({ from: p.id, subject: `Re: ${item.title}`, kind: "note", light: true, task: item.key, text: `${opening}\n\n${wait.what.charAt(0).toUpperCase()}${wait.what.slice(1)}: ${figure}.\n\n${p.first}` });
      }
      return { key: item.key, name: p.first, figure };
    }

    /** A reminder in writing: "nudge", "why" (what it's for, and by when) or "boss" (copying them in). */
    function chase(key, how, now) {
      if (!isWaiting(key)) return null;
      const { wait } = work(key);
      const p = person(wait.who);
      const d = roll(`chase-${key}-${wait.chased.length}`);
      const last = wait.chased.at(-1);
      let [kind, tone] = ["slow", CHASED.slow];
      if (last && now - last.t < 60 && how !== "boss") {
        [kind, tone] = ["again", CHASED.again];
        crew.think(p, -1);
      } else {
        const { conscientiousness, agreeableness } = p.traits;
        const willing = (how === "why" ? 0.78 : 0.42) + p.regard / 160 + (agreeableness - 50) / 200 + (conscientiousness - 50) / 300 + wait.chased.length * 0.15;
        if (how === "boss") {
          [kind, tone] = ["soon", CHASED.boss];
          crew.think(p, -(2 + (100 - agreeableness) / 22));
        } else if (d.chance(willing)) [kind, tone] = ["soon", CHASED.soon];
        if (kind === "soon") wait.left = Math.min(wait.left ?? 99, how === "boss" ? 6 : 14 + Math.max(0, 60 - conscientiousness) / 2);
        else wait.left = Math.min(wait.left ?? 999, how === "why" ? 100 : 190);
        if (how === "why") crew.think(p, 0.6);
      }
      const say = lineOf(p, tone).replaceAll("{boss}", boss.first);
      wait.chased.push({ how, say, t: now });
      return { say, soon: kind === "soon" };
    }

    /** What going to see them would get: something to ask about. Face to face, most people just tell you. */
    function topics(p, open) {
      return open.filter((item) => isWaiting(item.key) && item.wait.who === p.id).map((item) => {
        const cold = p.regard < Nature.breaking(p);
        return { key: `wait:${item.key}`, title: `The figure for \u201c${item.title}\u201d`, text: cold ? null : `The figure that you've been waiting for, yes. I should have sent it. ${item.wait.what.charAt(0).toUpperCase()}${item.wait.what.slice(1)}: ${cut(item.key)[1]}.`, heard: false, cold };
      });
    }
    /** They've told you to your face. */
    function hear(topic, p) {
      const item = work(topic.key.slice(5));
      if (!item || !isWaiting(item.key)) return;
      arrive(item, "told");
      crew.think(p, 0.5);
    }

    /** Time passing. Returns what has just arrived, or null. */
    function tick(dt, open) {
      for (const item of open) {
        if (!isWaiting(item.key) || item.wait.left === null || (item.wait.left -= dt) > 0) continue;
        return arrive(item, "sent");
      }
      return null;
    }

    /** The month is ending and it still isn't here. Nobody is marked down for that, if they said so. */
    function lapse(item, last) {
      if (!isWaiting(item.key)) return false;
      const { wait } = item;
      const chased = wait.chased.length > 0;
      const p = person(wait.who);
      arrive(item, "late");
      if (last || item.due > month()) return false;
      item.due = month() + 1;
      if (!chased) career.state.trust = Math.max(0, career.state.trust - 0.5);
      post({ from: boss.id, subject: item.title, kind: "note", task: item.key, text: chased ? `${p.first} tells me that you've been asking for that figure, and that the delay isn't yours. It's here now, so take until the end of next month.` : `I hear that you've been waiting all month for a figure from ${p.first}. Did you tell ${p.first} that you were waiting? Nobody knows that they're holding you up unless you say so. You've got it now, and until the end of next month. Next time, ask on the first day.` });
      return true;
    }

    return { state, begin, isWaiting, brief, view, chase, topics, hear, tick, lapse, cut, arrive };
  }

  Object.assign(globalThis, { createWaiting, frictionLine: lineOf });
}

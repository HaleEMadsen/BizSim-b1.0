// Figures as weapons. Each month a few people in the building have a favourite number that
// doesn't show what they think it shows, and they'll use it in conversation. About every second
// quarter somebody uses one in the meeting, and the player is asked whether that settles it.
// Nothing ever says that the number is doubtful: noticing is the point. library/numbers.js has
// the figures. What somebody has been caught out on, they don't say again.
{
  const DEPTS = ["cfo", "coo", "sales", "hr"];
  const AGAIN = 6; // months before a figure may go round again

  function createNumbers({ state, roll, crew, boss, career, holder, headOf, finance = false, now, quarter, learnTerms }) {
    state.met ??= []; // ids that the player has had the truth about
    state.caught ??= []; // { id, m, who, name }
    const figure = (id) => NUMBERS.find((item) => item.id === id);

    /** Who is fond of what this month: [[id of a person, id of a figure]], one for each department. */
    let held = { m: -1, list: [] };
    function going(m = now()) {
      if (held.m === m) return held.list;
      const list = [];
      if (m > 1) for (const dept of DEPTS) {
        const d = roll(`figures-${m}-${dept}`);
        // Turn and turn about, so that the same one isn't heard two months running.
        const pool = NUMBERS.filter((item) => item.by.includes(dept));
        const order = roll(`figures-${dept}-${Math.floor(m / AGAIN)}`).shuffle(pool);
        const fresh = order.filter((item) => !state.met.includes(item.id));
        if (!fresh.length) continue;
        const item = fresh[m % fresh.length];
        const folk = crew.people.filter((p) => p !== boss && p.job.dept === dept && p.job.rank > 1 && !p.vacant);
        if (folk.length) list.push([d.pick(folk).id, item.id]);
      }
      held = { m, list };
      return list;
    }
    /** The figure somebody would use in an argument just now, or null. */
    function heldBy(p) {
      const found = going().find(([who]) => who === p.id);
      return found && !state.caught.some((x) => x.id === found[1] && x.who === p.id) && !state.met.includes(found[1]) ? figure(found[1]) : null;
    }

    /** The player put a finger on what was wrong with it. Returns the figure, the first time. */
    function caught(p) {
      const item = heldBy(p);
      if (!item) return null;
      state.caught.push({ id: item.id, m: now(), who: p.id, name: p.name });
      state.met.push(item.id);
      career.state.trust = Math.min(100, career.state.trust + 0.6);
      crew.learn(p, "They found the hole in a figure of yours, by asking the right question.", null, 0, false, 2);
      if (p.job.rank > 2) crew.learn(boss, `They asked ${p.name} a good question about a figure, and the figure didn't survive it.`, p);
      learnTerms(item.teach);
      if (state.caught.length === 1) career.moment(quarter(), "good", `${p.name} had a number, and you had a question. The question won.`);
      return item;
    }

    /** Somebody uses one in the quarterly meeting, and you're asked if that settles it. Changes the plan. */
    function weave(plan) {
      const d = roll(`figure-meeting-${plan.n}`);
      if (plan.n < 2 || plan.annual || !d.chance(0.5)) return plan;
      const speaker = (item) => (finance ? item.fin && holder(item.fin) : headOf(item.by.find((dept) => headOf(dept))));
      const fit = NUMBERS.filter((item) => { const p = speaker(item); return p && p !== boss && plan.present.includes(p.id) && !state.met.includes(item.id); });
      if (!fit.length) return plan;
      const item = d.pick(fit);
      const p = speaker(item);
      plan.lines.push({ who: p.id, text: item.text });
      plan.lines.push({ who: boss.id, text: d.pick(["Well. That sounds fairly final.", "There's a number for you. Does anybody want to argue with it?", "Hm. I'm tempted to say yes and go to lunch."]) });
      plan.question = { id: `figure:${item.id}`, by: boss.id, area: finance ? "conduct" : item.area, text: `You heard what ${p.first} said. Does that settle it?`, brief: `${p.name} (${p.job.title}) has just said, in front of everybody: "${item.text}" Does that settle it?`, looks: item.looks, ceo: item.ceo, figure: item.id };
      return plan;
    }
    /** It has been answered in a meeting, well or badly, and the boss has said what was wrong with it. */
    function answered(question) {
      const item = question.figure && figure(question.figure);
      if (!item || state.met.includes(item.id)) return;
      state.met.push(item.id);
      learnTerms(item.teach);
    }

    return { state, heldBy, caught, weave, answered, going, trophies: () => state.caught.map((x) => ({ ...x, text: figure(x.id).text, flaw: figure(x.id).flaw, ceo: figure(x.id).ceo })) };
  }

  globalThis.createNumbers = createNumbers;
}

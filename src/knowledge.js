// Who knows what about the company. A person knows their own job, their team's news, what was
// said to everyone, and whatever has reached them by gossip. They don't know the rest, and
// say so. Stories lose accuracy on the way. Small news is forgotten within the year.
{
  const KEPT = 9; // months before ordinary news is forgotten
  const deptOf = (p) => (p.job.dept === "lobby" ? "hr" : p.job.dept);

  /** `spare` is somebody the dramas leave alone, besides the CEO: whoever the player works for. */
  function createKnowledge({ crew, dice, saved = null, spare = null }) {
    const state = saved ?? { facts: [], next: 1, plots: [], used: [] };
    const { people } = crew;
    const head = (dept) => people.find((p) => p.job.rank === 3 && p.job.dept === dept);
    const ceo = people.find((p) => p.job.rank === 4);

    /** `text` is known at first hand to `knowers`. `garbled` is how it sounds third hand. A newer fact of the same `kind` puts the older out of mind. */
    function add({ m, text, garbled = null, knowers, secret = 0, about = [], keep = false, kind = null }) {
      if (!knowers.length) return null;
      const fact = { id: state.next++, m, text, garbled, secret, about, keep, kind, knowers: Object.fromEntries(knowers.map((p) => [p.id, [null, 0]])) };
      state.facts.push(fact);
      return fact;
    }

    /** Everyone a word stands for: "all", "heads", "dept:cfo", "team:Sales", "title:Controller". */
    function whoIs(word) {
      const [kind, name] = word.split(":");
      if (kind === "all") return people;
      if (kind === "heads") return people.filter((p) => p.job.rank >= 3);
      if (kind === "dept") return people.filter((p) => deptOf(p) === name);
      if (kind === "team") return people.filter((p) => p.job.team === name);
      if (kind === "title") return people.filter((p) => p.job.title === name);
      return [];
    }

    /** What each department can see for itself this month. */
    function routine(ledger, m, story) {
      const c = ledger.facts(m);
      const now = ledger.month(m);
      const direction = (a, b) => (a > b * 1.02 ? "up" : a < b * 0.98 ? "down" : "flat");
      const news = [
        ["dept:cfo", `Cash stands at about ${dollars(now.cash)}, and ${c.burn ? `we use up about ${dollars(c.burn)} a month` : "we're bringing in more than we spend"}.`],
        ["team:Accounting", `Customers owe us ${dollars(now.receivables)}. ${now.receivables > c.rev * 0.7 ? "Some of them are slow." : "Most of them pay on time."}`],
        ["dept:sales", `${now.customers.won} customers signed this month, and ${now.customers.lost} left. The pipeline is ${now.pipeline.cover} times what we need${now.pipeline.cover < 2.8 ? ", which worries people" : ""}.`],
        ["team:Marketing", `${now.pipeline.leads} leads this month. Sales says that they're the wrong ones. Sales always says so.`],
        ["team:Customer Success", `About ${now.tickets} tickets this month. The customers who leave mostly say ${dice.pick(["nothing at all", "that it's the price", "that nobody showed them how to use it", "that their own boss changed"])}.`],
        ["team:Engineering", dice.pick([`We were up ${now.uptime}% of the month.`, "Half the week went on mending old code again.", "The new release is nearly done. It's been nearly done for three weeks.", "Two of our best people want to rebuild the billing system from nothing."])],
        ["team:Product", dice.pick(["Three customers asked for the same thing in one week. That never happens.", "The thing we shipped last month is hardly used, and nobody wants to say so to the CEO.", "Sales has promised a feature that we haven't started."])],
        ["dept:hr", c.cutting ? "The company's getting smaller. HR has been told to say as little as possible until it's settled." : c.hiring ? "We're hiring, and it's taking about two months to fill each job." : "Hiring's quiet. The few jobs that open are filled from inside."],
        ["team:Legal", dice.pick(["Someone has signed something without showing Legal. Again.", "A customer's lawyer has been arguing about one comma for a week.", "The audit's coming, and three departments haven't sent their papers."])],
      ];
      for (const [word, text] of news) add({ m, text, kind: word, knowers: whoIs(word).filter((p) => p.job.rank < 4) });
      add({ m, text: `Everyone at the top knows the figures: revenue was ${dollars(c.rev)} last quarter, ${direction(c.rev, c.lastRev)} on the one before.`, kind: "results", knowers: whoIs("heads") });
      if (story) add({ m, text: `The CEO's biggest question at the moment is this: ${story}.`, knowers: whoIs("heads") });
    }

    /** People talk. Each fact may pass from anybody who knows it to somebody they're close to. */
    function spread() {
      for (const fact of state.facts) {
        const ease = [0.5, 0.42, 0.2, 0.08][fact.secret];
        for (const [id, [, hops]] of Object.entries(fact.knowers)) {
          const teller = people[id];
          if (hops > 3 || dice.random() > 0.55) continue;
          // Nobody spreads the story they're in.
          if (fact.about.includes(teller.id) && fact.secret) continue;
          for (const friend of crew.allies(teller)) {
            if (fact.about.includes(friend.id) && !fact.secret) continue; // nobody is told their own news
            if (fact.knowers[friend.id] || friend === ceo && fact.secret) continue;
            if (dice.random() < crew.indiscretion(teller, friend) * ease) fact.knowers[friend.id] = [teller.id, hops + 1];
          }
        }
      }
    }

    function forget(m) {
      state.facts = state.facts.filter((f) => f.keep || m - f.m < (f.secret ? KEPT * 2 : f.m === m ? 1 : 3));
    }

    /** What somebody might let slip, newest first: [{ text, from, hops, secret }]. */
    function known(p, most = 7) {
      const mine = state.facts.filter((f) => f.knowers[p.id]);
      return mine
        .filter((f) => !f.kind || !mine.some((g) => g.kind === f.kind && g.m > f.m))
        .map((f) => {
          const [from, hops] = f.knowers[p.id];
          return { id: f.id, m: f.m, text: hops > 1 && f.garbled ? f.garbled : f.text, from: from === null ? null : people[from].name, hops, secret: f.secret, own: f.about[0] === p.id };
        })
        .sort((a, b) => b.secret - a.secret || b.m - a.m)
        .slice(0, most);
    }

    /** Somebody has left: nothing they knew stays, and nobody new inherits it. */
    function vacate(p) {
      for (const f of state.facts) delete f.knowers[p.id];
      for (const plot of state.plots) if (Object.values(plot.cast).includes(p.id)) plot.over = true;
    }

    /** Somebody has moved to another desk, and takes along what they know. */
    function follow(from, to) {
      for (const f of state.facts) if (f.knowers[from.id]) f.knowers[to.id] = f.knowers[from.id];
    }

    // ---- the dramas

    const castOf = (plot) => Object.fromEntries(Object.entries(plot.cast).map(([role, id]) => [role, people[id]]));

    function begin(m) {
      const fresh = INTRIGUES.filter((i) => !state.used.includes(i.id));
      const busy = new Set(state.plots.filter((p) => !p.over).flatMap((p) => Object.values(p.cast)));
      for (const intrigue of dice.shuffle(fresh).slice(0, 4)) {
        const cast = intrigue.cast(crew, dice);
        if (!cast || Object.values(cast).some((p) => !p || p.job.rank === 4 || p === spare || p.vacant) || busy.has(cast.a.id)) continue;
        state.used.push(intrigue.id);
        state.plots.push({ id: intrigue.id, stage: 0, due: m, over: false, cast: Object.fromEntries(Object.entries(cast).map(([role, p]) => [role, p.id])), names: Object.fromEntries(Object.entries(cast).map(([role, p]) => [role, { name: p.name, first: p.first }])) });
        return;
      }
    }

    /** Move every drama on. Returns what the player hears of it: { mail, leaves, all }. */
    function plots(m, quarter) {
      const seen = [];
      const running = state.plots.filter((p) => !p.over).length;
      if (m > 2 && m < 56 && running < 2 && dice.chance(running ? 0.12 : 0.28)) begin(m);
      for (const plot of state.plots) {
        if (plot.over || plot.due > m) continue;
        const intrigue = INTRIGUES.find((i) => i.id === plot.id);
        const stage = intrigue.stages[plot.stage];
        const cast = castOf(plot);
        for (const [who, text, garbled] of stage.tell || []) {
          const knowers = cast[who] ? [cast[who]] : who === "team" ? people.filter((p) => p.job.team === cast.a.job.team && p !== cast.a && p !== cast.b) : who === "dept" ? people.filter((p) => deptOf(p) === deptOf(cast.a) && p !== cast.a) : whoIs(who);
          const open = who === "all";
          add({ m, text: text(cast), garbled: garbled?.(cast) ?? null, knowers, secret: open || who === "dept" ? 0 : intrigue.secret, about: [cast[who] ?? cast.a, cast.a].map((p) => p.id) });
        }
        const event = {};
        if (stage.mail) {
          const [subject, text, from] = stage.mail(cast);
          Object.assign(event, { mail: { subject, text, from: from === "hr" ? head("hr").id : cast[from].id } });
        }
        const [open] = (stage.tell || []).filter(([who]) => who === "all");
        if (open) event.open = { key: `${plot.id}-${plot.stage}`, text: open[1](cast), about: Object.values(plot.cast) };
        if (stage.leaves) event.leaves = cast[stage.leaves].id;
        if (event.mail || event.leaves !== undefined || event.open) seen.push(event);
        plot.stage++;
        const next = intrigue.stages[plot.stage];
        if (next) plot.due = m + next.after;
        else plot.over = true;
      }
      return seen;
    }

    /**
     * For the debrief: every drama so far, told from outside. `left` holds the ids of those who've
     * gone, since an older save doesn't say who sat at that desk when it happened.
     */
    function reveal(left = []) {
      return state.plots.filter((plot) => plot.stage && (plot.names || !Object.values(plot.cast).some((id) => left.includes(id)))).map((plot) => {
        const cast = plot.names ?? castOf(plot);
        const { stages } = INTRIGUES.find((i) => i.id === plot.id);
        const lines = stages.slice(0, plot.stage).flatMap((stage) => {
          const told = (stage.tell ?? []).map(([who, text]) => ({ who, text: text(cast) }));
          const outside = told.filter(({ text }) => !/\byou(r|rs|rself)?\b/i.test(text));
          const inside = outside.length ? [] : told.filter(({ who }) => cast[who]).slice(0, 1);
          return [...outside.map(({ text }) => text), ...inside.map(({ who, text }) => `What ${cast[who].name} knew: \u201c${text}\u201d`), ...(stage.leaves ? [`${cast[stage.leaves].name} left.`] : [])];
        });
        const end = !plot.over ? "It was still going on at the end." : plot.stage < stages.length ? "It went no further, because somebody in it left." : null;
        return { id: plot.id, names: [...new Set(Object.values(cast).slice(0, 2).map(({ name }) => name))], text: [...new Set(lines), ...(end ? [end] : [])].join(" ") };
      });
    }

    return { state, add, whoIs, routine, spread, forget, known, vacate, follow, plots, reveal, head, ceo };
  }

  globalThis.createKnowledge = createKnowledge;
}

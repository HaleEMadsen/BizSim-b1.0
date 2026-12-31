// Two things at the same hour. It's rare: at most once a year, and never in a month that has
// something bigger in it. The player chooses what to miss and how to say so, and whoever was
// stood up takes it in their own way. The cases are in library/friction.js.
{
  const MOST = 4; // in a career
  const APART = 9; // months
  const SCORES = [18, 46, 72, 94];

  function createClashes(state, { boss, crew, career, holder, person, pacing, roll, quarter, month, light, busy = () => false, journal = null }) {
    state.list ??= []; // { id, m, a, b, names, way, status }

    /** Is there one this month? */
    function openMonth(m) {
      const d = roll(`clash-${m}`);
      const last = state.list.at(-1)?.m ?? -APART;
      if (m < 4 || m > 58 || m - last < APART || state.list.length >= MOST || pacing.busy(m) || busy(m) || !d.chance(0.09)) return;
      const who = (title) => (title === "boss" ? boss : holder(title));
      const free = CLASHES.filter((c) => {
        const [a, b] = [who(c.a), who(c.b)];
        return !state.list.some((x) => x.id === c.id) && a && b && !a.vacant && !b.vacant && a !== b && (c.a === "boss" || a !== boss) && (c.b === "boss" || b !== boss);
      });
      if (!free.length) return;
      const c = d.pick(free);
      const [a, b] = [who(c.a), who(c.b)];
      state.list.push({ id: c.id, m, a: a.id, b: b.id, names: [a.name, b.name], way: null, status: "waiting" });
    }
    const pending = () => state.list.find((x) => x.status === "waiting" && x.m === month()) ?? null;

    /** Everything that a screen needs to show it. */
    function view(item) {
      const c = CLASHES.find((x) => x.id === item.id);
      const [a, b] = [person(item.a), person(item.b)];
      const fill = (text) => text.replaceAll("{a}", a.first).replaceAll("{b}", b.first).replaceAll("{boss}", boss.first);
      return { title: c.title, moved: Boolean(c.moved), a, b, notes: [fill(c.note.a), fill(c.note.b)], ways: c.ways.map(([text]) => fill(text)), fill, c };
    }

    function settle(item, n, own = null) {
      if (item.status !== "waiting") return null;
      const { c, a, b, fill } = view(item);
      const [, usual, forA, forB, came] = c.ways[n];
      const worth = own?.points ?? usual;
      Object.assign(item, { status: "over", way: n });
      let sore = null;
      for (const [p, change] of [[a, forA], [b, forB]]) {
        // Being stood up hurts the nervous and the prickly most, and the tidy remember it.
        const { neuroticism, agreeableness, conscientiousness } = p.traits;
        const skin = change < 0 ? Math.max(0.5, 1 + (neuroticism - 50) / 90 + (50 - agreeableness) / 110 + (conscientiousness - 50) / 160) : 1;
        crew.think(p, change * skin);
        if (change < -1 && p !== boss && (!sore || change < sore.change)) sore = { p, change };
      }
      const score = SCORES[worth];
      career.record({ key: `clash-${c.id}`, title: c.title, area: light ? "conduct" : "management", score, critical: 1, n: quarter(), size: 1 });
      const mood = sore && frictionLine(sore.p, STOOD_UP);
      const best = c.ways.find((way) => way[1] === 3)[0];
      journal?.note({ title: c.title, lines: [], seen: [`Two things at the same hour. ${a.name}: ${fill(c.note.a)} ${b.name}: ${fill(c.note.b)}`, `The player chose: ${own?.text ?? fill(c.ways[n][0])}`, `What came of it: ${own?.back ?? fill(came)}`] });
      return { score, after: own?.back ?? fill(came), sore: mood ? mood.replaceAll("{x}", sore.p.first) : null, lesson: c.lesson, best: worth === 3 ? null : fill(best) };
    }

    return { state, month: openMonth, pending, view, settle };
  }

  globalThis.createClashes = createClashes;
}

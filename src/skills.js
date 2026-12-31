// What the player is good at, where they're stuck, what shows it and what to read about it. It's
// all worked out from the record each time, so it holds for games begun before it existed. Marks
// are compared by first-year standards, or everybody would seem to get worse as more is expected.
{
  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const worth = (r) => r.plain ?? r.score;

  function skillsOf(run) {
    const done = run.career.state.results.filter((r) => !r.skipped);
    const work = run.finished().filter((w) => w.status === "done" && w.result);

    /** One verdict from marks in order: { word, early, lately }. */
    function verdict(marks) {
      if (marks.length < 3) return { word: "Too early to say", kind: "new", lately: Math.round(mean(marks)) };
      const few = Math.min(4, Math.floor(marks.length / 2));
      const [early, lately] = [mean(marks.slice(0, -few)), mean(marks.slice(-few))].map(Math.round);
      const change = lately - early;
      const [word, kind] = change >= 6 ? ["Improving", "up"] : change <= -8 ? ["Slipping", "down"] : lately >= 78 ? ["Strong", "up"] : lately < 65 ? ["Stuck", "down"] : ["Steady", "level"];
      return { word, kind, early, lately };
    }

    const areas = run.career.skills().filter((s) => s.count).map(({ area, name, count }) => {
      const list = done.filter((r) => r.area === area);
      const recent = list.slice(-4).sort((a, b) => worth(b) - worth(a));
      const better = run.state.work[recent.at(-1).key]?.result?.written?.better ?? "";
      return { area, name, count, ...verdict(list.map(worth)), best: recent.length > 1 ? recent[0] : null, worst: recent.at(-1), better: worth(recent.at(-1)) < 80 ? better : "" };
    });
    const order = { down: 0, up: 1, level: 2, new: 3 };
    areas.sort((a, b) => order[a.kind] - order[b.kind] || a.lately - b.lately);

    /** The three things that nearly every assignment asks for, whatever it's about. */
    const ways = [
      ["Getting the sums right", (w) => mean((w.result.parts ?? []).filter((p) => p.kind === "calc").map((p) => p.score * 100))],
      ["Choosing well", (w) => mean((w.result.parts ?? []).filter((p) => ["pick", "rank", "split", "spot"].includes(p.kind)).map((p) => p.score * 100))],
      ["Saying why", (w) => (w.answer?.text && w.result.written ? w.result.written.plain ?? w.result.written.score : null)],
    ].map(([name, get]) => ({ name, marks: work.map(get).filter((v) => v !== null && Number.isFinite(v)) })).filter((x) => x.marks.length).map((x) => ({ name: x.name, count: x.marks.length, ...verdict(x.marks) }));

    const lessons = Object.entries(run.recall.ideas).filter(([id]) => CONCEPTS[id]).map(([id, idea]) => {
      const missed = idea.met.filter((x) => !x.ok);
      const since = idea.met.slice(idea.met.lastIndexOf(missed.at(-1)) + 1);
      return { id, ...CONCEPTS[id], met: idea.met, missed, since, state: since.length ? (idea.open ? "once" : "learned") : "open" };
    });

    // What to read: whatever has been missed most and not got since, with Management, the exam
    // that comes first, ahead of the rest. The finance track isn't meant for the exams.
    const exams = run.state.track !== "cfo";
    const first = (x) => (exams && x.clep[0] === "Principles of Management" ? 1 : 0);
    const study = lessons.filter((x) => x.state === "open").sort((a, b) => first(b) - first(a) || b.missed.length - a.missed.length || a.missed.at(-1).score - b.missed.at(-1).score).slice(0, 3).map((x) => ({ name: x.name, why: x.missed, clep: exams ? x.clep : null, read: x.read }));

    return { areas, ways, lessons, study };
  }

  globalThis.skillsOf = skillsOf;
}

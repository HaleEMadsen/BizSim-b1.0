// Two conversations behind a closed door: the CEO asking, after a meeting, what the player saw
// in it, and the one that has been decided before the player sits down. Both use the stage.
{
  /** "Who was really running that?" Nothing is said about whether the answer's right. */
  async function playReading({ stage, run, lines, keep }) {
    const item = run.reading.pending();
    const { text, k } = run.reading.ask(item.k);
    await stage.line(run.boss.id, text, { wait: false });
    const heads = ["cfo", "coo", "sales", "hr"].map(run.headOf);
    const answer = await stage.ask({
      placeholder: "Who really held the power, who kept something back, and what makes you think so? Enter says it", most: 900,
      extra: make("details", {}, make("summary", {}, "Think back over the meeting"), lines.map((l) => make("p", {}, make("b", {}, `${run.person(l.who).name}: `), l.text))),
    });
    stage.ponder(run.boss.id);
    const { how } = await run.followup.weigh(run.boss.id, text, answer, { free: true });
    /** Which head they name, if any, as the answer to one of the two questions. */
    const named = async (about) => {
      const { id } = await run.own.take(answer, { what: `After a meeting, ${run.boss.first} asked the player: ${text}\nHere it matters only ${about}.`, ways: [{ id: "nobody", text: "Nobody in particular, or they don't say" }, ...heads.map((p) => ({ id: p.id, text: `${p.name}, ${p.job.title}` }))] });
      return id === "nobody" ? null : id;
    };
    const [lead, hid] = how === "answer" ? await Promise.all([named("whom they say really held the power"), named("whom they say was keeping something back")]) : [];
    const said = how === "answer" ? { lead, hid, text: answer } : { pass: true };
    const { say } = await run.reading.answer(k, said);
    keep();
    await stage.line(run.boss.id, say);
  }

  /** The door, held open. Resolves to what became of it: see leave() in run.js. */
  async function playParting({ stage, run, keep }) {
    const talk = run.sidelined.talk();
    for (const { who, text } of talk.lines) await stage.line(who, text);
    await stage.line(talk.present[1], "So. What do you say?", { wait: false });
    // What's in the notes isn't an answer, but nobody should forget that they've got them.
    const hint = talk.notes ? `You have ${talk.notes === 1 ? "a date" : `${talk.notes} dates`} written down.` : undefined;
    const text = await stage.ask({ placeholder: `${hint ? `${hint} ` : ""}What do you say? Enter says it` });
    stage.ponder(talk.present[1]);
    const own = await run.own.take(text, { what: talk.lines.map((l) => `${run.person(l.who).name}: ${l.text}`).join("\n"), ways: talk.choices.map(([id, words]) => ({ id, text: words })) });
    const out = run.leave(own.id);
    keep();
    for (const { who, text } of out.lines) await stage.line(who, text);
    return { ...out, signs: talk.signs };
  }

  /** What the signs had been, now that it doesn't matter. */
  const signsOf = (signs) => (signs.length ? make("ul", {}, signs.map((s) => make("li", {}, make("b", {}, `\u201c${s.subject}\u201d `), s.meant))) : make("p", {}, "There weren't any that you could have seen."));

  Object.assign(globalThis, { playReading, playParting, signsOf });
}

// Two conversations behind a closed door: the CEO asking, after a meeting, what the player saw
// in it, and the one that has been decided before the player sits down. Both use the stage.
{
  /** "Who was really running that?" Nothing is said about whether the answer's right. */
  async function playReading({ stage, run, lines, keep }) {
    const item = run.reading.pending();
    const { text, k } = run.reading.ask(item.k);
    await stage.line(run.boss.id, text, { wait: false });
    const heads = ["cfo", "coo", "sales", "hr"].map(run.headOf);
    const choose = (label) => {
      const select = make("select", {}, make("option", { value: "" }, "Choose"), make("option", { value: "nobody" }, "Nobody in particular"), heads.map((p) => make("option", { value: p.id }, `${p.name}, ${p.job.title}`)));
      return [make("label", {}, make("span", {}, label), select), select];
    };
    const [who, lead] = choose("Who really held the power?");
    const [what, hid] = choose("Who was keeping something back?");
    const why = make("textarea", { rows: 3, maxLength: 900, placeholder: "What did you see or hear that makes you think so?", "aria-label": "Your reasons" });
    const note = make("p", { className: "note", role: "status" });
    const id = (select) => (select.value === "nobody" ? null : Number(select.value));
    const said = await new Promise((resolve) => {
      stage.put(make("div", { className: "private" }, make("details", {}, make("summary", {}, "Think back over the meeting"), lines.map((l) => make("p", {}, make("b", {}, `${run.person(l.who).name}: `), l.text))), make("div", { className: "row" }, who, what), why, note,
        make("div", { className: "row" }, make("button", { type: "button", onclick: () => {
          if (!lead.value || !hid.value) return void (note.textContent = "They asked two things. 'Nobody' is an answer to either.");
          if (!why.value.trim()) return void (note.textContent = "They'll want to know what makes you think so."), why.focus();
          return resolve({ lead: id(lead), hid: id(hid), text: why.value.trim() });
        } }, "Say it"), make("button", { type: "button", onclick: () => resolve({ pass: true }) }, "I'd rather not say"))));
      lead.focus();
    });
    stage.ponder(run.boss.id);
    const { say } = await run.reading.answer(k, said);
    keep();
    await stage.line(run.boss.id, say);
  }

  /** The door, held open. Resolves to what became of it: see leave() in run.js. */
  async function playParting({ stage, run, keep }) {
    const talk = run.sidelined.talk();
    for (const { who, text } of talk.lines) await stage.line(who, text);
    await stage.line(talk.present[1], "So. What do you say?", { wait: false });
    const choice = await new Promise((resolve) => {
      stage.put(make("div", { className: "choices" }, talk.choices.map(([id, text]) => make("button", { type: "button", onclick: () => resolve(id) }, text))));
      stage.focus?.();
    });
    const out = run.leave(choice);
    keep();
    for (const { who, text } of out.lines) await stage.line(who, text);
    return { ...out, signs: talk.signs };
  }

  /** What the signs had been, now that it doesn't matter. */
  const signsOf = (signs) => (signs.length ? make("ul", {}, signs.map((s) => make("li", {}, make("b", {}, `\u201c${s.subject}\u201d `), s.meant))) : make("p", {}, "There weren't any that you could have seen."));

  Object.assign(globalThis, { playReading, playParting, signsOf });
}

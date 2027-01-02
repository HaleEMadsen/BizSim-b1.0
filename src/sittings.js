// Three things held sitting down: a meeting the player runs, a private word with the CEO, and
// the yearly review across the CEO's desk. What happens in them is decided elsewhere, in
// chairing.js, blindspot.js, sitdown.js and lessons.js. These are the screens.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createSittings({ root, show, hide, pressed, stage, portrait, effect }) {
    const grade = (score) => (score >= 65 ? "good" : score >= 42 ? "fair" : "poor");

    // ---- a meeting to run

    /** Pick what's on the agenda and who comes. Resolves to { items, people }, or null for not yet. */
    function prepare(run, item) {
      const c = run.chairing.choices(item);
      const boxes = (name, list, label) => list.map((x) => make("label", { className: "tick" }, make("input", { type: "checkbox", name, value: x.id ?? x, onchange: count }), label(x)));
      const things = boxes("item", c.items, (x) => make("span", {}, x.text));
      const folk = boxes("person", c.people, (id) => faceBadge(run, portrait, id));
      const chosen = (list) => list.map((l) => l.firstChild).filter((box) => box.checked).map((box) => box.value);
      const note = make("p", { className: "note", "aria-live": "polite" });
      const [row, pressing] = pressed("Open the meeting", "Not yet");
      const go = row.firstChild;
      function count() {
        const [i, p] = [chosen(things).length, chosen(folk).length];
        go.disabled = !(i >= 1 && i <= 4 && p >= 2 && p <= 6);
        note.textContent = `${i} on the agenda (1 to 4), ${p} invited (2 to 6). You have ${c.minutes} minutes.`;
      }
      show("card", make("article", { className: "planning" }, make("p", { className: "over" }, "Yours to run"), make("h2", {}, c.title), ...paragraphs(c.why),
        make("h3", {}, "On the agenda"), make("div", { className: "ticklist" }, things), make("h3", {}, "In the room"), make("div", { className: "ticklist folk" }, folk),
        note, row));
      count();
      things[0].firstChild.focus({ preventScroll: true });
      return pressing.then((n) => (n ? null : { items: chosen(things), people: chosen(folk).map(Number) }));
    }

    async function chair(run, item, keep) {
      const begun = Boolean(item.now);
      const chosen = begun ? { people: item.people.map(({ id }) => id) } : await prepare(run, item);
      if (!chosen) return hide();
      effect("door");
      effect("gather");
      const { line, ponder, ask } = stage(run, run.chairing.titleOf(item), chosen.people);
      const board = make("div", { className: "agenda", "aria-label": "The agenda" });
      root.querySelector(".wall").append(board);
      const draw = () => board.replaceChildren(make("b", {}, `${item.left} minutes left`), make("ol", {}, run.chairing.board(item).map((x) => make("li", { className: x.settled ? "ok" : x.on ? "on" : "" }, x.text, x.settled ? make("small", {}, x.settled.owner ? ` ${x.settled.owner}${x.settled.due ? "" : ", no date"}` : " Nobody's name on it") : null))));
      let now = begun ? await run.chairing.resume(item) : run.chairing.begin(item, chosen);
      draw();
      for (let turn = item.turns; ; turn++) {
        keep(); // what has been said has been said
        for (const [k, said] of now.lines.entries()) await line(said.who, said.text, { wait: k < now.lines.length - 1 || now.over });
        if (now.over) break;
        if (now.note) root.querySelector(".words").append(make("small", { className: "aside" }, now.note));
        const text = await ask({ placeholder: turn ? "What do you say? Enter says it" : "The room's waiting for you to begin. Enter says it", leave: turn ? "End the meeting" : null, most: 500 });
        if (text === null) break;
        ponder(now.lines.at(-1).who);
        now = await run.chairing.turn(item, text);
        draw();
      }
      const box = make("textarea", { rows: 6, maxLength: 700, placeholder: "Who does what, and by when. Or nothing, if you trust memories.", "aria-label": "Your note to those who were there" });
      const [send, sent] = pressed("Send it round", "Send nothing");
      show("card", make("article", {}, make("p", { className: "over" }, run.chairing.titleOf(item)), make("h2", {}, now.late ? "Time's up" : "They've gone back to work"),
        make("p", {}, now.late ? "Somebody else has the room, and is standing at the door with a cake. Do you want to write round to those who were there?" : "Do you want to write round to those who were there?"),
        make("ul", {}, run.chairing.board(item).map((x) => make("li", {}, `${x.text}: ${x.settled ? `decided${x.settled.owner ? `, ${x.settled.owner} has it` : ", though nobody in particular has it"}` : "not settled"}`))), box, send));
      box.focus();
      const out = run.chairing.finish(item, (await sent) ? "" : box.value);
      keep();
      const [end, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, run.chairing.titleOf(item)), make("h2", {}, "How you ran it"),
        make("div", { className: `mark ${grade(out.score)}` }, make("strong", {}, String(out.score)), make("span", {}, "Your meeting")),
        make("ul", { className: "ticks" }, out.parts.map((p) => make("li", { className: p.got >= p.of * 0.65 ? "ok" : "" }, p.text))),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), make("p", {}, out.lesson)),
        out.learned.length ? make("section", {}, make("h3", {}, "What went on in there"), make("ul", {}, out.learned.map((x) => make("li", {}, x)))) : null,
        make("p", { className: "note" }, "In a month or two, you'll hear what came of it. The Oracle (O) can go through what you said."), end));
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
      await done;
      hide();
    }

    // ---- a private word

    const REMARK = {
      mended: "It went in. Watch what they do now, and not what they say.", slow: "It didn't land. That needn't mean that it was wasted.", cold: "That went badly. Expect some cold weather, and be very punctual for a while.",
      wrong: "They didn't recognise themselves. Either it isn't so, or you've still to find the proof.", vague: "They couldn't tell what you meant. One sentence and one example would do it.",
    };
    async function word(run, keep) {
      const { boss, blindspot } = run;
      const [row, chosen] = pressed("Go in", "Think better of it");
      show("card", make("article", {}, make("p", { className: "over" }, "In private"), make("h2", {}, `A word with ${boss.first}`), faceBadge(run, portrait, boss.id),
        make("p", {}, "This is for telling the CEO something about how they lead. Say what you've seen, when you saw it, and why it matters. You get one go a quarter, and they may not thank you."),
        make("p", { className: "note" }, "For anything else, walk up and talk to them."), row));
      root.querySelector(".row button").focus();
      if (await chosen) return hide();
      effect("door");
      const { line, ask, ponder } = stage(run, `${boss.first}'s office, door shut`, [boss.id]);
      await line(boss.id, blindspot.opening(), { wait: false });
      const text = await ask({ placeholder: "What do you tell them? Enter says it", leave: "Never mind", most: 900 });
      if (text === null) return hide();
      ponder(boss.id);
      const out = await blindspot.tell(text, run.ask());
      keep();
      await line(boss.id, out.say);
      const [end, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, "In private"), make("h2", {}, "Outside the door again"), make("p", {}, REMARK[out.how]), end));
      root.querySelector(".row button").focus();
      await done;
      hide();
    }

    // ---- the yearly review

    /** Three rules, in the player's own words. */
    async function rules(run, year) {
      const before = run.lessons.latest();
      const final = run.last();
      const lines = [0, 1, 2].map((n) => make("input", { type: "text", maxLength: 160, value: before[n]?.text ?? "", placeholder: ["Something you did wrong once, and won't again", "Something that worked, and that you'd forget", "Something about people"][n], "aria-label": `Rule ${n + 1}` }));
      const [row, done] = pressed("Write them down");
      const button = row.firstChild;
      const check = () => (button.disabled = lines.some((l) => l.value.trim().length < 4));
      for (const l of lines) l.oninput = check;
      show("card", make("article", { className: "rules" }, make("p", { className: "over" }, `Year ${year}`), make("h2", {}, final ? "Three rules to take with you" : before.length ? "Your three rules, again" : "Three rules, in your own words"),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), make("p", {}, final ? `Last time. What ${run.pace.id === "quick" ? "has one year" : `have ${run.pace.span}`} taught you that you'd tell somebody on their first day?` : before.length ? "Keep them, mend them or throw them out. They're yours. But I'll read you whatever you leave there, a year from now." : "Write down three things that you've learnt this year, as rules for yourself. Make them rules that you could break. In a year I'll read them back to you, and we'll see.")),
        lines.map((l, n) => make("label", {}, `${n + 1}`, l)), row));
      check();
      lines[0].focus();
      await done;
      run.lessons.write(year, lines.map((l) => l.value));
    }

    async function review(run, keep) {
      const { boss, sitdown, blindspot } = run;
      const { n, stage: at } = sitdown.pending();
      if (at === "talk") {
        effect("door");
        const s = sitdown.script();
        const room = stage(run, `${boss.first}'s desk. Your review, year ${n / 4}`, [boss.id]);
        const { line, ask, ponder } = room;
        const about = `Their yearly review: ${s.goal}`;
        await line(boss.id, s.open);
        await line(boss.id, s.ask, { wait: false });
        const mine = await ask({ placeholder: "How do you think your year went? Enter says it" });
        ponder(boss.id);
        await hearOut(room, run, boss.id, (await sitdown.own(mine)).say, { about, log: [{ by: "you", text: mine }] });
        for (const text of s.lines) await line(boss.id, text);
        if (s.rules) await line(boss.id, s.rules);
        await line(boss.id, s.goal);
        let asked = null; // their own question, if they ended on one
        for (let turn = 0; turn < sitdown.most; turn++) {
          if (!turn) await line(boss.id, "That's my side of it. What do you say?", { wait: false });
          const text = await ask({ placeholder: "Argue, ask or agree. Enter says it", leave: turn ? "That's all" : "Nothing to add", nothing: !asked });
          if (text === null) break;
          ponder(boss.id);
          const [{ say: heard, over }, weighed] = await Promise.all([sitdown.reply(text), asked && run.followup.weigh(boss.id, asked, text)]);
          const say = weighed?.line ?? heard;
          asked = asksBack(say) ? say : null;
          if (over) await hearOut(room, run, boss.id, say, { about, log: [{ by: "you", text }] });
          else await line(boss.id, say, { wait: false });
          if (over) break;
        }
        // The one time in the year when it's asked for. Asking and wanting aren't the same.
        if (blindspot.mayAsk()) {
          await line(boss.id, "And is there anything that you'd like to tell me? About how I do this job.", { wait: false });
          const text = await ask({ placeholder: "It's a real question. It's also a risk. Enter says it", leave: "Nothing comes to mind", nothing: true, most: 900 });
          if (text !== null) {
            ponder(boss.id);
            await line(boss.id, (await blindspot.tell(text, run.ask())).say);
          }
        }
        sitdown.finish();
        keep();
      }
      await rules(run, n / 4);
      sitdown.leave();
      keep();
      hide();
    }

    return { chair, word, review };
  }

  globalThis.createSittings = createSittings;
}

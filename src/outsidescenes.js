// Two more scenes: somebody from outside, on the telephone or in the visitor's chair, and the
// half hour before the player goes home for good. What happens in them is decided in outside.js
// and exit.js.
{
  /** The tools come from scenes.js, which owns the page they're shown on. */
  function createOutsideScenes({ root, show, hide, pressed, stage, portrait, effect }) {
    const focus = () => {
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
    };
    const grade = (score) => (score >= 65 ? "good" : score >= 42 ? "fair" : "poor");

    /** The CEO on the telephone, or a visitor. */
    async function visit(run, item, keep) {
      const s = run.outside.scene(item);
      const call = s.kind === "call";
      const [row, inside] = pressed(call ? "Sit down and listen" : "Go in");
      show("card", make("article", {}, make("p", { className: "over" }, run.ledger.nameOf(run.state.month)), make("h2", {}, s.title), call ? null : faceBadge(run, portrait, s.visitor.id), make("p", {}, s.place), row));
      focus();
      await inside;
      effect(call ? "paper" : "door");
      const { line, ponder, ask } = stage(run, call ? "One end of a telephone call" : `${run.boss.first}'s office`, s.present);
      for (const { who, text } of s.lines) await line(who, text);
      await line(s.ask.who, s.ask.text, { wait: false });
      let given;
      if (s.ways) {
        const text = await ask({ placeholder: "What did you make of it? Enter says it" });
        ponder(s.ask.who);
        const own = await run.own.take(text, { what: `${s.title}. The player listened to one end of a telephone call: ${s.lines.map((l) => l.text).join(" ")}\nThen ${run.boss.first} asked: ${s.ask.text}`, ways: s.ways, back: "one or two short sentences to the player on what they heard rightly and what they missed" });
        given = { pick: own.id, own };
      } else {
        given = { text: await ask({ placeholder: "They're all looking at you. Enter says it", most: 500 }) };
        ponder(s.ask.who);
        const { line: noticed } = await run.followup.weigh(s.ask.who, s.ask.text, given.text);
        if (noticed) await line(s.ask.who, noticed);
        ponder(s.ask.who);
      }
      const out = await run.outside.answer(item, given);
      keep();
      const [end, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, s.title), make("h2", {}, call ? `${run.boss.first} puts the phone down` : "Once the door has closed"),
        make("div", { className: `mark ${grade(out.score)}` }, make("strong", {}, String(Math.round(out.score))), make("span", {}, out.silent ? "You said nothing" : call ? "What you heard" : "What you said")),
        out.given ? make("div", { className: `part ${out.right ? "wrong" : "right"}` }, make("b", {}, out.given), make("p", {}, out.why), out.right ? make("p", {}, `What it was: ${out.right}. ${out.rightWhy}`) : null) : null,
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), out.remark ? make("p", {}, out.remark) : null, make("p", {}, out.ceo)),
        out.better ? make("p", {}, make("b", {}, "To improve: "), out.better) : null,
        out.terms.length ? make("section", { className: "terms-new" }, make("h3", {}, "Words worth keeping"), make("dl", {}, out.terms.flatMap((term) => [make("dt", {}, term), make("dd", {}, GLOSSARY[term])]))) : null,
        end));
      focus();
      await done;
      hide();
    }

    /** Three questions, and a letter to take along. */
    async function leaving(run, keep) {
      const { exit, boss } = run;
      const h = exit.asker();
      exit.begin();
      const [row, inside] = pressed("Go and sit down");
      show("card", make("article", {}, make("p", { className: "over" }, "Your last afternoon"), make("h2", {}, "Before you go"), faceBadge(run, portrait, h.id),
        make("p", {}, `${run.pace.anniversary} to the day. Your desk's empty, apart from the ring that a mug has left. ${h.name} has booked the small room for half an hour, with a form, a pen, and a box of tissues that's been moved to where one can't miss it.`),
        make("p", {}, "It's three questions. Everybody who leaves gets them, and hardly anyone answers the third."), row));
      focus();
      await inside;
      effect("door");
      const { line, ask, put, ponder } = stage(run, "The small meeting room", [h.id]);
      for (const q of exit.questions()) {
        await line(h.id, q.text, { wait: false });
        let given = null;
        if (q.who) {
          const id = await new Promise((resolve) => {
            const to = make("select", { "aria-label": "Whom do you name?" }, q.who.map(([value, label]) => make("option", { value }, label)));
            put(make("div", { className: "row" }, q.who.length ? to : null, q.who.length ? make("button", { type: "button", onclick: () => resolve(Number(to.value)) }, "Say the name") : null, make("button", { type: "button", onclick: () => resolve(null) }, q.none)));
            root.focus();
          });
          given = id;
        } else given = (await ask({ placeholder: "One thing. Enter says it", most: 700, nothing: true })) ?? "";
        const back = exit.answer(q.id, given);
        keep();
        await line(h.id, back);
      }
      await line(h.id, `That's all of it. ${boss.first} has a letter for you. I've been told not to say that it took all morning.`);
      ponder(h.id);
      const letter = await exit.reference();
      exit.finish();
      keep();
      const [end, done] = pressed("Put it in your bag");
      show("card", make("article", {}, make("p", { className: "over" }, `From ${boss.name}`), make("h2", {}, "Your reference"), make("div", { className: "letter" }, ...paragraphs(letter.text)), make("p", { className: "note" }, "It isn't sealed. You're allowed to read it, and everybody does."), end));
      effect("paper");
      focus();
      await done;
      hide();
    }

    /** For the verdict page: the letter again, with what it says to somebody who reads a hundred. */
    function reference(run) {
      const r = run.exit.report();
      if (!r) return null;
      const { change, thanks, tell, came } = r.answers;
      return [
        make("section", {}, make("h2", {}, "Your reference"), make("div", { className: "letter" }, ...paragraphs(r.text)), make("h3", {}, "What it says to somebody who reads a hundred of them"), make("p", {}, r.means)),
        change || thanks || tell ? make("section", {}, make("h2", {}, "On your way out"),
          change ? make("p", {}, `You were asked what you'd have changed, and said: \u201c${change}\u201d`) : null,
          thanks ? make("p", {}, `You named ${thanks.name}, ${thanks.title}, as the one who made a difference. ${thanks.first} was told that afternoon, and went for a walk round the building.`) : null,
          tell ? make("p", {}, `You said that they should have a look at how ${tell.name} goes about things. ${came}`) : make("p", {}, "Asked if there was anything that they ought to know, you said no.")) : null,
      ];
    }

    const HOW = { well: "It worked", partly: "Half of it worked", badly: "It didn't work" };
    /** For the verdict page: the advice that was taken, and whatever came of it. */
    function advice(run) {
      const all = run.aftermath.all();
      if (!all.length) return null;
      const lucky = all.filter((x) => x.how === "well" && !x.sound).length;
      const unlucky = all.filter((x) => x.how === "badly" && x.sound).length;
      return make("section", {}, make("h2", {}, "What became of your advice"),
        make("p", {}, `${run.boss.first} acted on ${all.length === 1 ? "one thing" : `${all.length} things`} that you'd handed in.${lucky ? ` ${lucky === 1 ? "One was a weak decision that turned" : `${lucky} were weak decisions that turned`} out well. Be careful what you learn from that.` : ""}${unlucky ? ` ${unlucky === 1 ? "One was a sound decision that turned" : `${unlucky} were sound decisions that turned`} out badly. You'd do the same again.` : ""}`),
        all.map((x) => make("div", { className: `part ${{ well: "right", partly: "nearly", badly: "wrong" }[x.how]}` }, make("b", {}, x.title), make("small", {}, ` ${HOW[x.how]}. ${x.sound ? "Sound" : "Weak"} on the day.`), make("p", {}, x.lesson))));
    }

    /** For the verdict page: what everybody upstairs had been after all along. */
    function motives(run) {
      const all = run.ambitions.reveal();
      if (!all.length) return null;
      return make("section", {}, make("h2", {}, "What they were really after"), make("p", {}, "Nobody told you at the time. You'd have had to ask."),
        all.map((x) => make("div", { className: `part ${x.right ? "right" : ""}` }, make("b", {}, `${x.name}, ${x.title}`), make("small", {}, ` ${x.label}`), make("p", {}, x.truth), make("p", {}, `${x.guessed} ${x.end}${x.used ? ` ${x.used}` : ""}`), make("p", { className: "note" }, x.lesson))));
    }

    return { visit, leaving, reference, advice, motives };
  }

  globalThis.createOutsideScenes = createOutsideScenes;
}

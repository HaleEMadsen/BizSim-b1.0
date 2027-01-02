// The parts of the game that aren't walking about: the turn of the month, the meetings, the
// CEO's note at the end of a quarter, and the final verdict. Each fills the screen, and gives
// it back with a promise that settles when the player moves on.
{
  function createScenes({ root, portrait, look, speech, effect, strain = () => {} }) {
    let onKey = null;

    root.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (onKey) onKey(e);
    });

    function show(className, ...nodes) {
      root.className = className;
      root.replaceChildren(...nodes.flat().filter(Boolean));
      root.hidden = false;
      root.scrollTop = 0;
      onKey = null;
      if (className === "card") strain(false); // it's over, or it hasn't begun
    }
    const hide = () => {
      root.hidden = true;
      root.replaceChildren();
      onKey = null;
      strain(false);
      speech?.quiet();
    };
    /** A button, and a promise for when it's pressed. */
    function pressed(...labels) {
      let press;
      const done = new Promise((resolve) => (press = resolve));
      return [make("div", { className: "row" }, labels.map((label, n) => make("button", { type: "button", onclick: () => press(n) }, label))), done];
    }
    const stage = (run, title, present, kind = present.length > 2 ? "table" : present.length === 1 && present[0] === run.boss.id ? "office" : "small") => {
      const room = createStage({ root, show, keys: (handler) => (onKey = handler), person: run.person, look, speech, title, present, kind });
      if (kind === "table") strain(true); // a full table makes anybody sit up
      return room;
    };
    /** Bad news, or a conversation that nobody wants: the sound of it, and quieter music until it's over. */
    const tense = (room) => {
      effect("dread");
      strain(true);
      return room;
    };
    const quarterName = (n) => `Year ${Math.ceil(n / 4)}, quarter ${((n - 1) % 4) + 1}`;

    const sittings = createSittings({ root, show, hide, pressed, stage, portrait, effect });
    const finance = createFinanceScenes({ root, show, hide, pressed, stage, tense, portrait, effect });
    const unplanned = createUnplannedScenes({ root, show, hide, pressed, stage, portrait, effect });
    const { reference, advice, motives, ...outside } = createOutsideScenes({ root, show, hide, pressed, stage, portrait, effect });

    const clash = createClashScene({ root, show, hide, pressed, portrait, effect });

    /** A new month: the date, the news, and who has come and gone. */
    async function month(run, change) {
      const work = run.open().filter((w) => w.given === change.month);
      const [row, done] = pressed(change.month === 1 ? "Get to work" : "Start the month");
      show("card", make("article", {},
        make("p", { className: "over" }, `${run.state.firm} · ${quarterName(change.quarter)}`), make("h2", {}, change.name),
        change.news.length ? make("section", {}, make("h3", {}, "In the papers"), change.news.map((e) => make("p", {}, make("b", {}, `${e.title}. `), e.text))) : null,
        change.departures.length || change.joined || change.occasion || change.started?.length ? make("section", {}, make("h3", {}, "In the office"), change.departures.map((d) => make("p", {}, d.words ?? `${d.name} (${d.title}) has left. ${d.successor} has the desk now.`)), (change.started ?? []).map((p) => make("p", {}, `${p.name} starts today as ${p.title}. The desk had been empty.`)), change.joined ? make("p", {}, `${run.analyst.me().name} starts today, as your analyst.`) : null, change.occasion ? make("p", {}, `${change.occasion}.`) : null) : null,
        make("section", {}, make("h3", {}, "On your desk"), work.length || change.hard?.length ? make("ul", {}, work.map((w) => make("li", {}, w.title)), (change.hard ?? []).map((title) => make("li", {}, title.endsWith("to run") || title.startsWith("One-on-one") ? title : `${title}, in person`))) : make("p", {}, "Nothing new. Finish what you've got.")), row));
      root.querySelector("button").focus();
      effect(change.month === 1 ? "paper" : "month");
      await done;
      hide();
    }

    /** A negotiation, from sitting down to somebody getting up. `table` comes from run.parley. */
    async function haggle(run, table, { keep, practice }) {
      effect("door");
      await playHaggle({ stage: stage(run, `${table.kase.title}${practice ? ", for practice" : ""}`, [table.them.id]), table, keep, effect, practice });
      hide();
    }

    /** The CEO keeps the player back after a meeting. The meeting is planned again, so it reads the same. */
    async function reading(run, keep) {
      effect("door");
      await playReading({ stage: stage(run, "After the meeting", [run.boss.id]), run, lines: run.meeting().lines, keep });
      hide();
    }

    /** A conversation that was decided beforehand. Resolves to whether the player is still employed. */
    async function parting(run, keep) {
      const [row, inside] = pressed("Go in");
      show("card", make("article", {}, make("p", { className: "over" }, run.ledger.nameOf(run.state.month)), make("h2", {}, "Have you got a minute?"), make("p", {}, `It's in the diary for ten past nine, with no subject. When you get there, ${run.headOf("hr").name} is sitting next to ${run.boss.first}, and there's a folder on the table.`), row));
      root.querySelector("button").focus();
      await inside;
      effect("door");
      const out = await playParting({ stage: tense(stage(run, "The small meeting room", run.sidelined.talk().present)), run, keep });
      const [end, done] = pressed(out.over ? "Clear your desk" : "Back to your desk");
      show("card", make("article", {}, make("p", { className: "over" }, out.over ? "By mutual consent" : "You're staying"), make("h2", {}, out.over ? "Out by Friday" : "For now"),
        out.over ? make("p", {}, `${out.terms.text} ${out.reason}`) : make("p", {}, "It's rare. It worked because there were dates, or friends, or work that spoke for you, and because you stayed calm. Now it has to go on working."),
        make("h3", {}, "What the signs had been"), signsOf(out.signs), make("p", { className: "note" }, "One of these means nothing. It happens to everybody. It's when they come one after another, and always from the same direction, that somebody has made up their mind."), end));
      root.querySelector("button").focus({ preventScroll: true });
      root.scrollTop = 0;
      await done;
      hide();
      return !out.over;
    }

    // ---- the meeting

    async function meeting(run, keep) {
      const plan = run.meeting();
      const room = stage(run, plan.title, plan.present);
      const { line, ponder, ask, put, mic, space } = room;

      effect("door");
      effect("gather");
      for (const { who, text } of plan.lines) await line(who, text);
      await line(plan.chair ?? run.boss.id, "Before we finish: does anybody have a question?", { wait: false });
      for (let asked = 0; asked < 2; asked++) {
        const wanted = await new Promise((resolve) => {
          const box = make("input", { type: "text", maxLength: 300, enterKeyHint: "send", placeholder: asked ? "Another question, if you have one. Enter asks it" : "Your question. Enter asks it", "aria-label": "Your question" });
          const to = make("select", { "aria-label": "Whom to ask" }, plan.present.map((id) => make("option", { value: id }, `${run.person(id).name}, ${run.person(id).job.title}`)));
          const done = (it) => {
            speech.cancel();
            resolve(it && saysNo(it.text) ? null : it);
          };
          const form = make("form", { className: "row", onsubmit: (e) => { e.preventDefault(); if (box.value.trim()) done({ id: Number(to.value), text: box.value.trim().slice(0, 700) }); } }, to, box, make("button", { type: "button", className: "plain", onclick: () => done(null) }, asked ? "No more questions" : "No questions"));
          const it = mic(box, { send: () => form.requestSubmit() });
          put(it.node, form);
          space(it);
          it.focus();
        });
        if (!wanted) break;
        ponder(wanted.id);
        const { say } = await run.question(plan, wanted.id, wanted.text);
        await hearOut(room, run, wanted.id, say, { about: plan.title, log: [{ by: "you", text: wanted.text }], stay: !asked });
      }
      const { question } = plan;
      await line(question.by, `${question.by === run.boss.id ? "And you, at the end of the table." : "I'd like to hear from the apprentice."} ${question.text}`, { wait: false });
      effect("heart");
      const answer = await ask({ placeholder: "Everyone's looking at you. Enter says it", most: 900 });
      ponder(question.by);
      const [result, { line: noticed }] = await Promise.all([run.speak(plan, answer), run.followup.weigh(question.by, question.brief ?? question.text, answer)]);
      keep();
      await hearOut(room, run, question.by, noticed ?? result.reaction, { about: `${plan.title}. You asked: ${question.text}`, log: [{ by: "you", text: answer }] });
      const [row, done] = pressed("Leave the room");
      show("card", make("article", {}, make("p", { className: "over" }, plan.title), make("h2", {}, "On the way out"), make("div", { className: `mark ${result.score >= 65 ? "good" : result.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(Math.round(result.score))), make("span", {}, result.silent ? "You said nothing" : "Your answer")),
        twoThings(result.silent ? { keep: "", fix: "Say one thing next time, however small. Silence is remembered." } : takeaway({ written: result })), make("h3", {}, "What they were after"), make("p", {}, result.ceo),
        plan.board ? make("section", {}, make("h3", {}, plan.board.hits === 3 ? "They asked all three that you'd prepared" : `Of the board's three questions, you'd prepared ${plan.board.hits || "none"}`), make("ul", { className: "ticks" }, plan.board.asked.map((q) => make("li", { className: q.ready ? "ok" : "" }, q.text))), plan.board.hits && !plan.board.used ? make("p", {}, `${run.boss.first} looked at your notes, and put them away again.`) : null) : null, row));
      root.querySelector("button").focus();
      await done;
    }

    // ---- a presentation: see speaking.js

    async function present(run, item, how) {
      effect("door");
      if (!how.rehearse) effect("gather");
      await playPodium({ stage: stage(run, how.rehearse ? "The conference room, empty" : run.podium.titleOf(item), how.rehearse ? [(run.analyst.me() ?? run.headOf("coo")).id] : run.podium.audience(), "talk"), run, item, ...how, speech, effect });
      hide();
    }

    // ---- a hard conversation

    /** Sit in on one, or hold it. Settles when the player leaves the room. */
    async function hard(run, item, keep) {
      const b = run.hard.brief(item);
      const lead = b.role === "lead";
      const first = run.person(b.who).first;
      const begun = run.hard.begun(item);
      const [row, chosen] = pressed(begun ? "Go back in" : lead ? "Ask them in" : "Go in", "Not yet");
      show("card", make("article", {}, make("p", { className: "over" }, lead ? "Yours to do" : "Sitting in"), make("h2", {}, b.title), faceBadge(run, portrait, b.who),
        make("h3", {}, "What's been decided"), make("p", {}, b.decided), make("h3", {}, "What you know"), make("ul", {}, b.facts.map((x) => make("li", {}, x))),
        lead ? make("section", {}, make("h3", {}, "Your limits"), make("p", {}, b.bounds), make("p", { className: "note" }, `You speak first. You can say up to ${b.most} things, and stop whenever it's done.`)) : make("p", { className: "note" }, `You're there to watch ${run.person(b.by).first} do it. Say nothing unless somebody turns to you.`), row));
      root.querySelector(".row button").focus();
      if ((await chosen) === 1) return hide();
      effect("door");
      const { line, ponder, ask } = tense(stage(run, b.title, b.present));
      let out;
      if (lead) {
        if (begun) ponder(b.who);
        let now = begun ? await run.hard.resume(item) : run.hard.begin(item);
        for (let turn = begun ? 1 : 0; ; turn++) {
          keep(); // what has been said has been said
          await line(b.who, now.text, { wait: Boolean(now.done) });
          if (now.done) break;
          const text = await ask({ placeholder: turn ? "What do you say? Enter says it" : "It's yours. Enter says it", leave: turn ? (b.outside ? "End the call" : "End it there") : null });
          if (text === null) break;
          ponder(b.who);
          now = await run.hard.reply(item, text);
        }
        ponder(run.boss.id);
        out = await run.hard.close(item);
      } else {
        ponder(b.by);
        const scene = await run.hard.watch(item);
        for (const { who, text } of scene.before) await line(who, text);
        await line(scene.cue.who, scene.cue.text, { wait: false });
        const text = await ask({ placeholder: "They're looking at you. Enter says it", most: 400 });
        ponder(b.who);
        const [ended, { line: noticed }] = await Promise.all([run.hard.aside(item, text), run.followup.weigh(scene.cue.who, scene.cue.text, text)]);
        out = ended;
        if (noticed) await line(scene.cue.who, noticed);
        for (const { who, text: words } of out.after) await line(who, words);
      }
      keep();
      const [end, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, b.title), make("h2", {}, "Afterwards"),
        make("div", { className: `mark ${out.score >= 65 ? "good" : out.score >= 42 ? "fair" : "poor"}` }, make("strong", {}, String(out.score)), make("span", {}, lead ? "How you handled it" : out.silent ? "You said nothing" : "What you said")), twoThings(takeaway({ written: out })),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), out.remark ? make("p", {}, out.remark) : null, out.slips.map((x) => make("p", {}, x)), make("p", {}, out.lesson)),
        make("h3", {}, lead ? "How an old hand would have done it" : `What ${run.person(b.by).first} did, and why`), make("ul", {}, out.craft.map((x) => make("li", {}, x))),
        make("h3", {}, `When somebody takes it the way ${first} did`), make("p", {}, out.temper), out.next ? make("p", {}, out.next) : null,
        make("p", { className: "note" }, "The Oracle (O) can go through what was said, line by line."), end));
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
      await done;
      hide();
    }

    // ---- trouble

    /** Something happens before the month has properly begun, and it may matter later, or never. */
    async function moment(run, item, keep, google) {
      const s = run.trouble.scene(item);
      const p = run.person(s.who);
      const { line, ask, ponder } = tense(stage(run, s.place.charAt(0).toUpperCase() + s.place.slice(1), [s.who]));
      for (const text of s.lines.slice(0, -1)) await line(s.who, text);
      await line(s.who, s.lines.at(-1), { wait: false });
      let ended;
      if (s.ways) {
        const text = await ask({ placeholder: "What do you say, or do? Enter says it", most: 400 });
        ponder(s.who);
        const own = await run.own.take(text, { what: `${s.title}. ${s.seen}\n${p.name} (${p.job.title}) says: ${s.lines.join(" ")}`, ways: s.ways.map(([id, label]) => ({ id, text: label })), back: `how ${p.first} takes it, told to the player as \u201cyou\u201d: one or two short sentences, with nothing about what may follow later` });
        ended = run.trouble.answer(item, { way: own.id, text: own.text, back: own.back });
      } else ended = run.trouble.answer(item, { text: await ask({ most: 400 }) });
      keep();
      await new Promise((resolve) => {
        const box = noteBox({ run, google, who: s.who, event: run.trouble.list.indexOf(item), place: s.place, keep, leave: "Leave it", then: resolve });
        show("card", make("article", {}, make("p", { className: "over" }, run.ledger.nameOf(run.state.month)), make("h2", {}, s.title), faceBadge(run, portrait, s.who), make("p", {}, s.seen), s.lines.map((text) => make("blockquote", {}, make("p", {}, text), make("footer", {}, p.name))), item.said ? make("blockquote", {}, make("p", {}, item.said), make("footer", {}, "You")) : null, make("p", {}, ended), make("h3", {}, "Put it in writing?"), box));
        root.scrollTop = 0;
      });
      hide();
    }

    /** The lawyer, a box of tissues, and whatever the player has on paper. */
    async function counsel(run, item, keep, google) {
      const file = run.trouble.file(item);
      const lawyer = run.trouble.interview(item);
      const [row, chosen] = pressed("Go in", "Not yet");
      show("card", make("article", {}, make("p", { className: "over" }, "Your side of it"), make("h2", {}, lawyer.title), faceBadge(run, portrait, lawyer.who), make("p", {}, lawyer.charge), make("h3", {}, "What you're bringing"),
        file.length ? file.map((note) => noteCard(run, note)) : make("p", {}, "Nothing. You've got no note about it, and no email."), make("p", { className: "note" }, "Four questions. Answer what's asked."), row));
      root.querySelector(".row button").focus();
      if ((await chosen) === 1) return hide();
      effect("door");
      const { line, ponder, ask } = tense(stage(run, lawyer.title, lawyer.present));
      ponder(lawyer.who);
      const docs = file.some((note) => note.doc) ? await readNotes(google, file) : {};
      const { questions } = run.trouble.interview(item, docs);
      const answers = [];
      for (const text of questions) {
        await line(lawyer.who, text, { wait: false });
        answers.push(await ask({ placeholder: "Your answer. Enter says it", most: 700 }));
      }
      ponder(lawyer.who);
      const out = await run.trouble.rule(item, answers, docs);
      keep();
      const [end, done] = pressed("Back to work");
      show("card", make("article", {}, make("p", { className: "over" }, lawyer.title), make("h2", {}, { cleared: "There's nothing in it", open: "Not proved, either way", against: "Found against you" }[out.outcome]),
        make("section", { className: "brief" }, faceBadge(run, portrait, lawyer.who), make("p", {}, out.text), out.remark ? make("p", {}, out.remark) : null), out.witness ? make("p", {}, out.witness) : null,
        out.better ? make("p", {}, make("b", {}, "To improve: "), out.better) : null, out.lessons.length ? make("section", {}, make("h3", {}, "For next time"), make("ul", {}, out.lessons.map((x) => make("li", {}, x)))) : null, end));
      root.querySelector(".row button").focus({ preventScroll: true });
      root.scrollTop = 0;
      await done;
      hide();
    }

    /** While the CEO writes. */
    function writing(run, text) {
      show("card", make("article", { className: "waiting" }, make("div", { className: "speaker" }, Object.assign(portrait(run.boss), {})), make("p", { className: "thinking" }, text)));
      root.querySelector(".face").classList.add("pondering");
    }

    /** The quarter's reckoning: the note, the yearly review, a promotion or a warning. */
    async function quarter(run, words) {
      const { review, promotion, warning } = words;
      const q = run.ledger.quarter(words.n);
      const [row, done] = pressed(words.fired ? "Clear your desk" : run.last() ? "Hear the verdict" : "On to the next quarter");
      const before = run.career.state.trail.at(-2);
      const tile = (label, value, note) => make("div", {}, make("small", {}, label), make("b", {}, value), note ? make("small", {}, note) : null);
      const moved = before ? words.average - before.average : 0;
      show("card", make("article", {},
        make("p", { className: "over" }, quarterName(words.n)), make("h2", {}, promotion ? `Promoted: ${promotion.title}` : warning ? "A formal warning" : words.fired ? "You're fired" : review ? `Your review, year ${words.n / 4}` : `A note from the ${run.ceo.job}`),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), ...paragraphs(words.note)),
        make("div", { className: "tiles" }, tile("Your average", words.done ? String(words.average) : "Nothing handed in", moved ? `${moved > 0 ? "+" : "\u2212"}${Math.abs(moved)} on last quarter` : ""), tile("Handed in", `${words.done} of ${words.done + words.skipped}`), tile("Company revenue", dollars(q.revenue), `${q.revenue >= q.budget ? "+" : "\u2212"}${percent(Math.abs(q.revenue / q.budget - 1), 1)} on budget`), tile("Net result", dollars(q.net))),
        review ? make("section", { className: "review" }, make("h3", {}, review.overall), make("p", {}, review.summary), make("h4", {}, "What you do well"), make("ul", {}, review.strengths.map((x) => make("li", {}, x))), make("h4", {}, "What to work on"), make("ul", {}, review.improve.map((x) => make("li", {}, x))), make("h4", {}, "With people"), make("p", {}, review.people), review.voices.map((v) => make("blockquote", {}, make("p", {}, v.say), make("footer", {}, `${v.name}, ${v.title}`))), make("h4", {}, "For next year"), make("p", {}, review.goal)) : null, row));
      root.querySelector(".row button").focus({ preventScroll: true });
      effect(promotion ? "promotion" : warning || words.fired ? "dread" : "quarter");
      await done;
      hide();
    }

    // ---- the verdict

    function bars(list) {
      return make("div", { className: "bars" }, list.map(([name, value, note]) => make("div", {}, make("span", {}, name), make("i", {}, make("b", { style: `width:${value}%` })), make("strong", {}, String(value)), make("small", {}, note ?? ""))));
    }
    const label = (n) => `Y${Math.ceil(n / 4)}Q${((n - 1) % 4) + 1}`;

    async function verdict(run, { data: d, words, epilogue }, earlier = [], replay = null, debrief = null) {
      const file = debrief && openFile(run);
      const closed = Math.min(20, run.books.closed || Math.floor(run.state.month / 3) || 0);
      const quarters = Array.from({ length: run.state.phase === "over" ? 20 : closed }, (_, k) => run.ledger.quarter(k + 1));
      const [row, done] = pressed("Play again", "Keep this, and go to the title screen");
      const stories = run.finished().filter((w) => w.kind === "story");
      const LABEL = { real: "This happened.", inferred: "Read between the lines of the filings.", invented: "Made up, to teach something." };
      const tiles = [
        ["Average mark", `${d.average}`], ["Handed in", String(d.done)], ["Never handed in", String(d.skipped)],
        d.sums && ["Sums right", `${d.sums.right}%`], d.choices && ["Choices", `${d.choices.right}%`], d.writing !== null && ["Reasoning", String(d.writing)],
        d.surely?.count && ["Sure, and right", `${d.surely.said}% / ${d.surely.right}%`], d.surprises.count && ["Against the clock", String(d.surprises.average)], d.meetings.count && ["In meetings", String(d.meetings.average)], ["Asked around on", `${d.asked} jobs`], ["Terms met", String(d.terms)], run.trail.promises.length && ["Promises kept", `${run.trail.tally().kept} of ${run.trail.tally().kept + run.trail.tally().broken}`],
      ].filter(Boolean);
      show("verdict", make("article", {},
        make("p", { className: "over" }, d.parting ? "Eight in the morning, a cardboard box" : d.fired ? "How it ended" : d.resigned ? "Your letter of resignation is on the desk" : `${run.pace.sentence} later`), make("h1", {}, d.rank),
        make("p", { className: "lead" }, `${d.title}. ${d.meaning}`),
        make("section", { className: "brief" }, faceBadge(run, portrait, run.boss.id), ...paragraphs(words.letter), words.pattern ? make("p", {}, words.pattern) : null),
        ...(reference(run) ?? []),
        d.parting ? make("section", {}, make("h2", {}, "What you could have seen coming"), signsOf(d.parting.signs)) : null,
        make("section", {}, make("h2", {}, d.months >= run.pace.months ? `Your ${run.pace.span === "one year" ? "year" : run.pace.span}` : d.months === 1 ? "Your month" : `Your ${d.months} months`), make("div", { className: "tiles" }, tiles.map(([name, value]) => make("div", {}, make("small", {}, name), make("b", {}, value)))),
          d.trail.length > 1 ? make("div", { className: "charts" },
            dataChart(d.trail.map((t) => [label(t.n), t.average, `${t.done} handed in`]), { title: "Your average mark, quarter by quarter", range: [0, 100], format: (v) => String(Math.round(v)) }),
            dataChart(d.trail.map((t) => [label(t.n), t.trust]), { title: `How far the ${run.ceo.job} trusted you`, range: [0, 100], format: (v) => String(Math.round(v)), mark: d.promotions.map((p) => ({ at: d.trail.findIndex((t) => t.n === p.n), text: "Promoted" })).filter((p) => p.at >= 0) })) : null,
          make("p", { className: "note" }, "Trust follows the work, some way behind. It's the same everywhere."),
          make("h3", {}, "By subject"), bars(d.skills.filter((s) => s.count).map((s) => [s.name, s.average, `${s.count}${s.change === null ? "" : `, ${s.change >= 0 ? "+" : "\u2212"}${Math.abs(s.change)} from early to late`}`]))),
        make("section", { className: "two" }, make("div", {}, make("h2", {}, "To work on: the business"), make("ul", {}, words.technical.map((x) => make("li", {}, x)))), make("div", {}, make("h2", {}, "To work on: people"), make("ul", {}, words.personal.map((x) => make("li", {}, x))))),
        words.next.length ? make("section", {}, make("h2", {}, "In real life, this month"), make("ol", {}, words.next.map((x) => make("li", {}, x)))) : null,
        d.moments.length ? make("section", {}, make("h2", {}, "Moments"), make("ul", { className: "moments" }, d.moments.slice(-18).map((x) => make("li", { className: x.kind }, make("small", {}, quarterName(x.n)), ` ${x.text}`)))) : null,
        d.best.length ? make("section", { className: "two" }, make("div", {}, make("h2", {}, "Your best work"), make("ol", {}, d.best.map((r) => make("li", {}, `${r.title}: ${Math.round(r.score)}`)))), make("div", {}, make("h2", {}, "Your worst"), make("ol", {}, d.worst.map((r) => make("li", {}, `${r.title}: ${Math.round(r.score)}`))))) : null,
        advice(run),
        d.rules?.list.length ? make("section", {}, make("h2", {}, "Your own rules"), make("p", {}, d.rules.points > 1 ? "You mostly took your own advice, and it counted in your favour." : d.rules.points < -1 ? "You gave yourself good advice and didn't take it. That counted against you, a little." : "Here's what you told yourself, and what you did."),
          d.rules.list.map((r) => make("div", { className: `part ${r.kept === null ? "" : r.kept >= 0.6 ? "right" : "wrong"}` }, make("b", {}, `\u201c${r.text}\u201d`), make("small", {}, ` Year ${r.from}. ${r.kept === null ? "Nobody can say" : r.kept >= 0.8 ? "Kept" : r.kept >= 0.6 ? "Mostly kept" : r.kept >= 0.35 ? "Kept when it was easy" : "Not kept"}`), make("p", {}, r.why)))) : null,
        d.chaired?.length ? make("section", {}, make("h2", {}, "Meetings you ran"), make("ul", {}, d.chaired.map((c) => make("li", {}, `${c.title}: ${c.score}${c.came === null ? "" : `. ${["Nothing came of it", "One thing in three got done", "Two things in three got done", "Everything got done"][c.came]}`}.`)))) : null,
        run.finance?.kept().length ? make("section", {}, make("h2", {}, "Across the desk"), make("p", {}, `What ${run.boss.first} told you, and you wrote down.`), make("details", {}, make("summary", {}, `${run.finance.kept().length} things worth keeping`), make("dl", {}, run.finance.kept().flatMap((k) => [make("dt", {}, k.title), make("dd", {}, k.text)])))) : null,
        d.flaw ? make("section", {}, make("h2", {}, `What nobody said about ${run.boss.first}`), make("p", {}, make("b", {}, `${d.flaw.name}. `), d.flaw.what), make("p", {}, d.flaw.ending)) : null,
        motives(run),
        make("section", {}, make("h2", {}, "What they say about you"), make("div", { className: "voices" }, d.voices.map((v) => make("blockquote", {}, faceBadge(run, portrait, v.id), make("p", {}, v.say))))),
        make("section", { className: "reveal" }, make("p", { className: "over" }, `${run.state.firm} was really`), make("h1", {}, epilogue.name), make("p", { className: "lead" }, `${epilogue.outcome} ${epilogue.years}.`), make("p", {}, epilogue.text), run.disaster.epitaph() ? make("p", {}, run.disaster.epitaph()) : null,
          make("h3", {}, "Why"), make("ul", {}, epilogue.why.map((x) => make("li", {}, x))), make("h3", {}, "How much was luck"), make("p", {}, epilogue.luck),
          quarters.length > 1 ? make("div", { className: "charts" }, dataChart(quarters.map((q) => [label(q.n), q.revenue]), { title: "Revenue each quarter", kind: "bar", format: moneyShort }), dataChart(quarters.map((q) => [label(q.n), q.net]), { title: "Net result", kind: "bar", format: moneyShort })) : null,
          stories.length ? make("details", {}, make("summary", {}, "The big decisions, and which of them were real"), stories.map((w) => { const s = run.stories[w.id]; return make("div", { className: "part" }, make("b", {}, `${quarterName(w.id + 1)}: ${w.title}`), make("p", {}, `${LABEL[s.basis] ?? ""}${s.later ? ` ${s.later[1]}` : ""}`)); })) : null,
          make("p", { className: "note" }, `${epilogue.sources} The people, the conversations and most of the assignments are invented. The company went the way it did whatever you answered: only your own story was yours to change.`)),
        run.trouble.untold().length ? make("section", {}, make("h2", {}, "What you never found out"), run.trouble.untold().map((x) => make("div", { className: "part" }, make("b", {}, x.title), make("p", {}, x.keeper ? `${x.keeper} knew. \u201c${x.text}\u201d` : x.text)))) : null,
        debrief ? debrief.secrets(run, file) : null,
        debrief ? debrief.questions(run, { data: d, words, epilogue }, file) : null,
        replay && stories.length ? replay.section(run) : null,
        earlier.length ? make("section", {}, make("h2", {}, "Earlier careers"), dataTable([["Company", "Ended as", "Months", "Average"], ...earlier.slice(-6).reverse().map((r) => [EPILOGUE[r.history]?.name ?? "", r.rank, String(r.months), String(r.average)])])) : null,
        row, make("p", { className: "note" }, "Playing again clears this career, with this page and what you asked. Keep it, and it stays under Saved games on the title screen.")));
      root.focus();
      return (await done) === 1;
    }

    return { ...sittings, ...finance, ...outside, ...unplanned, clash, present, hard, haggle, moment, counsel, reading, parting, month, meeting, quarter, writing, verdict, hide, key: (e) => onKey?.(e), isOpen: () => !root.hidden };
  }

  globalThis.createScenes = createScenes;
}

// Standing up in front of people: the slides on the wall, the clock, the questions afterwards.
// Space starts you and Space ends you, because a pause in a presentation is yours to keep.
{
  const wordsOf = (text) => String(text).trim().split(/\s+/).filter(Boolean);

  /** The talk itself. Resolves to { parts, seconds, spoken }, or null for not yet. */
  function theFloor({ stage, speech, pages, minutes, card, title }) {
    return new Promise((resolve) => {
      const count = Math.max(1, pages.length);
      const said = Array(count).fill(""); // aloud, over each slide
      const typed = Array(count).fill("");
      let at = 0;
      let mark = 0; // how many of the words heard so far belong to earlier slides
      let heard = [];
      let base = 0; // seconds from before the microphone last stopped
      let since = 0;
      let over = false;
      const clock = make("b", { className: "clock" }, "0:00");
      const where = make("span", {}, "");
      const box = make("textarea", { rows: 2, maxLength: 2500, "aria-label": "What you say over this slide", oninput: () => { typed[at] = box.value; } });
      const note = make("small", { className: "hint", role: "status" });
      const talk = make("button", { type: "button", className: "talk", onclick: () => press() });
      const done = make("button", { type: "button", onclick: () => finish() }, "That's all of it");
      const leave = make("button", { type: "button", className: "plain", onclick: () => end(null) }, "Not yet");
      const back = make("button", { type: "button", "aria-label": "Slide before", onclick: () => flip(-1) }, "◀");
      const on = make("button", { type: "button", "aria-label": "Next slide", onclick: () => flip(1) }, "▶");
      const seconds = () => base + (since ? (Date.now() - since) / 1000 : 0);
      const [low, high] = minutes.map((m) => m * 60);

      /** Whatever has been heard since the last slide goes with this one. */
      const settle = () => (said[at] = [said[at], heard.slice(mark).join(" ")].filter(Boolean).join(" "));
      function flip(by) {
        const next = Math.max(0, Math.min(count - 1, at + by));
        if (next !== at) {
          settle();
          mark = heard.length;
          at = next;
          draw();
        }
        if (!talk.hidden) talk.focus();
      }
      function draw() {
        const live = speech.listening();
        stage.slide(pages[at]?.canvas ?? null);
        for (const b of [back, on, where]) b.hidden = count < 2;
        where.textContent = `Slide ${at + 1} of ${count}`;
        back.disabled = at === 0;
        on.disabled = at === count - 1;
        talk.hidden = !speech.canHear();
        talk.textContent = live ? "■ I've finished (Space)" : seconds() ? "● Go on (Space)" : "● Start (Space)";
        talk.classList.toggle("on", live);
        box.hidden = live;
        box.value = typed[at];
        box.placeholder = talk.hidden ? `What you say${count > 1 ? " over this slide" : ""}` : `Or type what you'd say${count > 1 ? " over this slide" : ""}`;
        done.hidden = live;
        leave.hidden = live || Boolean(seconds());
      }
      function press() {
        if (speech.listening()) return void speech.finish();
        mark = 0;
        heard = [];
        note.textContent = "Wait for it…";
        speech.listen({
          patience: 0,
          onOpen: () => { since = Date.now(); note.textContent = count > 1 ? "Listening. Left and right arrows change the slide. Space when you've finished." : "Listening. Space when you've finished."; },
          onWords: (words, guess) => { heard = wordsOf(`${words} ${guess}`); stage.floor("You", heard.slice(-26).join(" ")); },
        }).then((it) => {
          if (over) return;
          heard = wordsOf(it.text);
          settle();
          mark = heard.length;
          base = seconds();
          since = 0;
          draw();
          if (it.reason === "stopped" && said.some(Boolean)) return finish();
          note.textContent = it.trouble ?? (it.text ? "The microphone stopped by itself. What you said is safe. Go on, or say that it's all." : "I didn't hear anything. Try again, a little closer to the microphone.");
          (talk.hidden ? box : talk).focus();
        });
        draw();
        talk.focus();
      }
      function finish() {
        const parts = said.map((text, n) => [text, typed[n].trim()].filter(Boolean).join(" "));
        if (parts.join("").trim().length < 3) return void (note.textContent = "They're still waiting for you to begin.");
        const aloud = said.some(Boolean);
        end({ parts, seconds: aloud ? base : 0, spoken: aloud });
      }
      function end(result) {
        over = true;
        clearInterval(tick);
        speech.cancel();
        unwatch();
        stage.keys(null);
        resolve(result);
      }
      const tick = setInterval(() => {
        if (!talk.isConnected) return end(null);
        const s = seconds();
        clock.textContent = podiumParts.clock(Math.floor(s));
        clock.className = `clock ${s > high ? "late" : s > high * 0.85 ? "near" : ""}`;
      }, 250);
      const unwatch = speech.watch(() => draw());
      stage.floor(title, "They've stopped talking, and they're looking at you.");
      stage.put(...[card ? make("p", { className: "cue" }, card) : null, make("div", { className: "floor" }, talk, back, where, on, make("span", {}, clock, ` of ${podiumParts.clock(low)} to ${podiumParts.clock(high)}`)), note, box, make("div", { className: "row" }, done, leave)].filter(Boolean));
      stage.keys((e) => {
        const typing = /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName);
        if (typing) return;
        if (e.code === "Space" && !talk.hidden && !/^(BUTTON|SUMMARY)$/.test(e.target.tagName)) {
          e.preventDefault();
          if (!e.repeat) press();
        }
        if (e.code === "ArrowLeft" || e.code === "ArrowRight" || e.code === "PageDown" || e.code === "PageUp") {
          e.preventDefault();
          flip(/Left|Up/.test(e.code) ? -1 : 1);
        }
      });
      draw();
      (talk.hidden ? box : talk).focus();
    });
  }

  /** From the door to the last question. `pages` are the slides, from deck.js. */
  async function playPodium({ stage, speech, run, item, pages = [], rehearse = false, keep, effect = () => {} }) {
    const { podium, boss } = run;
    // Closed in the middle of the questions? The talk has been given, and the questions go on.
    const given = rehearse ? null : item.floor;
    if (!rehearse && !given) await stage.line(boss.id, item.kind === "briefing" ? "Quiet, please. You've all heard something. Now hear what happened." : "Right. Phones away. You have the floor, and we have the questions.", { mood: "calm" });
    const talk = given ? { ...given } : await theFloor({ stage, speech, pages, minutes: podium.minutesOf(item), card: item.card?.trim(), title: rehearse ? "An empty room" : "The floor is yours" });
    if (!talk) return false;
    if (!rehearse && !given) {
      Object.assign(item, { floor: { ...talk }, answered: [] });
      keep();
    }
    talk.pages = pages.map(({ text }) => ({ text }));
    if (rehearse) {
      const friend = run.analyst.me() ?? run.headOf("coo");
      stage.ponder(friend.id);
      const { how, notes } = await podium.rehearse(item, talk);
      item.rehearsal = { how: how.notes, notes };
      keep();
      await stage.line(friend.id, `I only came in to water the plant, but since you ask. ${notes[0]}`);
      return true;
    }
    const pictures = slidePictures(pages).catch(() => []);
    const qa = item.answered;
    for (let n = qa.length; n < podium.asked(item); n++) {
      stage.ponder(n ? qa[n - 1].who : boss.id);
      const q = await podium.question(item, talk, qa);
      await stage.line(q.who, q.text, { wait: false });
      const answer = await stage.ask({ placeholder: "Your answer. Enter says it", most: 900 });
      qa.push({ ...q, answer });
      keep();
      stage.ponder(q.who);
      const { line: noticed } = await run.followup.weigh(q.who, q.text, answer);
      if (noticed) await stage.line(q.who, noticed);
    }
    stage.ponder(boss.id);
    talk.images = await pictures;
    const result = await podium.mark(item, talk, qa);
    delete item.floor;
    delete item.answered;
    keep();
    if (result.score >= 65) effect("quarter");
    await hearOut(stage, run, boss.id, result.remark, { about: `Their presentation, "${podium.titleOf(item)}", which has just finished`, onSaid: keep });
    return true;
  }

  globalThis.playPodium = playPodium;
}

// The screen for talking to people face to face. You see them as you'd see them from your own
// chair: across the CEO's desk, over a small table, or round the big one. What they say is
// spoken if there are voices, and written underneath either way; you can answer aloud or type.
// It knows nothing about what the talk is for. Quarterly meetings, hard conversations and
// anything else held sitting down use it.
//
//   const stage = createStage({ root, person, look, speech, title, present, kind });
//   await stage.line(id, "Sit down, please.");           // they say it; the player moves on, or round a full table the talk does
//   const text = await stage.ask({ placeholder });       // the player's words, or null
//   stage.ponder(id);                                    // while somebody thinks
{
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PAUSED = "Four seconds of silence and it's their turn. A shorter pause is yours to use.";

  // Round a full table the talk goes on by itself, a moment after each line. Anywhere else it waits.
  const BREATH = 1200;

  /** What a sentence does to a face. */
  function moodOf(text) {
    if (/\b(thank|glad|good|well done|pleased|lovely|welcome|proud|congratulations|excellent|happy)\b/i.test(text) && !/\b(not|isn't|wasn't|no) (very |so |that )?(good|glad|pleased|happy)\b/i.test(text)) return "warm";
    if (/\b(unacceptable|wrong|late|furious|disappointed|ridiculous|never|warning|refuse|enough|can't|won't|angry|unfair)\b/i.test(text)) return "stern";
    return /\?\s*$/.test(text) ? "doubt" : "calm";
  }

  /**
   * A button that turns speech into words in `box`. A long pause ends it, and then `send` is
   * called, unless the player has asked to look at the words first. Space does the same while the
   * box is empty. Nothing, where there is no microphone.
   */
  function micFor(box, { speech, send, patience, label = "Talk", hint = PAUSED, onEnd = () => {} }) {
    const note = make("small", { className: "hint", role: "status" }, hint);
    const talk = make("button", { type: "button", className: "talk", onclick: () => (speech.listening() ? speech.finish() : start()) }, `● ${label} (Space)`);
    const fix = make("button", { type: "button", className: "plain", hidden: true, onclick: () => { wanted = false; speech.finish(); } }, "Stop, and let me fix it");
    let wanted = true;
    const node = make("div", { className: "mic" }, talk, fix, note);
    function start() {
      const before = box.value.trim();
      wanted = true;
      talk.textContent = "■ That's all (Space)";
      talk.classList.add("on");
      fix.hidden = false;
      box.readOnly = true;
      note.textContent = "Wait for it…";
      const show = (words, guess = "") => {
        box.value = [before, words, guess].filter(Boolean).join(" ");
        box.scrollTop = box.scrollHeight;
      };
      // Nobody is overheard after they've shut the page or walked off.
      const guard = setInterval(() => node.getClientRects().length || speech.cancel(), 400);
      speech.listen({ onWords: show, patience, onOpen: () => (note.textContent = `Listening. ${hint}`) }).then((said) => {
        clearInterval(guard);
        if (!node.isConnected) return;
        talk.textContent = `● ${label} (Space)`;
        talk.classList.remove("on");
        fix.hidden = true;
        box.readOnly = false;
        show(said.text);
        box.dispatchEvent(new Event("input"));
        note.textContent = said.trouble ?? (said.text ? hint : "I didn't catch anything. A little closer to the microphone?");
        if (said.reason === "failed" && !speech.canHear()) node.hidden = true;
        onEnd(said);
        if (said.text && wanted && !["cancelled", "hidden"].includes(said.reason)) send();
        else if (said.text || node.hidden) box.focus();
      });
    }
    box.addEventListener("keydown", (e) => {
      if (e.key !== " " || e.repeat || node.hidden || talk.disabled || (box.value.trim() && !speech.listening())) return;
      e.preventDefault();
      talk.click();
    });
    const look = () => (node.hidden = !speech.canHear());
    look();
    const unwatch = speech.watch(() => (node.isConnected || !node.dataset.shown ? look() : unwatch()));
    return { node, talk, start, focus: () => { node.dataset.shown = "yes"; (node.hidden ? box : talk).focus(); } };
  }

  /** The switch for the voices, and who has which. */
  function voiceBox(speech) {
    const on = make("button", { type: "button", onclick: () => { speech.set({ on: !speech.prefs.on }); draw(); } });
    const rows = Object.entries(speech.GROUPS).map(([group, name]) => {
      const choice = make("select", { "aria-label": `Voice for ${name}`, onchange: () => speech.set({ voices: { [group]: choice.value } }) }, Object.entries(speech.VOICES).map(([id, label]) => make("option", { value: id, selected: speech.prefs.voices[group] === id }, label)));
      const hear = make("button", { type: "button", onclick: () => { speech.quiet(); speech.say({ name: "", sex: group === "man" ? "man" : "woman", age: group === "man" ? "middle-aged" : group }, "Revenue is what you're told. Cash is what you've got."); } }, "Hear it");
      return make("div", {}, make("span", {}, name), choice, hear);
    });
    const node = make("details", { className: "voicebox" }, make("summary", {}, "Voices"), make("div", {}, on, rows, make("small", {}, "Only one of the four is a man's voice, so the men share it.")));
    const draw = () => {
      on.textContent = speech.prefs.on ? "Turn the voices off" : "Turn the voices on";
      node.hidden = !speech.canSpeak();
    };
    draw();
    const unwatch = speech.watch(() => (node.isConnected || !node.dataset.shown ? draw() : unwatch()));
    setTimeout(() => (node.dataset.shown = "yes"));
    return node;
  }

  /** `show(className, ...nodes)` puts it on the screen and `keys(handler)` hears the keyboard. */
  function createStage({ root, show, keys, person, look, speech = SILENCE, title, present, kind = present.length > 2 ? "table" : "small" }) {
    const canvas = make("canvas", { className: "room", role: "img" });
    const screen = make("div", { className: "slide", hidden: true });
    const view = make("div", { className: "speaker" }, canvas, screen);
    const name = make("b", { className: "who" });
    const words = make("p", { className: "words", "aria-live": "polite" });
    const more = make("div", { className: "more" });
    const trouble = make("small", { className: "trouble", role: "status", hidden: true });
    const wall = make("div", { className: "wall" }, make("p", { className: "over" }, title), view, voiceBox(speech));
    show(`meeting room-${kind}`, wall, make("div", { className: "speech" }, name, words, trouble, more));

    // ---- the picture

    const cast = present.map((id) => ({ id, look: look(person(id)) }));
    canvas.setAttribute("aria-label", `In the room: ${present.map((id) => person(id).name).join(", ")}`);
    let speaker = null;
    let phase = "idle"; // idle, speaking or thinking
    const moods = {};
    const camera = {};
    let running = 0;
    let full = 0; // how long the line is that's being said
    const turned = {}; // which way each head is turned, as it takes a moment to turn
    function act({ id }, side, towards) {
      const mine = speaker === id;
      const shown = words.textContent;
      const letter = !mine || phase !== "speaking" ? null : still ? "a" : shown.length < full ? shown.at(-1) : "aomeu tia"[Math.floor(performance.now() / 110) % 9];
      const pose = bearing({ id, traits: person(id).traits, t: still ? 0 : performance.now() / 1000, phase, mine, listening: speech.listening(), side, towards, mood: moods[id], letter, alone: cast.length === 1 });
      turned[id] = still || turned[id] === undefined ? pose.turn : turned[id] + (pose.turn - turned[id]) * 0.35;
      return { ...pose, blink: pose.blink && !still, gaze: Math.round(pose.gaze * 3) / 3, turn: Math.round(turned[id] * 6) / 6 };
    }
    function frame() {
      if (!canvas.isConnected) return running && clearInterval(running);
      const [w, h] = [view.clientWidth, view.clientHeight];
      if (!w || !h) return undefined;
      const scale = Math.max(1, Math.round(h / 260));
      const [W, H] = [Math.ceil(w / scale), Math.ceil(h / scale)];
      if (canvas.width !== W || canvas.height !== H) {
        Object.assign(canvas, { width: W, height: H });
        Object.assign(canvas.style, { width: `${W * scale}px`, height: `${H * scale}px` });
      }
      const board = w > 760 && wall.querySelector(".agenda"); // it covers the left of the wall
      const area = drawRoom(canvas.getContext("2d"), W, H, { kind, cast, speaker, t: still ? 0 : performance.now() / 1000, act, view: camera, aside: board ? board.offsetWidth / w / 2 : 0, slide: !screen.hidden });
      if (area) for (const [side, value] of [["left", area.x], ["top", area.y], ["width", area.w], ["height", area.h]]) screen.style[side] = `${value * scale}px`;
      return undefined;
    }
    running = setInterval(frame, 80);
    frame();

    function face(id) {
      const p = person(id);
      name.textContent = `${p.name}, ${p.job.title}`;
      if (!cast.some((c) => c.id === id)) cast.push({ id, look: look(p) });
      speaker = id;
    }
    const complain = (text) => {
      trouble.hidden = !text;
      trouble.textContent = text ?? "";
    };

    // ---- what they say

    let saying = 0; // which line it is, so that an old one can't meddle with a new one

    /** One line: spoken and written, and on when it has been said or when the player says. `hold` waits for the player even round a full table. */
    function line(id, text, { wait = true, hold = false, mood = moodOf(text) } = {}) {
      face(id);
      moods[id] = mood;
      full = text.length;
      const mine = ++saying;
      const current = () => mine === saying && canvas.isConnected;
      more.replaceChildren();
      words.classList.remove("thinking");
      words.textContent = "";
      words.classList.toggle("long", text.length > 240);
      speech.quiet();
      phase = "idle";
      // Read before? Then it's there at once, and there's a way on to whatever's new.
      const known = Skim.seen(text);
      if (!known || !wait) Skim.run(false);
      if (Skim.running()) {
        words.textContent = text;
        keys(null);
        return Promise.resolve();
      }
      const aloud = speech.willSpeak();
      return new Promise((resolve) => {
        let at = 0;
        let timer = 0;
        let started = false;
        let over = false;
        const leave = () => {
          if (over) return;
          over = true;
          clearInterval(timer);
          keys(null);
          resolve();
        };
        const finish = () => {
          clearInterval(timer);
          started = true;
          at = text.length;
          words.textContent = text;
          if (!aloud) phase = "idle";
          if (!wait) return leave();
          if (over || more.firstChild) return undefined;
          const next = make("button", { type: "button", className: "next", onclick: go }, "▼");
          next.setAttribute("aria-label", "Next");
          more.replaceChildren(next, ...(known ? [make("button", { type: "button", className: "skip", onclick: () => { Skim.run(true); leave(); } }, "Skip what I've read")] : []));
          return next.focus();
        };
        const go = () => (at < text.length ? finish() : leave());
        /** Write it out, at the speed of speech if it's being spoken. */
        const write = (letters) => {
          if (started || !current()) return;
          started = true;
          phase = "speaking";
          if (still || !text) return finish();
          let shown = 0;
          timer = setInterval(() => {
            if (!current()) return clearInterval(timer);
            shown += letters;
            at = Math.min(text.length, Math.floor(shown));
            words.textContent = text.slice(0, at);
            words.scrollTop = words.scrollHeight;
            return at >= text.length ? finish() : undefined;
          }, 28);
        };
        keys((e) => {
          if (!["Enter", "NumpadEnter", "Space"].includes(e.code) || e.target.closest?.(".voicebox")) return;
          e.preventDefault();
          if (!e.repeat) go();
        });
        words.parentNode.onclick = (e) => (at < text.length && !e.target.closest("button") ? finish() : null);
        root.focus();
        if (known) finish();
        if (!aloud) return write(2);
        const late = setTimeout(() => write(2), 5000); // a voice that doesn't come isn't waited for
        speech.say(person(id), text, () => write(0.55)).then((said) => {
          clearTimeout(late);
          if (!current()) return;
          if (over) {
            phase = "idle";
            return;
          }
          if (said === true) {
            phase = "idle";
            finish();
            if (wait && !hold && kind === "table") setTimeout(() => current() && leave(), BREATH);
            return;
          }
          complain(said.trouble);
          if (!started) write(2);
          else phase = at < text.length ? "speaking" : "idle";
        });
        return undefined;
      });
    }

    function ponder(id) {
      saying++;
      Skim.run(false);
      speech.quiet();
      face(id);
      phase = "thinking";
      complain(null);
      words.textContent = "";
      words.classList.add("thinking");
      more.replaceChildren();
      keys(null);
    }

    // ---- what the player says

    /** A microphone for any box, or a hidden nothing. */
    const mic = (box, options) => micFor(box, { speech, ...options });
    /** Space starts and stops the microphone, unless it's wanted for a word or a button. */
    const space = (it) => keys((e) => {
      if (e.code !== "Space" || e.repeat || it.node.hidden || /^(TEXTAREA|INPUT|SELECT|BUTTON|SUMMARY)$/.test(e.target.tagName)) return;
      e.preventDefault();
      it.talk.click();
    });

    /**
     * The player's turn, with what was last said still on the screen: a box, and nothing else to
     * press but the microphone. Resolves to their words. `leave` is the label of a button that
     * ends the talk, where it may be ended, and then it's null. So it is with `nothing`, if what
     * they say comes to "no, that's all".
     */
    function ask({ placeholder = "What do you say? Enter says it", leave: way = null, nothing = false, extra = null, most = 700, patience, hint } = {}) {
      Skim.run(false);
      return new Promise((resolve) => {
        const done = (text) => {
          speech.cancel();
          keys(null);
          resolve(nothing && text !== null && saysNo(text) ? null : text);
        };
        const go = () => box.value.trim() && done(box.value.trim().slice(0, Math.max(most, 2000)));
        const box = make("textarea", { rows: 3, maxLength: most, placeholder, enterKeyHint: "send", "aria-label": "Your words", onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!box.readOnly) go(); } } });
        const it = mic(box, { send: go, patience, hint });
        more.replaceChildren(it.node, box, ...(way ? [make("div", { className: "row" }, make("button", { type: "button", className: "plain", onclick: () => done(null) }, way))] : []), ...(extra ? [extra] : []));
        space(it);
        it.focus();
      });
    }

    /** Anything else in the place where answers go. */
    const put = (...nodes) => more.replaceChildren(...nodes);
    return {
      face, line, ponder, ask, put, mic, space, keys, wall,
      /** Put a picture on the screen beside you, or take it down. */
      slide(node) {
        screen.hidden = !node;
        screen.replaceChildren(...(node ? [node] : []));
      },
      /** What's on the lectern: who has the floor, and a line under it. */
      floor(who, text) {
        saying++;
        speech.quiet();
        phase = "idle";
        name.textContent = who;
        words.classList.remove("thinking");
        words.textContent = text;
      },
    };
  }

  Object.assign(globalThis, { createStage, micFor });
}

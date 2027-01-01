// The little speech bubble you talk to colleagues in. It hangs over the head of whoever you
// are talking to: their last words, and a line to type on. Escape, the cross, walking off
// or saying goodbye all end it. What they say is worked out in talk.js.
{
  // Failures that won't go away by trying again.
  const NO_USE = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
  const TOLD = "bizsim-own-dictation";
  const NOTICES = {
    absent: "Small talk only: real conversation needs the version on claude.ai.",
    not_granted: "Small talk only, until you let the game use Claude.",
    rate_limited: "Too much talk at once. Give it a minute.",
  };

  /**
   * `player()` is where the player is. `onEnd` is called when a conversation is over. `launch` starts a talk: see talk.js. `topics(who)` is what they could be asked about, and `onTold`
   * hears it when they have been. `journal()` keeps what passed, for the Oracle, and `setting(p)` says
   * where they are and what they were doing. `speech` is the microphone and the voices: talk to them and they talk back,
   * type and they're quiet. `staff()` is everyone in the office, who change with each game. */
  function createChat({ staff, player, launch, onEnd, topics = () => [], onTold = () => {}, onSaid = () => {}, journal = () => null, setting = () => ({}), tells = null, onOver = () => {}, speech = SILENCE }) {
    const bubble = document.getElementById("chat");
    const words = bubble.querySelector(".words");
    const seen = bubble.querySelector(".tell"); // what they do, before what they say
    const form = bubble.querySelector("form");
    const box = bubble.querySelector("textarea");
    const name = bubble.querySelector(".who");
    const notice = bubble.querySelector(".notice");
    const subjects = bubble.querySelector(".subjects");
    let ask = null; // Claude, once it is known to be there
    let talk = null;
    let closing = 0; // seconds until the bubble goes, once the last word is said
    let waiting = false;
    let noticed = new Set();
    let spoke = false; // whether what's in the box was said aloud
    let aloud = false; // whether they answer aloud: as you last spoke, so they do
    let voicing = 0; // lines being said

    const mic = micFor(box, { speech, send: () => say(box.value.trim()), hint: "Four silent seconds send it.", onEnd: (it) => (spoke ||= Boolean(it.text)) });
    form.prepend(mic.node);

    globalThis.claude?.use("sample").then((sample) => (ask = speech.forgive(sample)), () => {});

    /** What they do, before or after the words. What can be seen is often left for the player to see. */
    function reveal(tell) {
      const plain = tell && tells.act(talk.person, tell, player());
      seen.hidden = !tell || (plain && Math.random() < 0.6);
      seen.textContent = tell?.text ?? "";
      if (!tell) return;
      journal()?.saw(tell.text);
    }

    /** Say `line` for them. With no `patience` left that is the last of it. */
    function show(line, over) {
      mic.talk.disabled = false;
      if (aloud && speech.willSpeak()) {
        voicing++;
        speech.say(talk.person.who, line).then(({ trouble }) => {
          voicing--;
          if (trouble) tellThem(trouble);
        });
      }
      words.textContent = line;
      words.classList.remove("thinking");
      form.hidden = over;
      offer(over);
      closing = over ? 2.2 + line.length / 18 : 0;
    }

    /** Their work and yours, where the two meet: click to ask. */
    function offer(over) {
      const list = over || !talk?.live || talk.hearing ? [] : topics(talk.person.who).filter((topic) => !topic.heard && !talk.asked.has(topic.key));
      subjects.hidden = !list.length;
      subjects.replaceChildren(...list.slice(0, 3).map((topic) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `Ask about: ${topic.title}`;
        button.className = topic.key === "surprise" ? "urgent" : "";
        button.addEventListener("click", () => say(`What can you tell me about this: ${topic.title}?`, topic));
        return button;
      }));
    }

    /** `start` comes from manners.js: who answered, what they said and how long they'll stay. */
    function open(start) {
      if (talk) end();
      const { who, line, patience, spare, hearing, began = null, before = null, why = null, story = null } = start;
      const tell = hearing || began ? null : tells?.of(who.who, patience > 0 ? "open" : "refused", { mood: who.mood?.kind, seated: Boolean(who.seated) }) ?? null;
      journal()?.begin({ who: who.who, line, mood: who.mood?.kind, first: Boolean(began || hearing), refused: patience <= 0, why, story, ...setting(who) });
      name.textContent = `${who.who.first}, ${who.who.job.title}`;
      notice.hidden = true;
      bubble.hidden = false;
      talk = { person: who, live: patience > 0, talk: patience > 0 && launch({ person: who, patience, opener: line, tell, spare, hearing, began, before, ask: () => ask }), hearing, verdict: null, asked: new Set(), log: [[0, line]] };
      const now = talk;
      show(line, !talk.live);
      reveal(tell);
      if (tell) {
        // The face comes first, and the words a moment later.
        words.classList.add("held");
        setTimeout(() => (talk === now || !talk) && words.classList.remove("held"), 800);
      } else words.classList.remove("held");
      box.value = "";
      spoke = false;
      if (talk.live) box.focus();
      if (talk.live && speech.deaf()) suggest();
      if (hearing) summon();
    }

    /** Where the game has no microphone the computer may have one. Said once, and never again. */
    function suggest() {
      try {
        if (localStorage.getItem(TOLD)) return;
        localStorage.setItem(TOLD, "yes");
      } catch {
        if (noticed.has(TOLD)) return;
      }
      noticed.add(TOLD);
      tellThem(`To say it aloud here, use ${speechParts.otherWay()}.`);
    }

    function ponder() {
      if (document.activeElement === mic.talk) box.focus(); // or the game would take the next key for itself
      mic.talk.disabled = true;
      waiting = true;
      words.classList.remove("held");
      subjects.hidden = true;
      words.textContent = "";
      words.classList.add("thinking");
    }

    /** The CEO has the first word, and nobody gets to type until it is said. */
    async function summon() {
      const now = talk;
      ponder();
      const { say, failed } = await now.talk.begin();
      if (talk !== now) return;
      waiting = false;
      warn(failed);
      journal()?.heard(say, now.person.mood?.kind, { grave: 2, seen: "The CEO had come to deal with a complaint about you." });
      show(say, false);
    }

    function end() {
      if (!talk) return;
      const { person, live, talk: held, hearing, verdict, over, cut, log, sour = false } = talk;
      seen.hidden = true;
      if (!live) journal()?.end("They wouldn't talk to you.");
      else if (hearing) journal()?.end({ let_off: "The CEO let you off.", warning: "The CEO gave you a formal warning.", fired: "The CEO fired you." }[verdict] ?? "You walked out before the CEO had finished.");
      else journal()?.end(cut ?? (over ? "They ended it." : waiting ? "You left before they had answered." : "You ended it."));
      talk = null;
      speech.cancel();
      if (voicing) speech.quiet();
      waiting = false;
      closing = 0;
      bubble.hidden = true;
      if (live) {
        const offence = held.unexplained();
        held.finish();
        if (log.some(([by]) => by)) onOver(person.who, log);
        if (hearing) staff().closeHearing(verdict, player());
        else staff().endChat(person, Boolean(offence) || sour);
        if (offence) staff().accuse(person, offence, player());
      }
      onEnd();
    }

    /** They have had enough, or are wanted elsewhere, whatever you were typing. `why` is for the record. */
    function cutOff(line, why = "They broke it off.") {
      if (!talk) return;
      talk.cut = why;
      speech.cancel();
      waiting = false;
      journal()?.heard(line, talk.person.mood?.kind);
      show(line, true);
      document.getElementById("game").focus();
    }

    function warn(code) {
      const text = NOTICES[code];
      if (!text || noticed.has(code)) return;
      noticed.add(code);
      tellThem(text);
    }
    function tellThem(text) {
      notice.textContent = text;
      notice.hidden = false;
    }

    box.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
      e.preventDefault();
      if (box.readOnly) speech.finish();
      else say(box.value.trim());
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    async function say(text, topic = null) {
      if (!text || waiting || !talk?.live) return;
      if (topic) talk.asked.add(topic.key);
      const now = talk;
      if (!topic) aloud = spoke;
      spoke = false;
      speech.cancel();
      speech.quiet();
      box.value = "";
      notice.hidden = true;
      journal()?.said(text);
      now.log.push([1, text]);
      ponder();
      reveal(now.hearing ? null : tells?.of(now.person.who, "thinking", { seated: Boolean(now.person.seated) }));
      const { say: answer, end: over, failed, offence, slip, verdict, told, tip, figure, feel } = await now.talk.reply(text, topic);
      const line = over && !failed ? settled(answer) : answer; // a last word isn't a question nobody can answer
      if (!offence && !slip && !now.hearing && !topic) onSaid(now.person.who, text);
      if (told || tip || figure) onTold(now.person.who, { told, tip, figure, line });
      // Walking off before they answer doesn't unsay it.
      if (offence && !now.hearing) staff().accuse(now.person, offence, player());
      if (failed && NO_USE.includes(failed)) ask = null;
      if ((offence || slip) && !now.hearing) now.sour = true; // and it won't have been forgotten in a minute
      if (slip && !now.hearing) staff().slip(now.person, slip, player());
      now.log.push([0, line]);
      if (talk !== now || now.cut) return; // it ended in the meantime
      const after = now.hearing ? null : tells?.of(now.person.who, "landed", { feel: offence ? -9 : slip ? Math.min(-3, feel) : feel, seated: Boolean(now.person.seated) });
      if (after) reveal(after);
      staff().show(now.person, offence ? -9 : slip ? Math.min(-3, feel) : feel);
      now.over = over;
      journal()?.heard(line, now.person.mood?.kind, {
        grave: offence || slip?.manner === "creepy" ? 2 : slip ? 1 : 0,
        seen: offence || slip ? `What you said was plainly taken badly${(offence ?? slip).gist ? `: ${(offence ?? slip).gist}` : ""}.` : null,
      });
      waiting = false;
      now.verdict = verdict;
      warn(NO_USE.includes(failed) ? "not_granted" : failed);
      show(line, over);
      if (over) document.getElementById("game").focus();
      else if (topic || aloud) box.focus();
    }
    // The game's own keys don't work while typing, and Escape always gets you out.
    bubble.addEventListener("keydown", (e) => {
      // With nothing typed, the arrow keys still walk: a step back can save a conversation.
      if (!(e.key.startsWith("Arrow") && !box.value)) e.stopPropagation();
      if (e.key === "Escape") end();
    });
    bubble.querySelector(".leave").addEventListener("click", end);

    /** Each frame: over the head at (x, y) on the screen, and never off the edge of it. */
    function update(dt, [x, y]) {
      if (!talk) return;
      if (closing && !voicing && (closing -= dt) <= 0) {
        end();
        return;
      }
      if (talk.live && !talk.cut && !talk.person.withPlayer) {
        end(); // called away
        return;
      }
      const { offsetWidth: w, offsetHeight: h } = bubble;
      const { clientWidth, clientHeight } = document.documentElement;
      const left = Math.max(8, Math.min(clientWidth - w - 8, x - w / 2));
      const above = y - h - 16;
      bubble.classList.toggle("under", above < 8);
      bubble.style.left = `${Math.round(left)}px`;
      bubble.style.top = `${Math.round(above < 8 ? Math.min(clientHeight - h - 8, y + 120) : above)}px`;
      bubble.style.setProperty("--tail", `${Math.round(Math.max(14, Math.min(w - 14, x - left)))}px`);
    }

    return {
      open, end, cutOff, update,
      person: () => talk?.person ?? null,
      /** In a conversation, rather than just being told no. */
      /** Claude, or null: the rest of the game asks through here. */
      claude: () => ask,
      active: () => Boolean(talk?.live),
      thinking: () => waiting,
    };
  }

  Object.assign(globalThis, { createChat });
}

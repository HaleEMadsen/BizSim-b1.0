// The little speech bubble you talk to colleagues in. It hangs over the head of whoever you
// are talking to: their last words, and a line to type on. Escape, the cross, walking off
// or saying goodbye all end it. What they say is worked out in talk.js.
{
  // Failures that won't go away by trying again.
  const NO_USE = ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"];
  const NOTICES = {
    absent: "Small talk only: real conversation needs the version on claude.ai.",
    not_granted: "Small talk only, until you let the game use Claude.",
    rate_limited: "Too much talk at once. Give it a minute.",
  };

  /** `player()` is where the player is. `onEnd` is called when a conversation is over. `launch` starts a talk: see talk.js. */
  function createChat({ staff, player, launch, onEnd }) {
    const bubble = document.getElementById("chat");
    const words = bubble.querySelector(".words");
    const form = bubble.querySelector("form");
    const box = bubble.querySelector("input");
    const name = bubble.querySelector(".who");
    const notice = bubble.querySelector(".notice");
    let ask = null; // Claude, once it is known to be there
    let talk = null;
    let closing = 0; // seconds until the bubble goes, once the last word is said
    let waiting = false;
    let noticed = new Set();

    globalThis.claude?.use("sample").then((sample) => (ask = sample), () => {});

    /** Say `line` for them. With no `patience` left that is the last of it. */
    function show(line, over) {
      words.textContent = line;
      words.classList.remove("thinking");
      form.hidden = over;
      closing = over ? 2.2 + line.length / 18 : 0;
    }

    /** `start` comes from manners.js: who answered, what they said and how long they'll stay. */
    function open(start) {
      if (talk) end();
      const { who, line, patience, spare, hearing } = start;
      name.textContent = `${who.who.first}, ${who.who.job.title}`;
      notice.hidden = true;
      bubble.hidden = false;
      talk = { person: who, live: patience > 0, talk: patience > 0 && launch({ person: who, patience, opener: line, spare, hearing, ask: () => ask }), hearing, verdict: null };
      show(line, !talk.live);
      box.value = "";
      if (talk.live) box.focus();
      if (hearing) summon();
    }

    function ponder() {
      waiting = true;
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
      show(say, false);
    }

    function end() {
      if (!talk) return;
      const { person, live, talk: held, hearing, verdict } = talk;
      talk = null;
      waiting = false;
      closing = 0;
      bubble.hidden = true;
      if (live) {
        const offence = held.unexplained();
        held.finish();
        if (hearing) staff.closeHearing(verdict, player());
        else staff.endChat(person);
        if (offence) staff.accuse(person, offence, player());
      }
      onEnd();
    }

    /** They have had enough, whatever you were typing. */
    function cutOff(line) {
      if (!talk) return;
      talk.cut = true;
      show(line, true);
      document.getElementById("game").focus();
    }

    function warn(code) {
      const text = NOTICES[code];
      if (!text || noticed.has(code)) return;
      noticed.add(code);
      notice.textContent = text;
      notice.hidden = false;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = box.value.trim();
      if (!text || waiting || !talk?.live) return;
      const now = talk;
      box.value = "";
      notice.hidden = true;
      ponder();
      const { say, end: over, failed, offence, slip, verdict } = await now.talk.reply(text);
      // Walking off before they answer doesn't unsay it.
      if (offence && !now.hearing) staff.accuse(now.person, offence, player());
      if (failed && NO_USE.includes(failed)) ask = null;
      if (slip && !now.hearing) staff.slip(now.person, slip, player());
      if (talk !== now || now.cut) return; // it ended in the meantime
      waiting = false;
      now.verdict = verdict;
      warn(NO_USE.includes(failed) ? "not_granted" : failed);
      show(say, over);
      if (over) document.getElementById("game").focus();
    });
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
      if (closing && (closing -= dt) <= 0) {
        end();
        return;
      }
      if (talk.live && !talk.person.withPlayer) {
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
      active: () => Boolean(talk?.live),
      thinking: () => waiting,
    };
  }

  Object.assign(globalThis, { createChat });
}

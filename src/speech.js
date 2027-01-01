// Voices. The people are spoken by Claude's four voices, and the player can answer aloud and
// have it written down. Only the version on claude.ai can do either. Everywhere else, and
// whenever somebody says no, the words are on the screen and there's a box to type in.
{
  // Only one of the four is a man's voice, so all the men share it, at different speeds.
  const VOICES = { buttery: "Buttery: a man, warm, British", airy: "Airy: a woman, bright, Canadian", glassy: "Glassy: a woman, clear, British", rounded: "Rounded: a woman, soft, French" };
  const GROUPS = { man: "Men", young: "Women, young", "middle-aged": "Women, middle-aged", old: "Women, older" };
  const USUAL = { man: "buttery", young: "airy", "middle-aged": "glassy", old: "rounded" };
  const PAUSE = 4000; // a silence this long ends your turn. Shorter ones are for effect
  const KEY = "bizsim-voice";

  /** Which voice, and how fast: from sex, age, and how somebody is made. */
  function voiceOf(person, chosen = USUAL) {
    const group = person.sex === "woman" ? person.age : "man";
    const steady = { young: 1.09, "middle-aged": 1.02, old: 0.92 }[person.age] ?? 1;
    const own = ((String(person.name).split("").reduce((sum, c) => sum + c.charCodeAt(0), 0) % 7) - 3) * 0.013;
    const lively = ((person.traits?.extraversion ?? 50) - 50) / 900;
    const rate = Math.round(Math.max(0.8, Math.min(1.2, steady + own + lively)) * 100) / 100;
    return { voice: VOICES[chosen[group]] ? chosen[group] : USUAL[group] ?? "buttery", rate };
  }

  /** Split what's too long for one breath of the machine, at the end of a sentence. */
  function pieces(text, most = 1800) {
    const out = [];
    let rest = String(text);
    while (rest.length > most) {
      const cut = Math.max(rest.lastIndexOf(". ", most), rest.lastIndexOf("? ", most), rest.lastIndexOf("! ", most));
      const at = cut > most / 3 ? cut + 1 : most;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    return rest ? [...out, rest] : out;
  }

  // ---- words that were spoken, and what the machine made of them

  const ALLOWANCE = `

(Some of the player's words above, who is the apprentice in the office, were said aloud and written down by a machine. It mishears words, names and figures, leaves out punctuation, and keeps every false start. Take the likeliest meaning from the context and go by that. Never remark on the grammar, an odd word or a wrong name, never be puzzled or offended by what is plainly the machine's slip, and never mark it down. What they clearly meant still counts, kind or rude, right or wrong. Only if this is a conversation and a sentence can't be made out at all, ask them to say it again, and hold nothing against them. Reply in the form that was asked for.)`;
  const plain = (text) => String(text).toLowerCase().replace(/['\u2019]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  /** Whether any of what was `spoken` is in `text`, even if some of it was put right by hand. The last few count even when they're short. */
  function holds(text, spoken) {
    const all = ` ${plain(text)} `;
    return spoken.some((said, n) => {
      const words = plain(said).split(" ").filter(Boolean);
      if (words.length < 4) return words.length > 0 && n >= spoken.length - 2 && all.includes(` ${words.join(" ")} `);
      return words.some((_, at) => at + 4 <= words.length && all.includes(` ${words.slice(at, at + 4).join(" ")} `));
    });
  }
  /** The computer's own way of typing what you say, for where the game has no microphone. */
  function otherWay(agent = globalThis.navigator?.userAgent ?? "") {
    if (/iPhone|iPad|Android/i.test(agent)) return "the microphone on your keyboard";
    if (/Windows/i.test(agent)) return "the Windows key and H";
    if (/Mac/i.test(agent)) return "your Mac's dictation (Edit, then Start Dictation)";
    return "your computer's own dictation";
  }

  /** `use(name)` finds a capability. `muted()` is the game's sound switch, `hush(on)` turns the office down. */
  function createSpeech({ use = (name) => globalThis.claude?.use(name), muted = () => false, hush = () => {}, store = globalThis.localStorage, page = globalThis.document } = {}) {
    const prefs = { on: true, voices: { ...USUAL } };
    try {
      const saved = JSON.parse(store?.getItem(KEY) ?? "{}");
      prefs.on = saved.on ?? true;
      Object.assign(prefs.voices, saved.voices);
    } catch {
      // Storage can be off; the choice then lasts until the page closes.
    }
    const save = () => {
      try {
        store?.setItem(KEY, JSON.stringify(prefs));
      } catch {
        // See above.
      }
    };
    let tts = null;
    let mic = null;
    let count = 0;
    let tired = 0; // when the voices may try again, after being told to wait
    let refused = false;
    let sought = false; // whether we've been told if there's a microphone
    const starts = new Map(); // id -> what to do when the line begins
    const watchers = new Set();
    const tell = () => watchers.forEach((watch) => watch());
    const found = (name, then) => Promise.resolve().then(() => use(name)).then((it) => { if (it) then(it); }, () => {}).then(tell);

    const spoken = []; // what the player said aloud lately, as it was written down
    function remember(text) {
      if (spoken.length && text.startsWith(spoken.at(-1))) spoken.pop(); // the same words, and more
      spoken.push(text);
      if (spoken.length > 60) spoken.shift();
    }
    // The computer's own dictation puts in several words at a time. Fingers don't.
    page?.addEventListener?.("input", ({ data, inputType = "", target }) => {
      if (/\S\s+\S/.test(data ?? "") && /^insert(Text|CompositionText|FromDictation)$/.test(inputType) && target?.value) remember(target.value);
    });
    /** Claude as before, but told to make allowances whenever it's shown words that were spoken. */
    const forgive = (claude) => claude && new Proxy(claude, {
      apply(target, self, [asked, ...rest]) {
        const last = Array.isArray(asked) ? asked.at(-1) : null;
        const whole = last ? asked.map(({ content }) => (typeof content === "string" ? content : "")).join("\n") : asked;
        if (typeof (last ? last.content : asked) !== "string" || !holds(whole, spoken)) return target(asked, ...rest);
        return target(last ? [...asked.slice(0, -1), { ...last, content: last.content + ALLOWANCE }] : asked + ALLOWANCE, ...rest);
      },
    });

    found("tts", (it) => {
      tts = it;
      it.onLine?.(({ id }) => starts.get(id)?.());
    });

    const canSpeak = () => Boolean(tts) && !refused;
    const willSpeak = () => canSpeak() && prefs.on && !muted() && Date.now() > tired;

    /**
     * Say it aloud. `begun` is called when the voice starts. Resolves to true once it has been
     * said, or to { trouble } if it couldn't be, with a sentence for the player or null.
     */
    async function say(person, text, begun = () => {}) {
      if (!willSpeak()) return { trouble: null };
      const { voice, rate } = voiceOf(person, prefs.voices);
      const lines = pieces(text).map((part) => ({ id: `line-${++count}`, text: part, voice, rate, language: "en" }));
      starts.set(lines[0].id, begun);
      hush(true);
      try {
        await tts.add(lines);
        return true;
      } catch (error) {
        const code = error?.code;
        if (code === "rate_limited") tired = Date.now() + 5 * 60000;
        if (code === "not_granted") refused = true;
        tell();
        return { stopped: code === "stopped" || code === "viewer_stopped", trouble: code === "rate_limited" ? "The voices need a rest: Claude's allowance for now is used up. The words still come." : null };
      } finally {
        starts.delete(lines[0].id);
        if (!starts.size) hush(false);
      }
    }
    const quiet = () => {
      try {
        Promise.resolve(tts?.stop()).catch(() => {});
      } catch {
        // Nothing was being said.
      }
    };

    // ---- the player's own voice

    let turn = null; // { words, guess, on, patience, timer, onWords, end }
    const heard = () => {
      if (!turn) return;
      turn.onWords(turn.words.trim(), turn.guess.trim());
      clearTimeout(turn.timer);
      if (turn.patience && (turn.words + turn.guess).trim()) turn.timer = setTimeout(() => finish(), turn.patience);
    };
    const WHY = {
      not_granted: `The microphone is off for the game. You can type, or try ${otherWay()}.`, dismissed: "Say yes when it asks about dictation, and press Talk again.",
      rate_limited: "The microphone wants a minute's rest. Type for now.", unavailable: `Dictation isn't working just now. You can type, or try ${otherWay()}.`,
    };
    let barred = false;
    function settle(reason, trouble = null) {
      if (!turn) return;
      const it = turn;
      turn = null;
      clearTimeout(it.timer);
      hush(false);
      const text = `${it.words} ${it.guess}`.replace(/\s+/g, " ").trim();
      if (text) remember(text);
      it.end({ text, seconds: it.began ? (Date.now() - it.began) / 1000 : 0, reason, trouble });
      tell();
    }
    async function finish() {
      if (!turn || turn.closing) return;
      turn.closing = true;
      const mine = turn;
      clearTimeout(mine.timer);
      try {
        await mic.stop(); // waits for the last words
      } catch {
        // It had stopped by itself.
      }
      if (turn === mine) settle("stopped");
    }
    found("dictation", (it) => {
      mic = it;
      it.onPartial(({ text }) => {
        if (!turn) return;
        turn.guess = text;
        heard();
      });
      it.onFinal(({ text }) => {
        if (!turn) return;
        turn.words += text;
        turn.guess = "";
        heard();
      });
      it.onState(({ state, reason }) => {
        if (!turn) return;
        if (state === "listening") {
          turn.began ??= Date.now();
          turn.onOpen?.();
        } else if (state === "idle" && turn.began && !turn.closing) settle(reason ?? "ended");
      });
    }).then(() => (sought = true));

    /**
     * Listen until four seconds of silence, or until finish(). It must be called straight from
     * a click or a key. Resolves to { text, seconds, reason, trouble }. With `patience: 0`
     * silence doesn't end it.
     */
    function listen({ onWords, onOpen, patience = PAUSE }) {
      if (!mic || turn) return Promise.resolve({ text: "", seconds: 0, reason: "busy", trouble: null });
      quiet();
      hush(true);
      return new Promise((end) => {
        turn = { words: "", guess: "", patience, onWords, onOpen, end };
        const mine = turn;
        let going;
        try {
          going = mic.start({ language: "en" });
        } catch (error) {
          going = Promise.reject(error);
        }
        tell();
        Promise.resolve(going).catch((error) => {
          if (error?.code === "not_granted") barred = true;
          if (turn === mine) settle("failed", WHY[error?.code] ?? "The microphone didn't start. You can type instead.");
        });
      });
    }

    return {
      say, quiet, listen, finish, forgive, prefs, VOICES, GROUPS,
      canSpeak, willSpeak, canHear: () => Boolean(mic) && !barred, deaf: () => sought && !mic, listening: () => Boolean(turn),
      cancel() {
        if (!turn) return;
        settle("cancelled");
        try {
          Promise.resolve(mic.stop()).catch(() => {});
        } catch {
          // See above.
        }
      },
      set(change) {
        if (change.on !== undefined) prefs.on = change.on;
        Object.assign(prefs.voices, change.voices);
        if (!prefs.on) quiet();
        save();
        tell();
      },
      /** Told when something becomes possible, or stops being. Returns a way to stop watching. */
      watch(then) {
        watchers.add(then);
        return () => watchers.delete(then);
      },
    };
  }

  /** For whoever has nothing to say anything with. */
  const SILENCE = {
    say: async () => ({ trouble: null }), quiet() {}, listen: async () => ({ text: "", seconds: 0, reason: "absent", trouble: null }), finish() {}, cancel() {}, set() {}, watch: () => () => {},
    canSpeak: () => false, willSpeak: () => false, canHear: () => false, deaf: () => true, forgive: (claude) => claude, listening: () => false, prefs: { on: false, voices: {} }, VOICES, GROUPS,
  };

  Object.assign(globalThis, { createSpeech, voiceOf, SILENCE, speechParts: { pieces, PAUSE, holds, otherWay, ALLOWANCE } });
}

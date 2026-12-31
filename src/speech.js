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

  /** `use(name)` finds a capability. `muted()` is the game's sound switch, `hush(on)` turns the office down. */
  function createSpeech({ use = (name) => globalThis.claude?.use(name), muted = () => false, hush = () => {}, store = globalThis.localStorage } = {}) {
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
    const starts = new Map(); // id -> what to do when the line begins
    const watchers = new Set();
    const tell = () => watchers.forEach((watch) => watch());
    const found = (name, then) => Promise.resolve().then(() => use(name)).then((it) => { if (it) then(it); }, () => {}).then(tell);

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
      not_granted: "The microphone is off for the game. You can type instead.", dismissed: "Say yes when it asks about dictation, and press Talk again.",
      rate_limited: "The microphone wants a minute's rest. Type for now.", unavailable: "Dictation isn't working just now. You can type instead.",
    };
    let barred = false;
    function settle(reason, trouble = null) {
      if (!turn) return;
      const it = turn;
      turn = null;
      clearTimeout(it.timer);
      hush(false);
      it.end({ text: `${it.words} ${it.guess}`.replace(/\s+/g, " ").trim(), seconds: it.began ? (Date.now() - it.began) / 1000 : 0, reason, trouble });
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
    });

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
      say, quiet, listen, finish, prefs, VOICES, GROUPS,
      canSpeak, willSpeak, canHear: () => Boolean(mic) && !barred, listening: () => Boolean(turn),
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
    canSpeak: () => false, willSpeak: () => false, canHear: () => false, listening: () => false, prefs: { on: false, voices: {} }, VOICES, GROUPS,
  };

  Object.assign(globalThis, { createSpeech, voiceOf, SILENCE, speechParts: { pieces, PAUSE } });
}

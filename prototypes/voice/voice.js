// Hearing the player and speaking for the people. Three ways to speak: Claude's voices, the
// computer's own, or none, when the words simply appear at reading pace.
{
  const VOICES = ["buttery", "airy", "glassy", "rounded"];
  function createVoice({ onLine, onIdle, onNote }) {
    let tts = null, own = false, run = 0, lines = new Map(), waiting = [], busy = false, open = 0;
    const synth = globalThis.speechSynthesis;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    globalThis.claude?.use("tts").then((t) => {
      tts = t;
      t?.onLine(({ id }) => lines.has(id) && onLine(lines.get(id)));
      ready.tts = Boolean(t);
      ready.changed?.();
    }, () => {});
    const ready = { tts: null, changed: null };

    /** Add one person's words to what is being said. */
    function say(line) {
      const now = run;
      open++;
      const over = () => { if (now !== run) return; open--; if (!open && !holding) onIdle(); };
      if (tts && !own) {
        const id = `l${Math.random().toString(36).slice(2, 9)}`;
        lines.set(id, line);
        tts.add([{ id, text: line.text, voice: CAST[line.who].voice, rate: CAST[line.who].rate, language: "en", gapBeforeMs: line.more ? 0 : 250 }]).then(over, (e) => {
          if (now !== run) return;
          if (e.code !== "stopped") { onNote(e.code === "rate_limited" ? "The voices need a rest: the hourly allowance is used up for now. The words still appear." : `No sound (${e.code}).`); waiting.push({ line, over, silent: true }); pump(); } else over();
        });
      } else { waiting.push({ line, over }); pump(); }
    }
    async function pump() {
      if (busy) return;
      busy = true;
      const now = run;
      while (waiting.length && now === run) {
        const { line, over, silent } = waiting.shift();
        onLine(line);
        if (own && !silent && synth) await aloud(line); else await wait(700 + line.text.length * 55);
        over();
      }
      if (now === run) busy = false;
    }
    function aloud(line) {
      return new Promise((resolve) => {
        const english = synth.getVoices().filter((v) => v.lang.startsWith("en"));
        const u = new SpeechSynthesisUtterance(line.text);
        const at = Object.keys(CAST).indexOf(line.who);
        if (english.length) u.voice = english[at % english.length];
        u.pitch = [1.05, 0.85, 1.25, 0.7, 1.15][at];
        u.rate = CAST[line.who].rate;
        u.onend = u.onerror = resolve;
        synth.speak(u);
        setTimeout(resolve, 3000 + line.text.length * 110); // some computers never say when they've finished
      });
    }
    let holding = false;
    return {
      VOICES, ready, say,
      /** More is on its way, so silence isn't the end. */
      hold() { holding = true; },
      release() { holding = false; if (!open) onIdle(); },
      stop() { run++; open = 0; busy = false; holding = false; waiting = []; tts?.stop().catch(() => {}); synth?.cancel(); },
      own(on) { own = on; },
      count: () => (synth?.getVoices() ?? []).filter((v) => v.lang.startsWith("en")).length,
    };
  }

  /** The player's microphone. `start()` must be called straight from a click or a key. */
  function createEar({ onWords, onEnd }) {
    let d = null, settled = "", guess = "", pause = 0, failed = false;
    const ear = { ready: null, changed: null, auto: true, on: false };
    const show = () => {
      onWords(settled.trim(), guess);
      clearTimeout(pause);
      if (ear.auto && ear.on && settled.trim() && !guess) pause = setTimeout(() => ear.stop(), 2200);
    };
    globalThis.claude?.use("dictation").then((it) => {
      d = it;
      ear.ready = Boolean(d);
      d?.onPartial(({ text }) => { guess = text; show(); });
      d?.onFinal(({ text }) => { settled += text; guess = ""; show(); });
      d?.onState(({ state, reason }) => {
        if (state === "listening") ear.on = true;
        if (state !== "idle") return ear.changed?.(state);
        clearTimeout(pause);
        const was = ear.on;
        ear.on = false;
        if (was && !failed) onEnd(settled.trim(), reason);
        ear.changed?.(state, reason);
      });
      ear.changed?.("idle");
    }, () => { ear.ready = false; ear.changed?.("idle"); });
    if (!globalThis.claude) ear.ready = false;
    ear.start = () => { settled = guess = ""; failed = false; return d.start({ language: "en" }).catch((e) => { failed = true; throw e; }); };
    ear.stop = () => d?.stop();
    return ear;
  }
  Object.assign(globalThis, { createVoice, createEar });
}

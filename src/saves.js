// The saved games: every career in progress, with the backup file. A career keeps itself, and
// there's no going back to how it was. The page opens from the title screen, and with K in the office, where one can also resign.
// Clicking a career plays it, there and then.
{
  /** What a list says about a game, from the game itself. Nothing here may give away how it ends. */
  function aboutGame({ choices, run, about }) {
    return {
      firm: run.firm ?? firmName(run.seed),
      track: choices?.role ?? "ceo",
      when: createLedger(run.history).nameOf(run.month),
      year: Math.ceil(run.month / 12),
      over: ["over", "fired", "resigned"].includes(run.phase),
      boss: about?.boss ?? null,
    };
  }

  const roleOf = (about) => `${about.track.toUpperCase()}’s apprentice`;
  const titleOf = ({ name, kind, about }) => name ?? (kind === "point" ? about.when : about.firm ?? roleOf(about));
  const dateOf = (about) => (about.over ? "Your verdict is waiting." : `${about.when}, year ${about.year}`);
  /** The line under a save's name. */
  function factsOf(save) {
    const { kind, about } = save;
    const name = titleOf(save);
    const career = kind === "career";
    return [name === about.firm ? null : about.firm, career && name !== roleOf(about) ? roleOf(about) : null, career && about.boss ? `with ${about.boss}` : null, name === about.when ? `year ${about.year}` : dateOf(about)].filter(Boolean).join(" · ");
  }
  const kept = (stamp) => new Date(stamp).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  /** Hand the player a file. False if they said no. */
  async function handOver(filename, text) {
    if (globalThis.claude?.use) {
      const downloads = await claude.use("downloads");
      if (!downloads) throw new Error("Files can't be downloaded here. Open the game in a browser on a computer.");
      try {
        await downloads.save({ filename, data: new Blob([text], { type: "application/json" }) });
        return true;
      } catch (error) {
        if (error?.code === "declined") return false;
        throw new Error(error?.code === "rate_limited" ? "One download at a time. Try again in a moment." : "The file couldn't be downloaded here. Try the game in a browser on a computer.");
      }
    }
    const href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    make("a", { href, download: filename }).click();
    setTimeout(() => URL.revokeObjectURL(href), 5000);
    return true;
  }

  /**
   * `office()` is whether a game is being played, and `game()` is that game as it stands. `onPlay(id)` is called to play
   * another save: from the office, once it has been made the one to go on with; `onLeave` to go back to the title screen, and
   * `record` reads or, given one, adds to what earlier careers used up.
   */
  function createSaves({ panel, button, store, playing: office, game, flush, record, onAsk, onOpen, onClose, onPlay, onLeave, onResign, onChange }) {
    let busy = false;
    let asking = null; // the save whose name is being changed, or that's about to be deleted: { id, what }
    let notice = null; // { text, bad }

    const isOpen = () => !panel.hidden;
    function close() {
      if (panel.hidden || busy) return;
      panel.hidden = true;
      asking = notice = null;
      onClose();
    }
    function open() {
      onOpen();
      panel.hidden = false;
      fill();
      panel.focus();
    }

    /** Do something that takes a moment, and say how it went. */
    async function act(doing, work) {
      if (busy) return;
      busy = true;
      notice = { text: doing, wait: true };
      fill();
      try {
        const text = await work();
        notice = text ? { text } : null;
      } catch (error) {
        notice = { text: error.message, bad: true };
      }
      busy = false;
      asking = null;
      if (isOpen()) {
        fill();
        panel.focus();
      }
      onChange();
    }

    const press = (words, onclick, props = {}) => make("button", { type: "button", disabled: busy, onclick, ...props }, words);

    function entry(save) {
      const { id, kind, stamp, playing } = save;
      const name = titleOf(save);
      const mine = playing && office();
      const words = [make("b", {}, name), make("span", {}, factsOf(save)), make("small", {}, mine ? `You’re playing this one. It saved itself ${kept(stamp)}.` : `Saved ${kept(stamp)}`)];
      const relic = kind === "point"; // from when there were moments to go back to
      const box = make("li", { className: playing ? "playing" : "" }, mine || relic || asking?.id === id ? words : press(words, () => play(id), { className: "load", title: "Play this" }));
      if (asking?.id === id && asking.what === "name") {
        const field = make("input", { type: "text", maxLength: 60, value: name, "aria-label": "New name" });
        box.append(make("form", { className: "row", onsubmit: (e) => { e.preventDefault(); const to = field.value.trim(); act("Renaming", async () => void (await store.rename(id, to))); } }, field, make("button", { type: "submit", disabled: busy }, "Rename"), press("Cancel", () => ask(null))));
        return box;
      }
      if (asking?.id === id) {
        const go = press("Delete it", () => act("Deleting", async () => { if (!(await store.remove(id))) throw new Error("That couldn't be deleted. Try again."); return `“${name}” is gone.`; }), { className: "danger" });
        box.append(make("p", {}, relic ? "Delete this for good?" : "Delete this career for good? A backup made before you last played it can't bring it back."), make("div", { className: "row" }, go, press("Cancel", () => ask(null))));
        return box;
      }
      box.append(make("div", { className: "row" },
        relic ? null : press("Rename", () => ask({ id, what: "name" }), { className: "link", "aria-label": `Rename ${name}` }),
        mine ? null : press("Delete", () => ask({ id, what: "delete" }), { className: "link", "aria-label": `Delete ${name}` })));
      return box;
    }

    function ask(what) {
      asking = what;
      notice = null;
      fill();
      (panel.querySelector(".resigning button:last-child") ?? panel.querySelector("li input") ?? panel.querySelector("li p + .row button") ?? panel).focus();
      panel.querySelector("li input")?.select();
    }

    /** Straight into a save. In the office, the game being played is kept first. */
    function play(id) {
      if (busy) return;
      if (!office()) {
        close();
        return onPlay(id);
      }
      act("Opening", async () => {
        await flush();
        await store.open(id);
        onPlay(id);
      });
    }

    const download = () => act("Making the file", async () => {
      await flush();
      const text = await store.backup(record());
      return (await handOver(`bizsim-backup-${new Date().toISOString().slice(0, 10)}.json`, text)) ? "The backup has been handed to your browser." : "No file was saved.";
    });

    const restore = (file) => act("Reading the backup", async () => {
      const { added, already, record: extra } = await store.restore(await file.text());
      record(extra);
      return `${added ? `${added} ${added === 1 ? "save was" : "saves were"} brought back.` : "Nothing was brought back."}${already ? ` ${already} ${already === 1 ? "is" : "are"} already here, or ${already === 1 ? "has" : "have"} been played since the backup was made.` : ""}`;
    });

    function fill() {
      const top = panel.scrollTop;
      const careers = store.all();
      const relics = store.relics();
      const file = make("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: () => file.files[0] && restore(file.files[0]) });
      panel.replaceChildren(...[
        make("header", {}, make("h2", {}, "Saved games"), press("×", close, { className: "close", "aria-label": "Close saved games" })),
        make("p", { role: "status", className: notice?.bad ? "alert" : notice?.wait ? "thinking" : "" }, notice?.text ?? ""),
        make("h3", {}, "Careers"),
        office() && make("p", {}, "The game saves itself as you play: after every month, every piece of work and every big event. What's done is done, so there's no going back to an earlier day."),
        careers.length ? make("ul", { className: "saves" }, careers.map(entry)) : make("p", {}, "None yet."),
        relics.length ? make("h3", {}, "Old saved moments") : null,
        relics.length ? make("p", {}, "These are from when you could go back to a moment. They can't be played now.") : null,
        relics.length ? make("ul", { className: "saves" }, relics.map(entry)) : null,
        make("h3", {}, "Backup"),
        make("p", {}, store.everywhere() ? "Your careers are on your claude.ai account. A backup is a copy of all of them as they are now, in case one is lost." : "Your careers are only in this browser just now. A backup is a copy of all of them as they are now, in case one is lost."),
        make("div", { className: "row" }, careers.length ? press("Download a backup", download) : null, press("Restore from a backup", () => file.click()), file),
        office() && make("h3", {}, "Resign"),
        office() && (asking?.what === "resign"
          ? make("div", {}, make("p", {}, "This ends the career for good, today. You go straight to the debrief, where everything is revealed."), make("div", { className: "row resigning" }, press("Hand in your notice", () => { asking = null; close(); onResign(); }, { className: "danger" }), press("Cancel", () => ask(null))))
          : make("div", {}, make("p", {}, "End the run now, and get your results as if you'd finished."), make("div", { className: "row" }, press("Resign", () => ask({ what: "resign" }))))),
        office() && make("div", { className: "row" }, press("Leave for the title screen", () => act("Saving", async () => { await flush(); onLeave(); }))),
      ].filter(Boolean));
      panel.scrollTop = top;
    }

    panel.addEventListener("keydown", (e) => {
      e.stopPropagation();
      const typing = e.target.tagName === "INPUT";
      if (e.key === "Escape" && asking && !busy) ask(null);
      else if (e.key === "Escape" || (e.code === "KeyK" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) close();
    });
    button.addEventListener("click", () => (isOpen() ? close() : onAsk()));
    const update = () => (button.hidden = !office());
    /** Show for a moment that the game has saved itself. */
    let blinking = 0;
    function blink() {
      const label = button.querySelector("span");
      label.textContent = "Saved";
      button.classList.add("saved");
      clearTimeout(blinking);
      blinking = setTimeout(() => {
        label.textContent = "Saves";
        button.classList.remove("saved");
      }, 2500);
    }
    return { update, blink, open, close, isOpen, refresh: () => isOpen() && !busy && !asking && fill() };
  }

  Object.assign(globalThis, { createSaves, aboutGame, saveWords: (save) => ({ name: titleOf(save), text: factsOf(save) }) });
}

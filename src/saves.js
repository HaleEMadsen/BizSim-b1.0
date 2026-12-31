// The saved games: every career in progress and every moment kept by hand, with the backup
// file. It opens from the title screen, and with K in the office, where one can also resign.
{
  /** What a list says about a game, from the game itself. Nothing here may give away how it ends. */
  function aboutGame({ choices, run, about }) {
    return {
      track: choices?.role ?? "ceo",
      when: createLedger(run.history).nameOf(run.month),
      year: Math.ceil(run.month / 12),
      over: ["over", "fired", "resigned"].includes(run.phase),
      boss: about?.boss ?? null,
    };
  }

  const titleOf = ({ name, kind, about }) => name ?? (kind === "point" ? about.when : `${about.track.toUpperCase()}’s apprentice`);
  const dateOf = (about) => (about.over ? "Your verdict is waiting." : `${about.when}, year ${about.year}`);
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
   * `office()` is whether a game is being played, and `game()` is that game as it stands. `onPlay` is called once another
   * save has been made the one to go on with, `onLeave` to go back to the title screen, and
   * `record` reads or, given one, adds to what earlier careers used up.
   */
  function createSaves({ panel, button, store, playing: office, game, flush, record, onAsk, onOpen, onClose, onPlay, onLeave, onResign, onChange }) {
    let busy = false;
    let asking = null; // the save whose name is being changed, or that's about to be deleted: { id, what }
    let notice = null; // { text, bad }
    let typed = "";

    const isOpen = () => !panel.hidden;
    function close() {
      if (panel.hidden || busy) return;
      panel.hidden = true;
      asking = notice = null;
      typed = "";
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
      const { id, kind, about, stamp, playing } = save;
      const name = titleOf(save);
      const facts = [kind === "career" ? `${about.track.toUpperCase()} track` : null, about.boss && kind === "career" ? `with ${about.boss}` : null, name === about.when ? `Year ${about.year}` : dateOf(about)].filter(Boolean).join(" · ");
      const box = make("li", { className: playing ? "playing" : "" }, make("b", {}, name), make("span", {}, facts), make("small", {}, playing && office() ? "You’re playing this one. It saves itself." : `Saved ${kept(stamp)}`));
      if (asking?.id === id && asking.what === "name") {
        const field = make("input", { type: "text", maxLength: 60, value: name, "aria-label": "New name" });
        box.append(make("form", { className: "row", onsubmit: (e) => { e.preventDefault(); const to = field.value.trim(); act("Renaming", async () => void (await store.rename(id, to))); } }, field, make("button", { type: "submit", disabled: busy }, "Rename"), press("Cancel", () => ask(null))));
        return box;
      }
      if (asking?.id === id) {
        const go = asking.what === "delete" ? press("Delete it", () => act("Deleting", async () => { if (!(await store.remove(id))) throw new Error("That couldn't be deleted. Try again."); return `“${name}” is gone.`; }), { className: "danger" }) : press("Go back to it", () => play(id));
        box.append(make("p", {}, asking.what === "delete" ? "Delete this for good?" : "Your career goes back to this moment. Where it is now is saved first, as “Before you went back”."), make("div", { className: "row" }, go, press("Cancel", () => ask(null))));
        return box;
      }
      const mine = playing && office();
      box.append(make("div", { className: "row" },
        mine ? null : press(kind === "career" ? "Play" : "Go back to this", () => (kind === "point" && store.all().some((each) => each.id === save.of) ? ask({ id, what: "back" }) : play(id)), { "aria-label": `${kind === "career" ? "Play" : "Go back to"} ${name}` }),
        press("Rename", () => ask({ id, what: "name" }), { className: "link", "aria-label": `Rename ${name}` }),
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

    const play = (id) => act("Opening", async () => {
      await flush();
      await store.open(id);
      onPlay();
    });

    const keepMoment = () => act("Saving", async () => {
      const now = game();
      const name = typed.trim() || null;
      await flush();
      await store.mark(now, name);
      typed = "";
      return `Saved${name ? ` as “${name}”` : ""}.`;
    });

    const download = () => act("Making the file", async () => {
      await flush();
      const text = await store.backup(record());
      return (await handOver(`bizsim-backup-${new Date().toISOString().slice(0, 10)}.json`, text)) ? "The backup has been handed to your browser." : "No file was saved.";
    });

    const restore = (file) => act("Reading the backup", async () => {
      const { added, already, record: extra } = await store.restore(await file.text());
      record(extra);
      return `${added ? `${added} ${added === 1 ? "save was" : "saves were"} brought back.` : "Nothing new in that file."}${already ? ` ${already} ${already === 1 ? "was" : "were"} here already.` : ""}`;
    });

    function fill() {
      const top = panel.scrollTop;
      const saves = store.all();
      const [careers, points] = ["career", "point"].map((kind) => saves.filter((each) => each.kind === kind));
      const file = make("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: () => file.files[0] && restore(file.files[0]) });
      panel.replaceChildren(...[
        make("header", {}, make("h2", {}, "Saved games"), press("×", close, { className: "close", "aria-label": "Close saved games" })),
        make("p", { role: "status", className: notice?.bad ? "alert" : notice?.wait ? "thinking" : "" }, notice?.text ?? ""),
        office() && make("form", { onsubmit: (e) => { e.preventDefault(); keepMoment(); } },
          make("h3", {}, make("label", { htmlFor: "save-name" }, "Save this moment")),
          make("div", { className: "row" }, make("input", { id: "save-name", type: "text", maxLength: 60, value: typed, placeholder: "Name it, if you like", oninput: (e) => { typed = e.target.value; } }), make("button", { type: "submit", disabled: busy }, "Save"))),
        make("h3", {}, "Careers"),
        careers.length ? make("ul", { className: "saves" }, careers.map(entry)) : make("p", {}, "None yet."),
        make("h3", {}, "Saved moments"),
        points.length ? make("ul", { className: "saves" }, points.map(entry)) : make("p", {}, office() ? "None yet. Save one before a decision you might want back." : "None yet. Press K in the office to save one."),
        make("h3", {}, "Backup"),
        make("p", {}, store.everywhere() ? "Your saves are on your claude.ai account. A backup is a copy of all of them, in one file." : "Your saves are only in this browser just now. A backup is a copy of all of them, in one file."),
        make("div", { className: "row" }, saves.length ? press("Download a backup", download) : null, press("Restore from a backup", () => file.click()), file),
        office() && make("h3", {}, "Resign"),
        office() && (asking?.what === "resign"
          ? make("div", {}, make("p", {}, "This ends the career for good, today. You go straight to the debrief, where everything is revealed. If you might want it back, save this moment first."), make("div", { className: "row resigning" }, press("Hand in your notice", () => { asking = null; close(); onResign(); }, { className: "danger" }), press("Cancel", () => ask(null))))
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
    return { update, open, close, isOpen, refresh: () => isOpen() && !busy && !asking && fill() };
  }

  Object.assign(globalThis, { createSaves, aboutGame, gameLine: (save) => [save.name, dateOf(save.about)].filter(Boolean).join(": ") });
}

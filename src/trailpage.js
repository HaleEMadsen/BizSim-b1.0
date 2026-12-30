// In writing: the player's own notes and what they've promised. The lines are theirs, the
// date is the game's, and nothing can be changed afterwards. With Google connected, a note
// can be a real document, and the whole record can be copied into one.
{
  const PROMPT = "When, where, what was said, what you did, who else was there.";

  /** Somewhere to write a note. `then` is called with it once it's written. */
  function noteBox({ run, google, who = null, event = null, place = "", keep, then, leave = null }) {
    const words = make("textarea", { rows: 5, maxLength: 1500, placeholder: PROMPT, "aria-label": "Your note" });
    const name = who === null ? null : run.person(who).first;
    const trouble = make("p", { className: "alert", hidden: true, role: "status" });
    const write = (kind) => {
      if (!words.value.trim()) return words.focus();
      const note = run.trail.add({ kind, who, text: words.value, event });
      keep();
      then(note);
    };
    const row = make("div", { className: "row" }, make("button", { type: "button", onclick: () => write("self") }, "Keep it in my drawer"), name && make("button", { type: "button", onclick: () => write("sent") }, `Email it to ${name}`), leave && make("button", { type: "button", onclick: () => then(null) }, leave));
    const box = make("div", { className: "note-box" }, words, trouble, row);
    google?.ready().then((yes) => {
      if (!yes) return;
      const doc = make("button", { type: "button", onclick: async () => {
        doc.disabled = true;
        doc.textContent = "Making it";
        const month = run.ledger.nameOf(run.state.month);
        try {
          const file = await google.doc({ title: `Note, ${month}${name ? `: ${run.person(who).name}` : ""}`, blocks: [`${month}${place ? `, ${place}` : ""}`, ...(words.value.trim() ? [words.value.trim()] : PROMPT.split(/, |\./).filter(Boolean).map((x) => `${x.charAt(0).toUpperCase()}${x.slice(1)}: `))] });
          (run.state.files ??= []).push({ ...file, mark: null, m: run.state.month, tab: null });
          const note = run.trail.add({ kind: "self", who, text: "", event, doc: { id: file.id, url: file.url, title: file.title } });
          keep();
          then(note);
        } catch (error) {
          doc.disabled = false;
          doc.textContent = "Write it in Google Docs";
          trouble.textContent = error.message;
          trouble.hidden = false;
        }
      } }, "Write it in Google Docs");
      row.insertBefore(doc, leave ? row.lastChild : null);
    });
    return box;
  }

  /** One note, as it's shown anywhere. */
  function noteCard(run, note) {
    return make("article", { className: "written" }, make("small", {}, [run.ledger.nameOf(note.m), note.name && (note.kind === "sent" ? `sent to ${note.name}` : `about ${note.name}`)].filter(Boolean).join(", ")), note.doc ? make("p", {}, make("a", { className: "out", href: note.doc.url, target: "_blank", rel: "noopener" }, note.doc.title)) : paragraphs(note.text));
  }

  /** Every Google file that notes point to, read now: { note id: its words }. */
  async function readNotes(google, notes) {
    const out = {};
    await Promise.all(notes.filter((note) => note.doc).map(async (note) => {
      out[note.id] = await google.readDoc(note.doc.id).catch(() => "");
    }));
    return out;
  }

  function createTrailPage({ run: current, google, keep, show }) {
    const STATUS = { open: "Not done yet", kept: "Kept", late: "Late, but done", broken: "Never done", released: "Let off" };

    function page(put, heading) {
      const run = current();
      const { notes, promises } = run.trail;
      put(...heading("In writing", "Your own notes. Each is dated the month you write it, and can't be changed afterwards. If it ever comes to an argument, this is what you'll have."));
      const people = run.crew.people.slice().filter((p) => p !== run.boss).sort((a, b) => a.name.localeCompare(b.name));
      const slot = make("div", {});
      const about = make("select", { "aria-label": "Who it's about" }, make("option", { value: "" }, "Nobody in particular"), people.map((p) => make("option", { value: p.id }, `${p.name}, ${p.job.title}`)));
      const fresh = () => slot.replaceChildren(noteBox({ run, google, who: about.value === "" ? null : Number(about.value), keep, then: () => show("trail") }));
      about.onchange = fresh;
      fresh();
      put(make("section", { className: "papers" }, make("h3", {}, "Write something down"), make("label", { className: "attach" }, make("span", {}, "It's about"), about), slot));
      if (promises.length) put(make("h3", {}, "What you said you'd do"), make("p", { className: "note" }, "People remember these. To make good on one, go back and tell them."), make("ul", { className: "file-list" }, promises.slice().reverse().map((x) => make("li", {},
        make("div", {}, make("b", {}, `\u201c${x.text}\u201d`), make("small", {}, `To ${x.name}, ${run.ledger.nameOf(x.m)}`)),
        x.status === "open" && x.m === run.state.month && !x.key ? make("button", { type: "button", className: "link", onclick: () => { run.trail.strike(x.id); keep(); show("trail"); } }, "That wasn't a promise") : make("small", {}, STATUS[x.status])))));
      put(make("h3", {}, "The file"));
      if (!notes.length) return put(make("p", {}, "Nothing yet."));
      const row = make("div", { className: "row" });
      google?.ready().then((yes) => yes && row.append(make("button", { type: "button", onclick: async (e) => {
        const button = e.target;
        button.disabled = true;
        button.textContent = "Copying";
        try {
          const file = await google.doc({ title: `In writing, to ${run.ledger.nameOf(run.state.month)}`, blocks: notes.flatMap((note) => [{ h: `${run.ledger.nameOf(note.m)}${note.name ? `: ${note.name}${note.kind === "sent" ? " (sent)" : ""}` : ""}` }, note.doc ? note.doc.title : note.text]) });
          button.replaceWith(make("a", { className: "out", href: file.url, target: "_blank", rel: "noopener" }, "Open the copy in Google Docs"));
        } catch (error) {
          button.disabled = false;
          button.textContent = "Copy it all to Google Docs";
          row.append(make("small", { className: "alert" }, error.message));
        }
      } }, "Copy it all to Google Docs")));
      put(row, ...notes.slice().reverse().map((note) => noteCard(run, note)));
    }
    return { page };
  }

  Object.assign(globalThis, { createTrailPage, noteBox, noteCard, readNotes });
}

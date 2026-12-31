// The inbox on the player's computer: folders, search, stars, threads, and somewhere to answer.
// What arrives, and what comes of answering, is decided in inbox.js. What a message about work
// offers to do is the desk's business.
{
  const FOLDERS = [["inbox", "Inbox"], ["other", "Other"], ["starred", "Starred"], ["sent", "Sent"], ["archive", "Archive"], ["bin", "Bin"]];
  const EMPTY = { inbox: "Nothing here. Enjoy it.", other: "Nothing. Nobody has lost an umbrella this month.", starred: "Star a message, and it's easy to find again.", sent: "You haven't written to anybody yet.", archive: "Nothing put away yet.", bin: "Empty, and clean." };
  const plain = (text) => String(text).replace(/\s+/g, " ").trim();

  /** `actions(item)` adds whatever a message lets the player do about their work. */
  function createInboxPage({ run: current, portrait, put, show, badge, keep, effect, actions }) {
    let folder = "inbox";
    let search = "";
    let run = null;

    const nameOf = (item) => item.sender?.name ?? (item.from === null ? "The office" : item.by ?? run.person(item.from).name);
    const dateOf = (item) => {
      const [month, year] = run.ledger.nameOf(item.m).split(" ");
      return Math.ceil(item.m / 12) === Math.ceil(run.state.month / 12) ? `${run.inbox.dayOf(item)} ${month.slice(0, 3)}` : `${month.slice(0, 3)} ${year}`;
    };
    const stateOf = (item) => {
      if (item.task) return { open: "To do", done: "Done" }[run.state.work[item.task]?.status] ?? null;
      if (item.kind === "trade" && run.outside.mayAnswer(item.trade)) return "Answer?";
      return null;
    };
    const star = (item, after) => make("button", { type: "button", className: `star ${item.star ? "on" : ""}`, "aria-pressed": String(Boolean(item.star)), "aria-label": item.star ? "Take the star off" : "Star it", onclick: () => { item.star = !item.star; keep(true); after(); } }, item.star ? "★" : "☆");

    // ---- the list

    function rows(box) {
      const wanted = search.trim().toLowerCase();
      if (folder === "sent" && !wanted) {
        const sent = run.inbox.state.sent.slice().reverse();
        box.replaceChildren(...(sent.length ? sent.map((x) => make("li", {}, make("details", {}, make("summary", {}, make("b", {}, `To: ${x.to}`), make("span", {}, make("em", {}, x.subject), ` ${plain(x.text)}`), make("small", {}, run.ledger.nameOf(x.m).replace(/^(\w{3})\w*/, "$1"))), ...paragraphs(x.text)))) : [make("li", { className: "none" }, EMPTY.sent)]));
        return;
      }
      // A search looks at every message but those in the bin.
      const found = wanted ? run.state.mail.filter((item) => item.folder !== "bin" && `${nameOf(item)} ${item.subject} ${item.text}`.toLowerCase().includes(wanted)) : run.inbox.list(folder);
      // What people said and what the player wrote down can be looked for here too.
      const rest = wanted.length > 1 ? searchPapers(run, wanted).filter((x) => x.open[0] !== "post") : [];
      const others = rest.map((x) => make("li", {}, make("i", { className: "star" }), make("button", { type: "button", className: "open", onclick: () => show(...x.open) }, make("b", {}, x.from), make("span", {}, make("em", {}, x.title), ` ${plain(x.bit)}`), make("small", {}, run.ledger.nameOf(Math.max(1, x.m)).replace(/^(\w{3})\w*/, "$1")))));
      box.replaceChildren(...(found.length || others.length ? [...found.slice().reverse().map((item) => {
        const state = stateOf(item);
        return make("li", { className: item.read ? "" : "new" }, star(item, () => rows(box)), make("button", { type: "button", className: "open", onclick: () => show("post", item.id) },
          make("b", {}, nameOf(item)), make("span", {}, make("em", {}, item.subject), ` ${plain(item.text)}`), state && make("i", { className: state === "Done" ? "done" : "" }, state), make("small", {}, dateOf(item))));
      }), ...others] : [make("li", { className: "none" }, wanted ? "Nothing with those words in it. People can only find what they were told or wrote down." : EMPTY[folder])]));
    }

    function list() {
      const box = make("ul", { className: "mails" });
      const tabs = make("div", { className: "folders", role: "group", "aria-label": "Folders" });
      const all = make("button", { type: "button", className: "link", onclick: () => { for (const item of run.inbox.list(folder)) item.read = true; keep(true); show("post"); } }, "Mark all of these as read");
      const count = (id) => (id === "sent" ? 0 : run.inbox.list(id).filter((item) => !item.read).length);
      const fill = () => {
        tabs.replaceChildren(...FOLDERS.map(([id, label]) => make("button", { type: "button", className: id === folder && !search ? "on" : "", "aria-pressed": String(id === folder && !search), onclick: () => { folder = id; search = ""; field.value = ""; fill(); } }, label, ["inbox", "other"].includes(id) && count(id) ? make("i", {}, String(count(id))) : null)));
        all.hidden = Boolean(search) || count(folder) < 2;
        rows(box);
      };
      const field = make("input", { type: "search", placeholder: "Search your post, your notes and what you've been told", "aria-label": "Search your post, your notes and what you've been told", value: search, oninput: (e) => { search = e.target.value; fill(); } });
      put(make("div", { className: "mailbar" }, make("h2", {}, "Inbox"), field), tabs, all, box);
      fill();
    }

    // ---- one message

    /** The answers on offer, if it can be answered, and what came back if it was. */
    function answering(item) {
      const box = make("section", { className: "replies" });
      const fill = () => {
        const back = (said, reply) => box.replaceChildren(make("blockquote", {}, make("p", { className: "you" }, said), make("footer", {}, "You")), ...(reply ? [make("div", { className: "came" }, ...paragraphs(reply))] : []));
        const offer = (options, choose) => box.replaceChildren(make("div", { className: "ways" }, options.map(([id, text]) => make("button", { type: "button", onclick: () => { effect("sent"); choose(id); keep(); fill(); } }, text))));
        if (item.kind === "favour") {
          const f = run.ambitions.state.list[item.want]?.favour;
          if (!f) return;
          const said = FAVOUR_REPLIES.find(([id]) => id === f.reply);
          if (said) back(said[1], f.said);
          else offer(FAVOUR_REPLIES, (id) => run.ambitions.favour(item.want, id));
        } else if (item.kind === "trade") {
          const t = run.outside.answered(item.trade);
          if (t?.answer) back(TRADE_ANSWERS.find(([id]) => id === t.answer)[1], t.said);
          else if (run.outside.mayAnswer(item.trade)) offer(TRADE_ANSWERS, (id) => run.outside.reply(item.trade, id));
        } else if (item.reply) back(item.reply.text, item.reply.back);
        else if (item.missed) box.replaceChildren(make("p", { className: "note" }, "You never answered this one."));
        else {
          const options = run.inbox.replies(item);
          if (options.length) offer(options, (id) => run.inbox.reply(item.id, id));
        }
      };
      fill();
      return box;
    }

    function message(item) {
      item.read = true;
      const { inbox } = run;
      const kept = inbox.folderOf(item);
      const back = () => show("post");
      const move = (to) => () => { inbox.move(item, to); keep(true); back(); };
      const again = () => show("post", item.id);
      const known = item.from !== null && !item.sender;
      const gone = known && item.by && item.by !== run.person(item.from).name;
      const all = ["noise", "chatter", "news", "buried"].includes(item.kind) || (item.want !== undefined && item.kind === "news");
      put(
        make("div", { className: "mailtools" }, make("button", { type: "button", className: "link", onclick: back }, `← ${search ? "Back to what you searched for" : FOLDERS.find(([id]) => id === folder)[1]}`),
          star(item, again), kept === "archive" || kept === "bin" ? make("button", { type: "button", onclick: move(null) }, "Put it back") : make("button", { type: "button", onclick: move("archive") }, "Archive"),
          kept !== "bin" && make("button", { type: "button", disabled: inbox.needed(item), title: inbox.needed(item) ? "It's still waiting for you" : "", onclick: move("bin") }, "Delete"),
          make("button", { type: "button", onclick: () => { item.read = false; keep(true); back(); } }, "Mark as unread")),
        make("h2", {}, item.subject),
        make("div", { className: "from" }, known && !gone ? badge(run, portrait, item.from) : make("div", { className: "badge" }, make("div", {}, make("b", {}, nameOf(item)), make("span", {}, gone ? "No longer here" : item.sender ? "From outside" : "To everybody"))),
          make("small", {}, `<${inbox.addressOf(item)}>`, make("br"), `To ${all ? "everybody" : "you"}, ${inbox.dayOf(item)} ${run.ledger.nameOf(item.m)}`)),
        make("div", { className: "words" }, ...paragraphs(item.text)),
      );
      if (item.thread?.length) put(make("div", { className: "thread" }, item.thread.map((x) => make("div", {}, make("b", {}, x.name), make("small", {}, " to everybody"), ...paragraphs(x.text)))));
      put(answering(item), item.note && make("p", { className: "note" }, item.note));
      actions(item);
    }

    /** The page. `viewing` is the id of a message, or null for the list. */
    function page(viewing) {
      if (run !== current()) [run, folder, search] = [current(), "inbox", ""];
      const item = viewing && run.state.mail.find((x) => x.id === viewing);
      if (item) message(item);
      else list();
    }
    return { page };
  }

  globalThis.createInboxPage = createInboxPage;
}

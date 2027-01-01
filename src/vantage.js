// What the player had to go on: what a task asks for, which papers and people could help with it,
// which of them they used, and where in the office things are. The Oracle reads it, so that it can
// say how a problem might be gone about. It holds only what the player could have seen: who has a
// view, which is in the notebook, but not what that view is until they've been told or it's over.
{
  const clip = (value, most) => {
    const text = String(value ?? "").replace(/\s+/g, " ").trim();
    return text.length > most ? `${text.slice(0, most).replace(/\s+\S*$/, "")}\u2026` : text;
  };
  const WHERE = { cfo: "Finance", coo: "Operations", sales: "Sales & Marketing", hr: "People & Legal", lobby: "the lobby", executive: "the corner office" };
  const BOOKS = { finance: "the finance pack (every closed quarter: statements, each account by month, headcount)", customers: "the customer workbook (revenue by month, the larger customers, the funnel, support)" };
  const PAGES = { files: "Files", books: "The books", sales: "Customers", people: "People", news: "World news" };
  const placed = (p) => `${p.name} (${[p.job.title, p.remote ? "works from home" : p.job.rank < 3 ? WHERE[p.job.dept] : null].filter(Boolean).join(", ")})`;
  const nameOf = (run, m) => run.ledger.nameOf(Math.max(1, m));

  /** What a paper is called, from how library/ names it: "finance", or "report:4:cfo". */
  function paperName(run, name) {
    const [kind, n, dept] = name.split(":");
    return BOOKS[kind] ?? (kind === "report" ? `the quarter ${n} report by ${run.headOf(dept)?.name ?? "a head of department"}` : kind);
  }

  /** Who the notebook says is worth asking about a piece of work: people, and nothing of what they'd say. */
  function worthAsking(run, work, t) {
    if (run.intent?.isVague(work.key)) return [];
    const heads = Object.keys(t.views ?? {}).map((dept) => run.headOf(dept));
    const knowers = (t.clues ?? []).map(([who]) => run.knower?.(who));
    const before = work.kind === "parley" ? (t.asks ?? []).map((title) => run.holder?.(title)) : [];
    return [...new Set([...heads, ...knowers, ...before])].filter((p) => p && p !== run.boss && p.name !== work.talks?.who?.name);
  }
  /** What the player has been told. When and where is in newer saves only. */
  const toldBy = (run, note, most) => `${note.name} (${note.title}${note.m ? `, asked in ${nameOf(run, note.m)}${note.at ? ` ${note.at.startsWith("at ") ? "" : "in "}${note.at}` : ""}` : ""}): ${JSON.stringify(clip(note.say ?? note.text, most))}`;

  /** Whether a paper was opened while there was still time for it to help, or null if nobody kept count. */
  function opened(run, name, work) {
    const looked = run.journal?.looks?.();
    if (!looked) return null;
    const until = work.done ?? run.state.month;
    if (looked.since > work.given) return null;
    return [name, `${name}@${work.key}`].some((key) => (looked.pages[`files/${key}`] ?? []).some((m) => m >= work.given && m <= until));
  }
  const papersOf = (run, work, t) => (t.papers ?? []).map((name) => {
    const was = opened(run, name, work);
    return `${paperName(run, name)}${was === null ? "" : was ? ", which they opened" : ", which they haven't opened from Files on the office computer"}`;
  });

  /** One open piece of work as the player sees it. */
  function openWork(run, work) {
    const t = run.task?.(work.key);
    if (!t) return `- "${work.title}"`;
    const head = `"${work.title}" (${globalThis.AREAS?.[work.area] ?? work.area}), given in ${nameOf(run, work.given)}, due ${nameOf(run, work.due)}.`;
    const vague = run.intent?.view(work.key);
    if (vague) return `${head}\n  All they've been told: ${JSON.stringify(clip(vague.text, 500))} It isn't clear yet. The ${run.boss.job.title} is the one to ask what it's for.`;
    const owed = run.waiting?.view(work.key);
    const people = worthAsking(run, work, t);
    const asked = new Set(work.notes.map((n) => n.name));
    const rest = people.filter((p) => !asked.has(p.name));
    const papers = papersOf(run, work, t);
    return [
      head,
      `  The task: ${clip(owed ? run.waiting.brief(work.key) : t.brief, 900)}`,
      t.write || t.ask ? `  To hand in: ${clip([t.ask, t.write].filter(Boolean).join(" "), 300)}` : null,
      t.table ? `  A table comes with it: ${clip(t.table.map((row) => row.join(" | ")).join(" / "), 500)}` : null,
      t.calc?.length ? `  Sums to work out: ${t.calc.map(([label]) => label).join("; ")}.` : null,
      papers.length ? `  Papers that come with it: ${papers.join("; ")}.` : null,
      owed ? `  Still missing: ${owed.what}, which ${placed(owed.p)} has to send.` : null,
      work.notes.length ? `  What they've been told so far: ${work.notes.map((n) => toldBy(run, n, 320)).join(" ")}` : null,
      rest.length ? `  Worth asking and not asked yet, by the notebook: ${rest.map(placed).join("; ")}.` : people.length ? "  They've asked everybody that the notebook names." : null,
      work.questions?.length ? `  Asked of the ${run.boss.job.title}: ${work.questions.map((q) => `${JSON.stringify(clip(q.ask, 160))}, and the answer was ${JSON.stringify(clip(q.say, 200))}`).join("; ")}` : null,
    ].filter(Boolean).join("\n");
  }

  /** What was to hand for work that's done. Once the mark is final, what the others would have said is no secret. */
  function pastWork(run, work, t) {
    const sealed = run.sealed?.(work.key);
    const asked = new Set(work.notes.map((n) => n.name));
    const rest = worthAsking(run, work, t).filter((p) => !asked.has(p.name));
    const papers = papersOf(run, work, t);
    const sayings = new Map([...Object.entries(t.views ?? {}).map(([dept, text]) => [run.headOf(dept), text]), ...(t.clues ?? []).map(([who, text]) => [run.knower?.(who), text])]);
    return [
      `WHAT THEY HAD TO GO ON`,
      papers.length ? `- Papers that came with it: ${papers.join("; ")}.` : "- No papers came with it.",
      t.table ? `- A table: ${clip(t.table.map((row) => row.join(" | ")).join(" / "), 500)}` : null,
      ...work.notes.map((n) => `- Told by ${toldBy(run, n, 320)}`),
      ...rest.map((p) => `- Not asked, though the notebook named them: ${placed(p)}.${!sealed && sayings.get(p) ? ` They'd have said: ${JSON.stringify(clip(sayings.get(p), 260))}` : ""}`),
    ].filter(Boolean).join("\n");
  }

  /** What was on the player's desk when something happened, and whether anybody in it could have helped with that. */
  function deskThen(run, entry, names) {
    const work = (run.all?.() ?? []).filter((w) => w.status !== "later" && w.kind !== "surprise" && w.given <= entry.m && (w.done ?? run.state.month) >= entry.m);
    return work.slice(0, 5).map((w) => {
      const t = run.task(w.key);
      const people = t ? worthAsking(run, w, t) : [];
      const here = people.filter((p) => names.has(p.name));
      const asked = new Set(w.notes.map((n) => n.name));
      return `- "${w.title}"${w.done === entry.m ? " (handed in that month, so perhaps already by then)" : ""}${t && !run.intent?.isVague(w.key) ? `: ${clip(t.brief, 220)}` : ""}${here.length ? ` IN THIS VERY MOMENT: ${here.map((p) => `${p.name} is worth asking about it, and ${asked.has(p.name) ? "has been asked" : "hasn't been asked"}`).join("; ")}.` : people.length ? ` Worth asking: ${people.map((p) => p.name).join(", ")}.` : ""}`;
    });
  }

  /** An urgent matter or a crisis that's going on now. */
  function urgent(run) {
    const out = [];
    const s = run.surprise?.();
    if (s) {
      const heard = new Set(s.heard.map((h) => h.who));
      const known = [...new Set(s.who.map((title) => run.holder(title)).filter(Boolean))];
      out.push(`URGENT, AGAINST THE CLOCK: "${s.title}". ${clip(s.brief, 500)} ${s.over ? "The time is up, but a late report still counts." : `About ${Math.max(1, Math.round(s.left / 60))} minutes left.`} Who might know: ${known.map((p) => `${placed(p)}${heard.has(p.id) ? ", asked" : ", not asked yet"}`).join("; ")}.${s.heard.length ? ` Told so far: ${s.heard.map((h) => `${h.name}: ${JSON.stringify(clip(h.say, 260))}`).join(" ")}` : ""}`);
    }
    const c = run.crises?.view?.();
    if (c) out.push(`A CRISIS IS GOING ON: "${c.title}". ${clip(c.brief, 500)}`);
    return out.join("\n") || null;
  }

  /** What they've picked up besides, which they could use. */
  function pickedUp(run) {
    const { state } = run;
    const tips = Object.entries(state.tips ?? {}).filter(([key, text]) => key !== "seen" && typeof text === "string").slice(-4).map(([key, text]) => `- ${run.person?.(Number(key.split("-")[0]))?.name ?? "Somebody"}, in confidence: ${JSON.stringify(clip(text, 220))}`);
    const caught = (state.overheard ?? []).filter((x) => x.m > state.month - 4).slice(-4).map((x) => `- Overheard, ${x.who.join(" and ")}: ${JSON.stringify(clip(x.text, 220))}`);
    const vows = (state.promises ?? []).filter((x) => x.status === "open").slice(-5).map((x) => `- Promised to ${x.name}, and still open: ${JSON.stringify(clip(x.text, 160))}`);
    return [...vows, ...tips, ...caught];
  }

  /** Where the player is, who's in the same room, and what they've looked at lately. */
  function whereabouts(run) {
    const here = run.journal?.place?.();
    const looked = run.journal?.looks?.();
    const now = run.state.month;
    const pages = Object.entries(looked?.pages ?? {}).filter(([, months]) => months.includes(now)).map(([key]) => key);
    const rooms = pages.filter((key) => key.startsWith("room/")).map((key) => key.slice(5));
    const apps = Object.entries(PAGES).filter(([id]) => pages.some((key) => key === id || key.startsWith(`${id}/`))).map(([, name]) => name);
    const walls = pages.filter((key) => key.startsWith("page/")).map((key) => `"${key.slice(5)}"`);
    return [
      here?.room ? `Just now the player is ${here.room.startsWith("at ") ? "" : "in "}${here.room}.${here.near.length ? ` In the same room: ${here.near.map((p) => `${p.name} (${p.title}${p.doing ? `, ${p.doing}` : ""})`).join("; ")}.` : " Nobody else is there."}` : null,
      rooms.length ? `Rooms they've been in this month: ${rooms.join(", ")}.` : null,
      looked && looked.since <= now ? `Looked at this month: ${[...apps, ...walls].join(", ") || "none of the company's figures or papers"}.` : null,
    ].filter(Boolean).join(" ");
  }

  /** What there is in the office for anybody with a question, and whom to see about what. */
  function directory(run) {
    const desks = (globalThis.knowhowParts?.DESKS ?? []).map(([, title, what]) => [run.holder?.(title), what]).filter(([p]) => p);
    return `On the player's computer: Files (${BOOKS.finance}; ${BOOKS.customers}; the heads' reports on each quarter), The books (statements and charts), Customers (the funnel, churn, support), People (who's who), World news, a Glossary, Work (the tasks, where the ${run.boss.job.title} will answer up to three questions on each), In writing (their own notes and promises), and Quill, an assistant that explains things. In their notebook (J): who has a view on each task, and what they've been told. Cabinets, boards and shelves around the office can be read.
Heads of department: ${["cfo", "coo", "sales", "hr"].map((dept) => run.headOf?.(dept)).filter(Boolean).map(placed).join("; ")}.
Whom to see about what: ${desks.map(([p, what]) => `${what}: ${p.name}`).join("; ")}.`;
  }

  Object.assign(globalThis, { vantage: { openWork, pastWork, deskThen, urgent, pickedUp, whereabouts, directory, worthAsking } });
}

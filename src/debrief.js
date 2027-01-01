// The sealed file, opened once a run is over: what people were like, whose side they were on, what
// they'd said about the player, what was going on behind the work, and what everybody across a table
// would have settled for. All of it is read from the game as it stands and none of it is made up.
// The last page shows it (see debriefpage.js), and the Oracle answers questions from it.
{
  const TRAITS = ["competence", "integrity", "conscientiousness", "agreeableness", "neuroticism", "openness", "extraversion", "gossip", "beauty"];
  const list = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] ?? "nobody");
  const round = (value) => Math.round(value) || 0;
  const signed = (value) => `${round(value) < 0 ? "\u2212" : ""}${Math.abs(round(value))}`;
  const upper = (text) => text.charAt(0).toUpperCase() + text.slice(1);

  /** Everybody still there at the end, as they really were. */
  function everybody({ crew }) {
    const { people } = crew;
    return people.map((p) => ({
      id: p.id, name: p.name, title: p.job.title, rank: p.job.rank, traits: Object.fromEntries(TRAITS.map((trait) => [trait, round(p.traits[trait])])), politics: round(p.politics), regard: round(p.regard),
      allies: crew.allies(p).map((q) => q.name), enemies: crew.enemies(p).map((q) => q.name), against: people.filter((q) => q !== p && crew.isEnemy(q, p)).map((q) => q.name), hunch: p.hunch ?? null,
    }));
  }

  /** Whoever the player worked for. */
  function theBoss(run, all) {
    const { boss, ceo, career } = run;
    const b = all[boss.id];
    return [
      { head: `${b.name}, as they really were`, text: `${upper(ceo.voice).replace(/\.?$/, ".")}` },
      { head: "What they thought of you", text: `They liked you ${signed(b.regard)}, on a scale from \u2212100 to 100, and trusted you ${round(career.state.trust)} out of 100. The two aren't the same, and only the second got you promoted.` },
      { head: "Whom they leaned on", text: `On their side: ${list(b.allies)}. They had their doubts about ${list(b.enemies)}. ${b.against.length ? `And ${list(b.against)} had doubts about them.` : "Nobody was against them."}` },
    ];
  }

  /** What was said about the player when they weren't there, the worst first. */
  function behindYou({ crew, boss }, all) {
    const first = all.filter((p) => p.hunch).map((p) => ({ head: p.name, tag: p.regard < -12 ? "Still didn't like you at the end" : p.regard > 12 ? "Liked you by the end" : "Had no strong view by the end", text: `Had a feeling about you before you'd said a word: ${p.hunch}.` }));
    const said = crew.people.flatMap((p) => crew.known(p).filter((fact) => fact.from && fact.from !== p).map((fact) => ({ weight: Math.abs(fact.sting ?? 0) + (fact.grave ? 5 : 0) + p.job.rank / 2 + (p === boss ? 2 : 0), head: `${fact.from.name} to ${p.name}`, tag: "", text: `\u201c${fact.text}\u201d` })));
    return [...said.sort((a, b) => b.weight - a.weight).slice(0, 14).map(({ weight, ...item }) => item), ...first.slice(0, 8)];
  }

  /** Moves against the player, and what only looked like one. */
  function against(run) {
    const { self, signs, ends } = run.sidelined.state;
    const when = (m) => run.ledger.nameOf(m);
    const items = signs.map((sign) => {
      const { subject, real, fair } = SIGNS.find((x) => x.id === sign.id);
      return { head: `\u201c${subject}\u201d`, tag: when(sign.m), text: sign.real ? `It was meant. ${real}` : `It meant nothing. ${fair}` };
    });
    const why = (x) => (x.cause === "rival" ? `${x.name} had been telling ${run.boss.first} that you weren't up to it.` : "The work had been poor for a while, and nobody had told you plainly.");
    if (self) items.unshift({ head: "You were being eased out", tag: `Since ${when(self.m0)}`, text: `${why(self)} It hadn't come to a head yet.` });
    for (const end of ends) items.unshift({ head: { thaw: "They'd wanted you gone, and thought better of it", stayed: "They tried to let you go, and you stayed", out: "You were eased out" }[end.how], tag: when(end.m), text: why(end) });
    for (const due of run.dealings.state.due.filter((x) => ["claimed", "righted"].includes(x.kind))) items.push({ head: `${due.by} took the credit`, tag: "", text: `For \u201c${due.title}\u201d. ${due.name} ${due.kind === "righted" ? "had put it right" : "knew"}, and hadn't told you yet.` });
    for (const item of run.trouble.list.filter((x) => x.kind === "moment" && x.status === "coming" && x.erupts)) items.push({ head: `A complaint was on its way: ${item.title}`, tag: "", text: `${item.name} was going to bring it up again. You'd have needed your notes.` });
    return items;
  }

  /** The heads' ambitions and the smaller dramas underneath. */
  function schemes(run) {
    const wants = run.ambitions.reveal().map((x) => ({ head: `${x.name}, ${x.title}`, tag: x.label, text: `${x.truth} ${x.guessed} ${x.end}${x.used ? ` ${x.used}` : ""}` }));
    const early = run.ambitions.state.list.filter((x) => !x.step && !x.over).map((x) => ({ head: `${x.cast.a.name}, ${x.cast.a.title}`, tag: AMBITIONS.find((y) => y.id === x.id).label, text: "It was still only a wish. They hadn't done anything about it." }));
    return { wants, early, dramas: run.lore.reveal(run.state.left.map((x) => x.id)).map((x) => ({ head: list(x.names), tag: "", text: x.text })) };
  }

  /** What lay under the quarterly meetings that the player was asked about, or might have been. */
  const meetings = (run) => run.reading.state.list.map((item) => {
    const u = UNDERCURRENTS.find((x) => x.id === item.id);
    return { head: `The meeting in ${run.ledger.nameOf(item.m)}`, tag: item.result ? "" : "You never heard how this came out", text: `${u.truth(item.cast)} What gave it away: ${u.tells.charAt(0).toLowerCase()}${u.tells.slice(1)}` };
  });

  /** Every envelope, including those that were never fought over. */
  const envelopes = (run) => run.all().filter((w) => w.kind === "parley" && w.talks?.env).map((w) => {
    const { env, who, result, firm } = w.talks;
    const kase = caseOf(w.id);
    const best = bestDeal(env);
    const lies = env.bluffs.map((b) => `\u201c${b.say}\u201d ${b.so}`);
    return {
      head: `${w.title}, with ${who.name}${firm ? ` of ${firm}` : ""}`, tag: result?.deal ? `You settled at ${figureOf(result.deal.price)}` : "No deal",
      text: `On the figure alone they'd have gone to ${figureOf(env.reserve)}. ${kase.own ? "The letter" : `${run.ceo.job === "CFO" ? "The CFO" : "The CEO"}'s limit`} was ${figureOf(env.limit)}. What they really wanted besides: ${env.trades.find((t) => t.id === env.wants).label}. ${best ? `The best deal there was: ${tableParts.describe(kase, env, best)}.` : "There was no deal to be had within the limit."}${lies.length ? ` Not true, if they said it: ${lies.join(" ")}` : ""}`,
    };
  });

  /** Favours that the heads asked, where the reason hadn't come out yet. */
  const favours = (run) => run.sidelined.state.cases.filter((c) => c.status !== "over").map((c) => {
    const r = run.sidelined.partsOf(c);
    return { head: `Why ${r.a.name} wanted ${r.b.name} gone`, tag: "", text: EASINGS.find((e) => e.id === c.id).truth(r) };
  });

  /** What somebody had been asked and had left half said. */
  const unsaid = (run) => run.all().flatMap((w) => (w.notes ?? []).filter((note) => note.left).map((note) => ({ head: note.name, tag: `On \u201c${w.title}\u201d`, text: `What they left out: ${note.left}` })));

  /**
   * The whole file: { groups, people }. A group is { id, title, note, items: [{ head, tag, text }] },
   * and none is empty. `shown` marks what the last page already has a place of its own for.
   */
  function openFile(run) {
    const people = everybody(run);
    const { wants, early, dramas } = schemes(run);
    const flaw = run.blindspot.reveal();
    const groups = [
      { id: "boss", title: `${run.boss.first}, underneath`, note: "Whom you'd been working for.", items: theBoss(run, people) },
      { id: "flaw", shown: true, title: `What nobody said about ${run.boss.first}`, items: flaw ? [{ head: flaw.name, tag: "", text: `${flaw.what} ${flaw.ending}` }] : [] },
      { id: "wants", shown: true, title: "What the heads of department were really after", items: wants },
      { id: "early", title: "What they'd only begun to want", note: "You left before it came to anything.", items: early },
      { id: "dramas", title: "What went on behind the work", note: "None of it ever touched the company's results.", items: dramas },
      { id: "against", title: "Against you, or so it looked", note: "Which signs were meant, and which weren't.", items: against(run) },
      { id: "manners", title: "On their best behaviour", note: "People make an effort for somebody new. These were the ones for whom it was an effort.", items: run.guise?.reveal((m) => run.ledger.nameOf(Math.min(m, run.ledger.months))) ?? [] },
      { id: "behind", title: "What they said when you weren't there", note: "Nobody chooses their first impression. The rest you had a hand in.", items: behindYou(run, people) },
      { id: "meetings", title: "Under the meetings", note: "Who held the power, and who was keeping something back.", items: meetings(run) },
      { id: "envelopes", title: "The envelopes", note: "What the other side would have settled for.", items: envelopes(run) },
      { id: "favours", title: "Favours, and the reason behind them", note: "It hadn't come out yet.", items: favours(run) },
      { id: "unsaid", title: "Half answers", note: "People told you something, and not all of it.", items: unsaid(run) },
      { id: "untold", shown: true, title: "What you never found out", items: run.trouble.untold().map((x) => ({ head: x.title, tag: x.who, text: `${x.keeper ? `${x.keeper} knew. ` : ""}${x.text}` })) },
    ].filter((group) => group.items.length);
    return { groups, people };
  }

  /** The file in plain words, for the Oracle. */
  function tellFile({ groups, people }) {
    const said = groups.map((group) => `## ${group.title}\n${group.items.map((x) => `- ${x.head}${x.tag ? ` (${x.tag})` : ""}: ${x.text}`).join("\n")}`);
    const who = people.map((p) => `- ${p.name}, ${p.title}. Thought of the player: ${p.regard}. ${TRAITS.map((trait) => `${trait} ${p.traits[trait]}`).join(", ")}, politics ${p.politics}. Allies: ${p.allies.join(", ") || "none"}. Saw as enemies: ${p.enemies.join(", ") || "nobody"}.`);
    return `${said.join("\n\n")}\n\n## Everybody (traits from 1 to 100, 50 is ordinary; politics from 1, progressive, to 100, conservative; what they thought of the player from -100 to 100)\n${who.join("\n")}`;
  }

  const COMMON = new Set("about after against also because been before being could does doing done ever from have here just like made make many more most much need never only other over really said same should some such than that their them then there these they thing think this those through very want wanted were what when where which while whom whose will with without would your yours work people company player".split(" "));
  const wordsOf = (text) => [...new Set((text.toLowerCase().match(/[\p{L}\d']{4,}/gu) ?? []).filter((word) => !COMMON.has(word)))];
  /** How many of the question's words turn up in a text. */
  const matches = (words, text) => {
    const low = text.toLowerCase();
    return words.filter((word) => low.includes(word)).length;
  };

  /** Without Claude: the lines in the file that the question seems to be about. */
  function lookUp({ groups, people }, question, most = 3) {
    const words = wordsOf(question);
    const lines = [
      ...people.map((p) => ({ name: p.name, text: `${p.name}, ${p.title}: thought ${signed(p.regard)} of you. Competence ${p.traits.competence}, integrity ${p.traits.integrity}. On their side: ${list(p.allies)}. Against, as they saw it: ${list(p.enemies)}.` })),
      ...groups.flatMap((group) => group.items.map((x) => ({ name: `${x.head} ${x.tag ?? ""} ${group.title}`, text: `${x.head}: ${x.text}` }))),
    ];
    return lines.map((line) => ({ text: line.text, score: matches(words, line.name) * 3 + matches(words, line.text) })).filter((line) => line.score > 1).sort((a, b) => b.score - a.score).slice(0, most).map((line) => line.text);
  }

  Object.assign(globalThis, { openFile, tellFile, debriefParts: { TRAITS, wordsOf, matches, lookUp, signed } });
}

// Getting through whatever drama a month brings, well or badly, for tests that play whole careers.
const { CRISES, CRISIS_TURNS, CRISIS_CALLS, CRISIS_AMENDS, EASINGS } = globalThis;

/** The crisis in hand, from wherever it is to its end. Returns its result. */
async function crisis(run, well = true) {
  const { crises } = run;
  if (!crises.view()) crises.hurry();
  for (let guard = 0; guard < 12; guard++) {
    const page = crises.view();
    if (!page) return crises.last();
    const from = CRISES.find((c) => c.id === page.id);
    if (well) for (const fact of from.facts.filter((f) => f.ask)) {
      const p = run.holder(fact.ask);
      const topic = run.topics(p).find((t) => t.key === `crisis:${fact.id}`);
      if (topic) run.hear(p, topic, topic.text);
    }
    if (page.step === "say") {
      const stance = Object.fromEntries(from.facts.map((f) => [f.id, well ? (f.hush ? "leave" : "say") : f.right && f.vital ? "leave" : "say"]));
      await crises.publish(stance, well ? "Something went wrong this morning, and it was our fault. We've stopped it. We don't yet know everything, and we'll tell you more by six tonight. If you're worried, ring us and a person will answer. We're sorry." : "All is well.");
      continue;
    }
    const pool = { move: from.move.pick, after: from.after.pick, amend: CRISIS_AMENDS, turn: CRISIS_TURNS.find((t) => t.title === page.ask)?.pick, call: CRISIS_CALLS.find((c) => c.id === run.state.crises.now.call).pick }[page.step];
    crises.choose(pool.findIndex((p) => p[1] === (well ? 3 : Math.min(...pool.map((q) => q[1])))));
  }
  throw new Error("the crisis never ended");
}

/** Any favour that a head has asked. */
async function favours(run, well = true) {
  for (const item of run.sidelined.waiting()) {
    if (well) for (const p of run.crew.people) for (const topic of run.topics(p)) if (topic.key.startsWith("ease:")) run.hear(p, topic, topic.text ?? "");
    const { courses } = EASINGS.find((e) => e.id === item.id);
    await run.sidelined.answer(item.n, courses.indexOf(well ? 3 : Math.min(...courses)), well ? "I asked around first, because the reason you gave me wasn't the whole of it. If this comes out later it costs all of us, and they ought to be told." : "Sure.");
  }
}

/** Everything of the kind that's waiting now, before the month can end. */
async function drama(run, well = true) {
  if (run.crises.active()) await crisis(run, well);
  await favours(run, well);
  await presentations(run, well);
}

/** Whatever has to be said standing up, with what each idea means in the player's head, or nothing in it. */
async function presentations(run, well = true) {
  for (const item of run.podium.waiting()) {
    const looks = (item.looks ?? globalThis.CAPSTONES.find((c) => c.id === item.theme).looks).map((l) => l.split("|")[1]);
    const ideas = item.terms.map((term) => `${term}: ${globalThis.GLOSSARY[term]}`).join(" ");
    const talk = { parts: [well ? `We should do one thing, and I recommend it. ${looks.join(", and then ")}. ${ideas}` : "Er, so, right."], seconds: 0, spoken: false, pages: item.kind === "capstone" && well ? [{ text: "One thing" }, { text: "What it costs" }] : [] };
    const qa = [];
    while (qa.length < run.podium.asked(item)) qa.push({ ...(await run.podium.question(item, talk, qa)), answer: well ? `${ideas} In this company that comes to about a tenth of what we spend, because most of the cost is people.` : "" });
    await run.podium.mark(item, talk, qa);
  }
}

/** The private question after a meeting. `right` answers as somebody who saw it all. */
async function private_(run, right = true) {
  const item = run.reading.pending();
  if (!item) return null;
  const u = globalThis.UNDERCURRENTS.find((x) => x.id === item.id);
  const id = (parts) => (parts.length ? item.cast[parts[0]].id : null);
  const wrong = run.headOf("cfo").id;
  return run.reading.answer(item.k, right ? { lead: id(u.lead), hid: id(u.hid), text: "When somebody asked for a date there was a pause and a joke. I might be wrong, but it seemed like an answer to me." } : { lead: wrong, hid: wrong, text: "They're a liar" });
}

module.exports = { crisis, favours, presentations, drama, after: private_ };

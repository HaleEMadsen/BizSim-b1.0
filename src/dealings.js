// What becomes of having asked somebody. Once a piece of work is marked, those who helped with
// it behave as they would: the honest say whose it was, the crooked say that it was theirs, the
// touchy want to know why it went wrong, and the kind send a kind word. A little trust and a
// little regard hang on it, never a mark. It's in the post, one at a time.
{
  const LETTERS = {
    credit: [
      ["Your answer", (t) => `I happened to be with {boss} when "${t}" came up. I said that the thinking was yours, and that all I did was answer a question. It's only what happened. I thought that you'd like to know somebody had said it.`],
      ["Credit where it's due", (t) => `Somebody congratulated me on "${t}" this morning. I put them right, and then I went and put {boss} right as well. You asked me a good question, and the rest was you.`],
    ],
    claimed: [
      ["Something you should know", (t, by) => `I don't like telling tales, so I'll keep to what I heard. ${by} told {boss} that the answer on "${t}" was mostly theirs. Did you know that? I didn't think so.\n\nI'd get into the habit of sending a line round when you ask people things. "Thanks for this, here's what I'm doing with it." It's polite, and it has a date on it.`],
    ],
    righted: [
      ["That's settled", (t, by) => `${by} has been saying that "${t}" was their idea. You'd come to me about it as well, so I knew that it wasn't, and I told {boss} so. No harm done.\n\nIt's worth asking two people. One of them may have to be your witness.`],
    ],
    cross: [
      ["Twenty minutes", (t) => `I gave you twenty minutes on "${t}", and I hear that it went badly. Which part of what I told you wasn't clear? Next time I'd like to see it before it goes up, or be left out of it.`],
      ["About what I told you", (t) => `So "${t}" didn't go well. I hope that nobody thinks it came from me. Does anybody think it came from me?`],
    ],
    kind: [
      ["Never mind", (t) => `I heard about "${t}". It happens to all of us, and it happened to me for most of my first year. If you'd like to go over it, I've got a kettle.`],
    ],
  };

  /** `run` is what a playthrough lends it: see run.js. `state` is plain data in the saved game. */
  function createDealings(state, run) {
    Object.assign(state, { due: [], last: 0, sent: 0, ...state });
    const { crew, boss, career } = run;
    const still = (who) => {
      const p = crew.people[who.id];
      return p && p.name === who.name ? p : null;
    };

    /** A piece of work has been marked, and these people had been asked about it. */
    function handed(work) {
      const { result } = work;
      const asked = (work.notes ?? []).map((note) => still({ id: note.who, name: note.name })).filter((p) => p && p !== boss);
      if (!result || !asked.length) return;
      // The mark is in, so what somebody kept to themselves can come out.
      const left = work.notes.filter((note) => note.how === "shaded" && note.left).map((note) => ({ name: note.name, text: note.left }));
      if (left.length) result.unsaid = left;
      const d = run.roll(`dealing-${work.key}`);
      const { score } = result;
      const add = (kind, p, by = null) => state.due.push({ kind, title: work.title, who: p.id, name: p.name, by: by?.name ?? null, m: run.month() + 1 });
      if (score >= 76) {
        const thief = asked.filter((p) => p.traits.integrity < 36 && p.job.rank > 1).sort((a, b) => a.traits.integrity - b.traits.integrity)[0];
        if (thief && d.chance((50 - thief.traits.integrity) / 45 - thief.regard / 120)) {
          const witness = asked.find((p) => p !== thief && p.traits.integrity > 50);
          if (witness) return add("righted", witness, thief);
          crew.think(boss, -2);
          career.state.trust = Math.max(0, career.state.trust - 0.8);
          run.buzz.stir({ key: `claim-${work.key}`, text: `${thief.name} has been saying that the answer on "${work.title}" was really theirs.`, heat: 1, you: true, about: [thief.id] });
          const teller = crew.people.filter((p) => p !== boss && p !== thief && !p.remote && p.traits.integrity > 58 && p.regard > 4).sort((a, b) => b.regard - a.regard)[0];
          if (teller) add("claimed", teller, thief);
          return;
        }
        const fair = asked.find((p) => p.traits.integrity > 62 || (p.traits.agreeableness > 66 && p.traits.integrity > 45));
        if (fair && fair.regard > -5 && d.chance(0.6)) {
          crew.think(boss, 1.5);
          career.state.trust = Math.min(100, career.state.trust + 0.5);
          add("credit", fair);
        }
      } else if (score < 40) {
        const sore = asked.find((p) => p.traits.agreeableness < 38 || p.traits.neuroticism > 66);
        if (sore) {
          crew.think(sore, -3);
          if (d.chance(0.6)) add("cross", sore);
          return;
        }
        const kind = asked.find((p) => p.traits.agreeableness > 64 && p.regard > -10);
        if (kind && d.chance(0.5)) add("kind", kind);
      }
    }

    /** The first of a month. One letter at most, and none that has gone stale. */
    function month(m) {
      state.due = state.due.filter((x) => still({ id: x.who, name: x.name }) && m - x.m < 3);
      const ready = state.due.filter((x) => x.m <= m);
      if (!ready.length || m - state.last < (run.light ? 3 : 2)) return null;
      const order = ["claimed", "righted", "cross", "credit", "kind"];
      const item = ready.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind))[0];
      const p = crew.people[item.who];
      const pool = LETTERS[item.kind];
      // The frightened one and the angry one don't write the same letter.
      const [subject, text] = item.kind === "cross" ? pool[p.traits.agreeableness < 38 ? 0 : 1] : pool[state.sent % pool.length];
      state.due.splice(state.due.indexOf(item), 1);
      Object.assign(state, { last: m, sent: state.sent + 1 });
      return run.post({ from: p.id, subject, kind: "note", text: text(item.title, item.by).replaceAll("{boss}", boss.first) });
    }

    return { state, handed, month };
  }

  globalThis.createDealings = createDealings;
}

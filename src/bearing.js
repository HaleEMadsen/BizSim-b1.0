// How people carry themselves while they talk and listen, seen face to face: where they look,
// when they nod, and what their hands do. It depends on who they are and on the time, so
// nothing is kept and nobody moves in step with anybody else. stage.js asks and bust.js draws.
{
  const fraction = (x) => x - Math.floor(x);
  const roll = (id, slot, n) => fraction(Math.sin(id * 12.9898 + slot * 78.233 + n * 37.719) * 43758.5453);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NOD = [1, 2, 2, 1, 0, 1, 1];

  /** The shape that a mouth makes of a letter: 0 is shut, 1 and 2 open, 3 round. */
  function mouthOf(letter) {
    if (!letter || /[\s.,;:!?…mbp"'()\u2018\u2019\u201c\u201d-]/i.test(letter)) return 0;
    if (/[ouwq0]/i.test(letter)) return 3;
    return /[aei1-9]/i.test(letter) ? 2 : 1;
  }

  /**
   * `t` is in seconds. `phase` is what's going on (idle, speaking or thinking), `mine` whether it's
   * this one who's doing it, and `listening` whether the player's talking. `side` is where they sit,
   * from -1 to 1, and `towards` where the speaker sits, or null. `letter` is the one being said.
   */
  function bearing({ id, traits = {}, t, phase, mine, listening, side, towards, mood = "calm", letter = null, alone = true }) {
    const trait = (name) => (traits[name] ?? 50) / 100;
    const s = (id % 17) * 1.7;
    const time = t + s;
    const slot = (length, n) => [Math.floor(time / length), roll(id, Math.floor(time / length), n), fraction(time / length) * length];
    const you = -side * 0.7; // where the player is
    const out = { mouth: 0, blink: (t + s * 1.3) % (3.8 - trait("neuroticism") * 1.4 + (s % 1.3)) < 0.13, gaze: you, turn: -side, down: 0, nod: 0, sway: 0, rise: Math.sin(time * 1.5) > 0.35 ? 0.7 : 0, hand: null, side: roll(id, 0, 9) < 0.8 ? 1 : -1, mood };

    if (phase === "thinking" && mine) {
      const [, where] = slot(1.7, 1);
      return { ...out, gaze: where < 0.45 ? 0.9 : where < 0.8 ? -0.6 : 0, down: where < 0.8 ? -1 : 1.2, nod: where < 0.8 ? -1 : 1, hand: roll(id, 0, 5) < 0.65 ? "chin" : "clasp", mood: "think" };
    }
    if (phase === "speaking" && mine) {
      out.mouth = mouthOf(letter);
      // The eyes leave you now and then, as eyes do, and come back for the end.
      const [, look, since] = slot(1.3, 2);
      if (look < 0.16 + trait("neuroticism") * 0.2 && since < 0.7) Object.assign(out, look < 0.1 ? { down: 1.6, nod: 1 } : { gaze: clamp(you + (roll(id, Math.floor(time / 1.3), 3) < 0.5 ? -0.9 : 0.9), -1, 1) });
      // Not every phrase gets a hand. The outgoing talk with both.
      const [beat, move, into] = slot(1.9, 4);
      if (move < 0.28 + trait("extraversion") * 0.5) {
        const kind = roll(id, beat, 5);
        out.hand = mood === "stern" ? (kind < 0.6 ? "point" : "open") : mood === "doubt" ? (kind < 0.55 ? "both" : "open") : kind < 0.55 ? "open" : kind < 0.72 ? "both" : kind < 0.86 ? "point" : "clasp";
        out.side = roll(id, beat, 6) < 0.75 ? out.side : -out.side;
        out.lift = Math.floor(into / 0.32) % 2 ? 2 : 0; // it beats time a little
        if (into < 0.3) out.nod = 1;
      }
      out.sway = Math.round(Math.sin(time * 0.9) * (0.6 + trait("extraversion")));
      return out;
    }

    // Everybody else: at the player while they talk, at the speaker while somebody else does.
    const busy = phase === "speaking" && towards !== null;
    if (busy) {
      const at = clamp((towards - side) * 1.2, -1, 1);
      Object.assign(out, { gaze: at, turn: clamp(at * 0.7 - side * 0.3, -1, 1) });
    }
    const [n, what, since] = slot(3.1, 7);
    const kindly = trait("agreeableness");
    if (what < (listening ? 0.35 : busy ? 0.12 : 0) + kindly * (listening || busy ? 0.25 : 0) && mood !== "stern") out.nod = NOD[Math.floor(since / 0.16)] ?? 0;
    else if (what > 0.92 - trait("conscientiousness") * 0.12 && since < 1.2) Object.assign(out, { down: 1.6, nod: 1 }); // a look at the papers
    else if (what > 0.79 - trait("neuroticism") * 0.16 && since < 0.9) out.gaze = busy ? you : clamp(you + (roll(id, n, 8) < 0.5 ? -0.8 : 0.8), -1, 1); // at you, or past you
    const [, pose] = slot(9, 10);
    // Everybody has a way of sitting still: some with a hand at the chin, some with both hands
    // folded, and some with neither to be seen. It's the same in March as in May.
    const chin = (alone ? 0.1 : 0.07) + roll(id, 0, 12) * (alone ? 0.26 : 0.17);
    const folded = 0.35 + trait("neuroticism") * 0.2 + roll(id, 0, 13) * 0.25 - trait("extraversion") * 0.1;
    if (alone || pose < 0.45) out.hand = pose < chin ? "chin" : pose < chin + folded ? "clasp" : null;
    if (trait("agreeableness") < 0.4 && mood === "stern" && !busy) out.turn = clamp(out.turn + (side > 0 ? 0.4 : -0.4), -1, 1); // half turned away
    if (listening) out.mood = ["calm", "think", mood === "stern" ? "stern" : "doubt", "calm"][Math.floor(time / 4) % 4];
    return out;
  }

  Object.assign(globalThis, { bearing, mouthOf });
}

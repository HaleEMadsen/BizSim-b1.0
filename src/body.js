// What people's bodies do while they talk, seen from across the room: how they stand, where
// the eyes go for a second, which way the feet point. Everybody has a way of standing that's
// theirs and means nothing. What they feel shows as a small change from it, and not every time:
// the cold cross their arms, and so do the comfortable. It never says whether somebody lies,
// because in real life it doesn't either. staff.js asks for it and game.js draws it.
{
  const STANCES = ["crossed", "behind", "clasp", "hip"];
  // How long each lasts, in seconds.
  const LASTS = { crossed: [5, 12], behind: [6, 14], clasp: [4, 9], hip: [4, 9], neck: [1, 1.9], chin: [2, 4.5], loose: [3, 7], in: [3, 7], back: [3, 7], turn: [3, 7], glance: [0.6, 1.3], shift: [2, 6], droop: [0.8, 1.6], flash: [0.35, 0.6], smile: [1, 2], nod: [0.7, 0.7] };
  // What goes with what, and how often. Much of it goes with several things.
  const SHOWS = {
    warm: { in: 3, nod: 4, smile: 3, loose: 3, shift: 1 },
    plain: { shift: 4, glance: 2, clasp: 1, neck: 1, chin: 2, nod: 2, loose: 1 },
    busy: { glance: 5, turn: 4, shift: 2, nod: 1 },
    cold: { crossed: 3, back: 3, turn: 2, flash: 2, glance: 1, hip: 1 },
    uneasy: { neck: 3, glance: 3, clasp: 2, shift: 3, back: 2, smile: 1, crossed: 1 },
    tired: { droop: 4, shift: 2, neck: 2, glance: 1 },
  };
  // In a chair at a desk the arms have their own gestures: see the seated figures.
  const SEATED = { neck: "scratch", chin: "think", clasp: "tidy" };
  const AT_REST = { arms: null, dx: 0, turn: 0, face: null, droop: false };

  function createBody({ random = Math.random } = {}) {
    const between = (a, b) => a + random() * (b - a);
    const pick = (weights) => {
      let roll = random() * Object.values(weights).reduce((a, b) => a + b, 0);
      return Object.keys(weights).find((key) => (roll -= weights[key]) <= 0) ?? Object.keys(weights)[0];
    };
    const ways = new Map();

    /** How somebody stands when nothing's the matter, what they keep doing, and how restless they are. The same for life. */
    function wayOf(who) {
      if (ways.has(who.id)) return ways.get(who.id);
      const own = createRandom(seedFrom(who.id, `way-${who.name}`));
      const { extraversion: out, agreeableness: kind, neuroticism: nerves } = who.traits;
      const likely = { crossed: 1 + (100 - kind) / 50, behind: 0.6 + (who.job.rank - 1) * 0.5 + (who.age === "old" ? 1 : 0), clasp: 0.5 + nerves / 50, hip: 0.3 + out / 50, none: 2 };
      let roll = own() * Object.values(likely).reduce((a, b) => a + b);
      const rest = Object.keys(likely).find((key) => (roll -= likely[key]) <= 0) ?? "none";
      const quirks = ["neck", "chin", "glance", "shift", "nod", "smile", "droop", "back"];
      const way = { rest: rest === "none" ? null : rest, quirk: quirks[Math.floor(own() * quirks.length)], every: 6.5 - (out - 50) / 40 - (nerves - 50) / 25 + own() * 2 };
      ways.set(who.id, way);
      return way;
    }

    /**
     * Do `what` now. `p` is them in the office. `to` is whom they're talking to, and `off` where
     * they'd sooner be, or whom they have an eye on: something with an x and a y.
     */
    function move(p, what, { to = null, off = null } = {}) {
      if (!LASTS[what]) return false;
      if (p.moving) return false;
      const body = (p.body ??= { ...AT_REST, ends: {} });
      const seconds = between(...LASTS[what]);
      const until = (part) => (body.ends[part] = seconds);
      const towards = to ? Math.sign(Math.round((to.x - p.x) / 6)) : 0;
      if (what === "nod") p.nod = 0.7;
      else if (what === "glance") p.glance = { at: off, side: random() < 0.5 ? -2 : 2, seconds };
      else if (what === "droop") Object.assign(body, { droop: true }), until("droop");
      else if (what === "flash" || what === "smile") Object.assign(body, { face: what === "smile" ? "happy" : "irritated" }), until("face");
      else if (p.seated) {
        if (!SEATED[what] || p.seated !== p.home.seat || p.fidget) return false;
        p.fidget = { kind: SEATED[what], seconds: Math.min(seconds, 2.4), total: 2.4, done: true }; // the desk stays as it was
      } else if (what === "loose") Object.assign(body, { arms: null }), until("arms");
      else if (what === "turn") {
        const way = off ? Math.sign((to ? to.x - p.x : 0) * (off.y - p.y) - (to ? to.y - p.y : 1) * (off.x - p.x)) : 0;
        Object.assign(body, { turn: way || (random() < 0.5 ? -1 : 1) }), until("turn");
      } else if (what === "in" || what === "back" || what === "shift") {
        Object.assign(body, { dx: (what === "in" ? towards : what === "back" ? -towards : 0) || (random() < 0.5 ? -1 : 1) }), until("dx");
      } else Object.assign(body, { arms: what }), until("arms");
      return true;
    }

    /** Begin a talk as they usually stand, or not quite. */
    function settle(p) {
      const way = wayOf(p.who);
      const fresh = !p.body;
      Object.assign((p.body ??= { ...AT_REST, ends: {} }), { next: between(1.2, 3.5) });
      if (fresh && way.rest && !p.seated && random() < 0.6) move(p, way.rest);
    }

    /**
     * Each frame of a talk. `leanings` gives the weight of each feeling (see tells.js), and is only
     * asked when there's something to do.
     */
    function talk(p, dt, { to, off, leanings }) {
      if (!p.body?.next) settle(p);
      if ((p.body.next -= dt) > 0) return;
      const way = wayOf(p.who);
      p.body.next = Math.max(2.5, way.every * between(0.6, 1.5));
      const roll = random();
      // Two in five are only how they are.
      if (roll < 0.28 && way.rest && !p.body.arms) return void move(p, way.rest);
      if (roll < 0.42) return void move(p, way.quirk, { to });
      const felt = pick(leanings());
      move(p, pick(SHOWS[felt]), { to, off: felt === "plain" ? null : off?.(felt) ?? null });
    }

    /** Let what's over be over. Somebody who walks off takes nothing with them. */
    function ease(p, dt) {
      const { body } = p;
      if (p.glance && (p.glance.seconds -= dt) <= 0) p.glance = null;
      if (!body) return;
      if (p.moving) return void (p.body = p.glance = null);
      for (const part of Object.keys(body.ends)) {
        if ((body.ends[part] -= dt) > 0) continue;
        body[part] = AT_REST[part];
        delete body.ends[part];
      }
    }
    return { wayOf, move, settle, talk, ease };
  }

  // ---- arms, drawn over the walking figures

  // Rows of the figure, by the way it faces: `-` leaves what's there, `.` rubs it out, K is ink,
  // S the sleeve and H the hand. [row, first column, what]. The other way round is a mirror.
  const FRONT = {
    crossed: [[14, 3, "KSSKKKKKSSK"], [15, 3, "KSSSSSSHHSK"], [16, 3, "KHHSSSSSSSK"], [17, 3, ".KKKKKKKKK."]],
    clasp: [[15, 3, "KSSK---KSSK"], [16, 3, "KKSSK-KSSKK"], [17, 3, ".KKSHHHSKK."], [18, 6, "KKKKK"]],
    behind: [[16, 3, "KSK-----KSK"], [17, 3, ".K-------K."]],
    hip: [[13, 11, "SSK"], [14, 11, "KSSK"], [15, 11, "K.SSK"], [16, 11, "HSSK"], [17, 11, "HKK"]],
    neck: [[14, 11, "SSK"], [15, 11, "SK."], [16, 11, "K.."], [17, 11, "K.."]],
    chin: [[14, 9, "SSSSK"], [15, 9, "KSSK."], [16, 11, "K.."], [17, 11, "K.."]],
  };
  // And what goes over the head, when a hand goes up to it.
  const FRONT_OVER = { neck: [[9, 12, "KHHK"], [10, 12, "KHSK"], [11, 12, "KSSK"], [12, 12, "KSSK"], [13, 12, "SSK"]], chin: [[10, 7, "KHHK"], [11, 7, "KHHK"], [12, 8, "KSSK"], [13, 9, "KSSK"]] };
  const SIDE = { // facing left
    crossed: [[14, 4, "K-KKKSSSSK"], [15, 3, "KSSSSSSSSSK"], [16, 3, "KHHSSSSKSSK"], [17, 4, "KKKKKK"], [18, 9, "K"]],
    clasp: [[15, 7, "KSSSS"], [16, 4, "KKKSSSSK"], [17, 3, "KHHSSSSK"], [18, 4, "KKKKKK"]],
    behind: [[15, 8, "SSSS"], [16, 8, "KSSSSK"], [17, 8, "-KSSHHK"], [18, 9, "KKKKKK"]],
    hip: [[15, 8, "SSSSSK"], [16, 8, "KKSSSK"], [17, 7, "HHSSSK"], [18, 7, "KKKKK"]],
    neck: [[14, 9, "SSSSK"], [15, 9, "KKKK"], [16, 9, "----"], [18, 9, "K"]],
    chin: [[14, 7, "SSSS"], [15, 7, "KKKK"], [18, 9, "K"]],
  };
  const SIDE_OVER = { neck: [[9, 11, "KHHK"], [10, 11, "KHHK"], [11, 11, "KSSK"], [12, 11, "KSSK"], [13, 10, "SSSK"]], chin: [[10, 4, "KHH"], [11, 4, "KHHK"], [12, 5, "KSSK"], [13, 6, "KSSS"]] };
  const BACK = {
    crossed: [[16, 3, "KSK------KSK"], [17, 3, "KKK------KKK"], [18, 3, ".-"], [18, 13, "-."]],
    clasp: [[17, 3, "KKK------KKK"], [18, 3, "."], [18, 14, "."]],
    behind: [[15, 3, "KSSK----KSSK"], [16, 3, "KKSSK--KSSKK"], [17, 3, ".KKSHHHHSKK."], [18, 3, "."], [18, 14, "."]],
    hip: FRONT.hip,
    neck: [[16, 12, "-.."], [17, 12, "-.."], [18, 13, ".."]],
    chin: [[17, 12, "-KK"], [18, 13, ".."]],
  };
  const BACK_OVER = { neck: [[10, 9, "KHHK"], [11, 9, "KHHSK"], [12, 10, "KSSSK"], [13, 11, "KSSSK"]] };
  const DRAWN = { down: [FRONT, FRONT_OVER], "down-left": [FRONT, FRONT_OVER], left: [SIDE, SIDE_OVER], up: [BACK, BACK_OVER], "up-left": [BACK, BACK_OVER] };
  const MIRRORED = { right: "left", "down-right": "down-left", "up-right": "up-left" };

  /**
   * Pictures of people with their arms somewhere else, made once each. `sheet` is the walking
   * sheet in its colours, and `column(face)` where somebody standing that way is on it.
   */
  function createArms({ cell: [w, h], column, page = document }) {
    const made = new Map();
    let from = null;
    const canvas = () => Object.assign(page.createElement("canvas"), { width: w, height: h });
    /** The colours of a sleeve and a hand: where they hang at somebody's side. */
    function colours(pen) {
      const { data } = pen.getImageData(0, 0, w, h);
      const at = (x, y) => [...data.slice((y * w + x) * 4, (y * w + x) * 4 + 3)];
      let x = 0;
      while (x < 8 && !data[(17 * w + x) * 4 + 3]) x++;
      const css = (c) => `rgb(${c.join()})`;
      return { K: css(at(x, 17)), H: css(at(x + 1, 17)), S: css(at(x + 1, 15)), wide: Math.max(0, 3 - x) };
    }
    function paint(pen, rows, colour, flip) {
      for (const [y, first, text] of rows ?? []) {
        // On somebody broad the arms hang further out: each half is drawn from its edge inwards.
        const all = [...text].map((c, n) => [n, c]);
        const inwards = [...all.filter(([n]) => first + n <= 8), ...all.filter(([n]) => first + n > 8).reverse()];
        for (const [n, c] of inwards) {
          if (c === "-") continue;
          const stretch = colour.wide * Math.sign(first + n - 8);
          for (const d of stretch ? [0, Math.sign(stretch), stretch] : [0]) {
            const x = flip ? w - 1 - (first + n + d) : first + n + d;
            if (c === ".") pen.clearRect(x, y, 1, 1);
            else {
              pen.fillStyle = colour[c];
              pen.fillRect(x, y, 1, 1);
            }
          }
        }
      }
    }
    return function armsOf(sheet, look, face, arms) {
      if (from !== sheet) {
        made.clear();
        from = sheet;
      }
      const key = `${look}/${face}/${arms}`;
      if (made.has(key)) return made.get(key);
      const front = canvas().getContext("2d", { willReadFrequently: true });
      front.drawImage(sheet, column("down") * w, look * h, w, h, 0, 0, w, h);
      const colour = colours(front);
      const [body, over] = [canvas(), canvas()];
      const [under, above] = [body, over].map((c) => c.getContext("2d"));
      under.drawImage(sheet, column(face) * w, look * h, w, h, 0, 0, w, h);
      const [rows, tops] = DRAWN[MIRRORED[face] ?? face];
      paint(under, rows[arms], colour, Boolean(MIRRORED[face]));
      paint(above, tops[arms], colour, Boolean(MIRRORED[face]));
      const both = { body, over: tops[arms] ? over : null };
      made.set(key, both);
      return both;
    };
  }

  Object.assign(globalThis, { createBody, createArms, bodyParts: { STANCES, SHOWS, LASTS } });
}

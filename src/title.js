// The title screen: the office from the street at dusk, and the choices that start a game.
// The street is drawn in the same chunky pixels as the rooms. Everything on it moves by
// itself, gently, until the apprentice walks in through the front door.
{
  const C = {
    night: "#2e1d17", dusk: "#38231b", haze: "#452a1f", hill: "#33201a", ground: "#5b3a29", kerb: "#7a4d33", road: "#38231b",
    wall: "#7a4d33", board: "#6b422d", beam: "#452a1f", roof: "#4d2f23", tile: "#5b3a29", stone: "#8c6424",
    gold: "#eccf7c", brass: "#c99b3b", bronze: "#8c6424", glow: "#f3b445", lamp: "#f3e9cd", unlit: "#38231b",
    green: "#31543f", leaf: "#446b4c", brick: "#84412c", shade: "#a87432", skin: "#e0b088", smoke: "#6b5145",
  };
  const LETTERS = {
    B: ["######.", "##..##.", "##..##.", "######.", "##...##", "##...##", "##...##", "######."],
    I: ["####", ".##.", ".##.", ".##.", ".##.", ".##.", ".##.", "####"],
    Z: ["#######", "#....##", "....##.", "...##..", "..##...", ".##....", "##....#", "#######"],
    S: [".#####.", "##...##", "##.....", ".#####.", ".....##", ".....##", "##...##", ".#####."],
    M: ["##...##", "###.###", "#######", "##.#.##", "##...##", "##...##", "##...##", "##...##"],
  };
  const NAME = "BIZSIM";
  const TALL = 225; // height of the picture in its own pixels, more or less
  const HALF = 150; // half the width of the building

  // The questions, in order. `soon` can be seen but not picked.
  const STEPS = [
    {
      key: "mode", title: "How do you want to play?",
      options: [
        { id: "apprentice", name: "Apprentice", text: "Learn the business at somebody’s elbow." },
        { id: "operator", name: "Operator", text: "Run it yourself.", soon: true },
      ],
    },
    {
      key: "role", title: "Whose apprentice?",
      options: [
        { id: "ceo", name: "CEO", text: "The whole company, from the top." },
        { id: "cfo", name: "CFO", text: "The money. Real spreadsheets, fewer jobs and harder ones." },
        { id: "coo", name: "COO", text: "The work.", soon: true },
        { id: "sales", name: "VP of Sales & Marketing", text: "The customers.", soon: true },
        { id: "hr", name: "VP of People & Legal", text: "The staff, and the small print.", soon: true },
      ],
    },
    {
      key: "pace", title: "Commitment",
      options: [
        { id: "quick", name: "Quick", text: PACES.quick.hours },
        { id: "normal", name: "Normal", text: PACES.normal.hours },
        { id: "long", name: "Long", text: PACES.long.hours },
      ],
    },
    {
      key: "outlook", title: "Company performance",
      options: [
        // First, so it is what Enter picks, and in a row of its own over the other three. Nothing ever tells the player which one they got.
        { id: "surprise", name: "Surprise me", text: "Nobody tells you how this one ends.", alone: true },
        { id: "bear", name: "Bear case", text: "Slow growth, thin cash and nervous investors." },
        { id: "base", name: "Base case", text: "Steady, respectable and a little dull." },
        { id: "bull", name: "Bull case", text: "Growing fast, and spending faster." },
      ],
    },
  ];

  /** The picture behind the menu. `draw(dt)` moves it on, and `enter()` sends the apprentice in. */
  function createStreet(canvas, still) {
    const ctx = canvas.getContext("2d");
    let [w, h, clock] = [0, 0, 0];
    let entering = 0; // seconds since the game was started
    const box = (colour, x, y, width, height) => {
      ctx.fillStyle = colour;
      ctx.fillRect(Math.round(x), Math.round(y), width, height);
    };
    const stars = Array.from({ length: 46 }, (_, n) => ({ x: (n * 97.3) % 1, y: ((n * 53) % 97) / 97, turn: (n * 1.7) % 6 }));
    stars.forEach((star, n) => (star.x = ((n * 137) % 400) / 400));
    const windows = [-129, -97, -65, 45, 77, 109].flatMap((x, n) => [{ x, y: 28, n }, { x, y: 66, n: n + 6 }]);
    windows.push({ x: -10, y: 28, n: 12 });
    // Who is still at it: they cross behind the windows of a floor, wait, and come back.
    const late = [
      { y: 28, speed: 11, from: -140, to: 140, offset: 0, coat: C.brick },
      { y: 66, speed: 8, from: -140, to: -38, offset: 5, coat: C.green },
      { y: 66, speed: 9, from: 38, to: 140, offset: 14, coat: C.night },
    ];

    function resize() {
      const { clientWidth, clientHeight } = canvas;
      const zoom = Math.max(1, Math.min(Math.round(clientHeight / TALL), Math.floor(clientWidth / 200)));
      w = canvas.width = Math.ceil(clientWidth / zoom);
      h = canvas.height = Math.ceil(clientHeight / zoom);
    }

    /** Lamps go out one at a time, and somebody always comes back for something. */
    const lit = ({ n }) => Math.sin(clock / 9 + n * 2.4) > -0.72;

    function person(x, feet, { coat, facing = 1, moving = true, bag = false }) {
      const step = moving ? Math.floor(clock * 6) % 4 : 0;
      const lift = step % 2;
      const top = feet - 17 - lift;
      box(C.night, x - 4, top, 8, 5); // hair
      box(C.skin, x - 3 + (facing > 0 ? 1 : 0), top + 3, 6, 4);
      box(C.night, x + (facing > 0 ? 2 : -3), top + 4, 1, 1);
      box(coat, x - 4, top + 7, 8, 6);
      box(C.night, x - 3 - (step === 1 ? 1 : 0), top + 13, 3, 4 + lift);
      box(C.night, x + 1 + (step === 3 ? 1 : 0), top + 13, 3, 4 + lift);
      if (bag) {
        box(C.bronze, x + facing * 5 - 3, top + 11, 6, 4);
        box(C.gold, x + facing * 5 - 1, top + 10, 2, 1);
      }
    }

    function sky() {
      box(C.night, 0, 0, w, h);
      box(C.dusk, 0, h - 128, w, 128);
      box(C.haze, 0, h - 84, w, 84);
      for (const { x, y, turn } of stars) {
        const bright = Math.sin(clock * 0.9 + turn);
        if (bright > -0.6) box(bright > 0.75 ? C.gold : C.bronze, x * w, y * (h - 105), 1, 1);
      }
      const [mx, my] = [w - 46, 20];
      [[6, 6], [4, 10], [3, 12], [2, 14], [1, 16], [1, 16], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [0, 18], [1, 16], [1, 16], [2, 14], [3, 12], [4, 10], [6, 6]].forEach(([dx, width], n) => box(C.gold, mx + dx, my + n, width, 1));
      box(C.brass, mx + 4, my + 5, 4, 3);
      box(C.brass, mx + 11, my + 10, 3, 3);
      // Clouds, in no hurry.
      for (const [n, y] of [[0, 34], [1, 58], [2, 14]]) {
        const x = ((clock * (1.6 + n * 0.5) + n * 190) % (w + 90)) - 70;
        box(C.haze, x, y + 4, 52, 4);
        box(C.haze, x + 8, y, 26, 5);
      }
      for (let x = 0, n = 0; x < w + 30; x += 24, n++) {
        const tall = 26 + ((n * 7) % 5) * 5;
        for (let row = 0; row < tall; row += 4) box(C.hill, x - 2 - row / 3.4, h - 30 - tall + row, 4 + Math.floor(row / 1.7), 4);
      }
    }

    function smoke(x, y) {
      for (let n = 0; n < 5; n++) {
        const age = (clock * 0.28 + n / 5) % 1;
        const size = 2 + Math.floor(age * 5);
        if (age < 0.92) box(C.smoke, x + Math.sin(age * 5 + n) * 3 + age * 14, y - age * 34, size, size);
      }
    }

    function pane({ x, y, n }, left, top) {
      const on = lit({ n });
      box(C.beam, left + x - 2, top + y - 2, 24, 28);
      box(on ? C.glow : C.unlit, left + x, top + y, 20, 24);
      if (on) {
        box(C.gold, left + x, top + y, 20, 7);
        for (const { y: floor, speed, from, to, offset, coat } of late) {
          if (floor !== y) continue;
          const span = to - from;
          const way = ((clock + offset) * speed) % (span * 2 + 120);
          const going = way < span;
          const at = going ? from + way : way > span + 60 && way < span * 2 + 60 ? to - (way - span - 60) : null;
          if (at === null || at < x - 6 || at > x + 26) continue;
          ctx.save();
          ctx.beginPath();
          ctx.rect(left + x, top + y, 20, 24);
          ctx.clip();
          person(left + at, top + y + 27, { coat, facing: going ? 1 : -1 });
          ctx.restore();
        }
      }
      box(C.beam, left + x + 9, top + y, 2, 24);
      box(C.beam, left + x, top + y + 11, 20, 2);
      box(C.stone, left + x - 3, top + y + 25, 26, 2);
    }

    function building() {
      const mid = Math.round(w / 2);
      const top = h - 126;
      smoke(mid + 98, top - 16);
      box(C.brick, mid + 92, top - 14, 14, 22);
      box(C.beam, mid + 90, top - 16, 18, 4);
      // The roof, in courses of tiles.
      for (let row = 0; row < 5; row++) {
        const inset = 14 - row * 4;
        box(row % 2 ? C.tile : C.roof, mid - HALF + inset - 6, top + row * 4, (HALF - inset + 6) * 2, 4);
      }
      box(C.beam, mid - HALF - 8, top + 20, HALF * 2 + 16, 3);
      box(C.wall, mid - HALF, top + 23, HALF * 2, 76);
      for (let y = 29; y < 97; y += 6) box(C.board, mid - HALF, top + y, HALF * 2, 1);
      for (const x of [-HALF, -36, 32, HALF - 4]) box(C.beam, mid + x, top + 23, 4, 76);
      box(C.beam, mid - HALF, top + 57, HALF * 2, 4);
      for (const each of windows) pane(each, mid, top);
      // The door, which opens for the apprentice.
      box(C.stone, mid - 20, top + 97, 40, 3);
      box(C.beam, mid - 17, top + 62, 34, 36);
      const open = entering > 1 && entering < 2.4;
      box(open ? C.glow : C.green, mid - 14, top + 65, 28, 33);
      if (!open) {
        box(C.leaf, mid - 11, top + 68, 10, 11);
        box(C.leaf, mid + 1, top + 68, 10, 11);
        box(C.night, mid - 1, top + 65, 1, 33);
        box(C.gold, mid - 4, top + 83, 2, 2);
        box(C.gold, mid + 2, top + 83, 2, 2);
      }
      // Lanterns either side, never quite steady.
      for (const side of [-27, 25]) {
        const flicker = Math.sin(clock * 7 + side) + Math.sin(clock * 11.3 + side * 2) > 1.2;
        box(C.night, mid + side - 1, top + 66, 5, 9);
        box(flicker ? C.gold : C.glow, mid + side, top + 68, 3, 5);
        box(C.lamp, mid + side + 1, top + 70, 1, flicker ? 1 : 2);
      }
      return { mid, top };
    }

    function street({ mid, top }) {
      const y = top + 99;
      box(C.ground, 0, y, w, h - y);
      for (let x = 7; x < w; x += 23) box(C.kerb, x, y + 4 + ((x * 7) % 9), 6, 1);
      box(C.kerb, 0, h - 9, w, 2);
      box(C.road, 0, h - 7, w, 7);
      for (const side of [-1, 1]) {
        const x = mid + side * (HALF - 22);
        box(C.brick, x - 8, y + 1, 16, 8);
        const sway = Math.round(Math.sin(clock * 1.1 + side) * 0.7);
        box(C.green, x - 8, y - 7, 16, 8);
        box(C.green, x - 6 + sway, y - 11, 12, 5);
        for (const [dx, dy] of [[-6, -4], [-1, -8], [3, -5], [-3, -2], [5, -2]]) box(C.leaf, x + dx + sway, y + dy, 3, 2);
      }
      // A few leaves on the wind.
      for (let n = 0; n < 6; n++) {
        const at = clock * (9 + n * 1.5) + n * 83;
        box(n % 2 ? C.brass : C.brick, (at % (w + 20)) - 10, y - 14 + n * 5 + Math.sin(at / 9) * 5, 2, 1 + (Math.floor(at / 6) % 2));
      }
    }

    /** The apprentice waits on the pavement, then goes up the path and in. */
    function apprentice({ mid, top }) {
      const start = mid - 58;
      const way = Math.min(1, entering / 1.1);
      if (entering > 1.9) return;
      const moving = entering > 0 && !still;
      const y = top + 118 - Math.max(0, way - 0.75) * 76;
      person(start + (mid - start) * way, y, { coat: C.brass, bag: true, moving });
    }

    /** The name, in gold, with the light catching it now and then. */
    function sign() {
      const size = w > 260 ? 4 : 3;
      const wide = [...NAME].reduce((sum, letter) => sum + LETTERS[letter][0].length + 1, -1) * size;
      const x0 = Math.round((w - wide) / 2);
      const y0 = Math.round(h * 0.07);
      const sweep = still ? -99 : ((clock * 90) % 620) - 40;
      for (const [colour, dx, dy] of [[C.night, 2, 3], [C.bronze, 0, 2], [null, 0, 0]]) {
        let x = x0;
        for (const letter of NAME) {
          LETTERS[letter].forEach((row, j) =>
            [...row].forEach((dot, i) => {
              if (dot !== "#") return;
              const at = x + i * size;
              const shine = Math.abs(at - x0 + j * size * 0.6 - sweep) < 7;
              box(colour ?? (shine ? C.lamp : j < 4 ? C.gold : "#dcb553"), at + dx, y0 + j * size + dy, size, size);
            }));
          x += (LETTERS[letter][0].length + 1) * size;
        }
      }
    }

    function draw(dt) {
      if (!still || !clock) clock += still ? 3 : dt;
      if (entering) entering += dt;
      sky();
      const place = building();
      street(place);
      apprentice(place);
      sign();
    }

    return { draw, resize, enter: () => (entering = 0.001), back: () => (entering = 0), gone: () => entering > (still ? 0.3 : 2.2) };
  }

  /**
   * The whole screen. `onLeave` is called as they set off, and `onStart` gets { mode, role, outlook, seed }, or
   * { resume } with the id of a save, once the apprentice is inside.
   */
  function createTitle({ screen, onLeave, onStart, onSaves }) {
    const HOME = -1; // the step before the questions, for whoever has a game to go on with
    const RECENT = 3; // how many saves it shows
    let games = []; // the latest saves: { id, name, text }
    let saved = 0; // how many there are in all
    let anew = false; // whether they've asked for a new game
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const street = createStreet(screen.querySelector("canvas"), still);
    const menu = screen.querySelector(".menu");
    const chosen = {};
    let step = 0;
    let leaving = false;

    const make = (tag, props = {}, ...children) => {
      const node = Object.assign(document.createElement(tag), props);
      node.append(...children);
      return node;
    };

    function option({ id, name, text, soon, alone }) {
      const button = make("button", { type: "button", className: alone ? "option alone" : "option" }, make("b", { textContent: name }), make("span", { textContent: text }));
      if (soon) {
        button.setAttribute("aria-disabled", "true");
        button.append(make("i", { textContent: "Not open yet" }));
      } else
        button.addEventListener("click", () => {
          chosen[STEPS[step].key] = id;
          show(step + 1);
        });
      return button;
    }

    /** Where somebody with saved games begins. One click on a game, and they're in it. */
    function home() {
      step = HOME;
      anew = false;
      const list = games.slice(0, RECENT).map(({ id, name, text }) => {
        const button = make("button", { type: "button", className: "on" }, make("b", { textContent: name }), make("span", { textContent: text }));
        button.addEventListener("click", () => play(id));
        return button;
      });
      const fresh = make("button", { type: "button", className: "shelf", textContent: "New game" });
      fresh.addEventListener("click", () => {
        anew = true;
        show(0);
      });
      const others = make("button", { type: "button", className: "shelf", textContent: saved > list.length ? `All ${saved} saves` : "Manage saves" });
      others.addEventListener("click", onSaves);
      menu.replaceChildren(make("h2", { textContent: "Back to work?" }), make("div", { className: "games" }, ...list), fresh, others);
      list[0].focus();
    }

    /** Question `to`, or after the last of them the way in. Before the first is home, if there are games. */
    function show(to) {
      if (to < 0) return home();
      step = to;
      const back = make("button", { type: "button", className: "back", textContent: "Back" });
      back.addEventListener("click", () => show(step - 1));
      const asked = STEPS[step];
      if (asked) {
        const options = make("div", { className: "options" }, ...asked.options.map(option));
        const restore = make("button", { type: "button", className: "shelf", textContent: "Restore a saved game" });
        restore.addEventListener("click", onSaves);
        menu.replaceChildren(make("h2", { textContent: asked.title }), options, ...(step || games.length ? [back] : [restore]));
        const before = asked.options.findIndex(({ id }) => id === chosen[asked.key]);
        options.children[Math.max(0, before)].focus();
        return;
      }
      const go = make("button", { type: "button", className: "go", textContent: "Start your first day" });
      go.addEventListener("click", leave);
      menu.replaceChildren(
        make("h2", { textContent: `You’re hired at ${firmName((chosen.seed ??= Math.floor(Math.random() * 2 ** 31)))}` }),
        make("p", { textContent: `You are ${chosen.role === "cfo" ? "a Finance Associate, and the CFO’s new apprentice" : "the CEO’s new apprentice"}, for ${paceOf(chosen.pace).span} if you last. Go at your own pace: nothing but the odd emergency is on a clock.${chosen.role === "cfo" ? ` ${{ quick: "There’s one large spreadsheet, and it can take an hour or more.", normal: "There are four large spreadsheets, and each can take an hour or two.", long: "There’s a large spreadsheet in most quarters, and each can take an hour or two." }[paceOf(chosen.pace).id]}` : ""}${games.length ? " Your other games are kept." : ""}` }),
        make("p", { className: "keys", textContent: "WASD or arrows walk, or click. Enter uses things. C starts a chat, and J opens your notebook. Your work is on the computer at your desk. H lists the other keys whenever you want them, and X closes whatever’s open." }),
        go, back,
      );
      go.focus();
    }

    /** Into a saved game. */
    function play(id) {
      chosen.resume = id;
      leave();
    }

    function leave() {
      if (leaving) return;
      leaving = true;
      menu.hidden = true;
      street.enter();
      onLeave();
    }

    screen.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !leaving && step > (games.length ? HOME : 0)) show(step - 1);
      const by = { ArrowRight: 1, ArrowDown: 1, KeyD: 1, KeyS: 1, ArrowLeft: -1, ArrowUp: -1, KeyA: -1, KeyW: -1 }[e.code];
      if (!by) return;
      e.preventDefault();
      const buttons = [...menu.querySelectorAll("button")];
      const at = buttons.indexOf(document.activeElement);
      buttons[(at + by + buttons.length) % buttons.length]?.focus();
    });

    function update(dt) {
      street.draw(dt);
      if (leaving && street.gone()) {
        leaving = false;
        onStart({ ...chosen });
      }
    }

    street.resize();
    show(0);
    /** The saves there are to go on with, the latest first, and how many in all. Leaves alone somebody who is half way through the questions. */
    function offer(list, count) {
      games = list;
      saved = count;
      if (step > 0 || anew || leaving) return;
      delete chosen.resume;
      street.back();
      menu.hidden = false;
      show(games.length ? HOME : 0);
    }
    /** Nothing to choose just now: a game is being opened. */
    const wait = (text) => menu.replaceChildren(make("p", { role: "status", textContent: text }));
    /** Something went wrong on the way in. */
    const trouble = (text) => menu.prepend(make("p", { role: "alert", textContent: text }));
    return { update, resize: street.resize, offer, play, wait, trouble };
  }

  Object.assign(globalThis, { createTitle });
}

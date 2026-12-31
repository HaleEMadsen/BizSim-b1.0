// The parts of a room that move by themselves: the fire, the lobby clock and the
// weather outside. Each is drawn over the still picture made by tools/art.
{
  const COLOURS = {
    ink: "#2e1d17", cream: "#f3e9cd", sky: "#a9c3c0", o: "#d9662b", y: "#f3b445", c: "#f3e9cd",
  };
  const FLAMES = [
    `......o.......
......oo......
...o..ooo.....
...oo.oyo..o..
..ooo.oyoo.o..
..oyoooyyo.oo.
.ooyoooyyoooo.
.oyyooyyyyoyo.
.oyyyoyyyyoyo.
.ooyyyyyyyyyo.
..oyyyyyyyyo..
..ooyyccyyoo..
...ooyccyoo...
....oooooo....`,
    `.......o......
....o..o......
....o.ooo.....
..o.oo.oyo....
..oo.ooyyo.o..
..oyo.oyyooo..
.ooyooyyyo.oo.
.oyyooyyyyooo.
.oyyyyyyyyoyo.
.ooyyyyyyyyyo.
..oyyyyyyyyo..
..ooyyyccyoo..
...ooyccyoo...
....oooooo....`,
    `..............
.....o........
.....oo...o...
...o.ooo..o...
..oo.oyo.oo...
..oyooyyooyo..
.ooyooyyooyoo.
.oyyoyyyyoyyo.
.oyyyyyyyyyyo.
.ooyyyyyyyyoo.
..oyyyyyyyyo..
..ooyccyyyoo..
...ooyccyoo...
....oooooo....`,
  ].map((art) => art.split("\n"));
  const CLOUD = ["..xxxx....", ".xxxxxxx..", "xxxxxxxxxx"];

  function sprite(ctx, rows, x, y, colours) {
    rows.forEach((row, j) =>
      [...row].forEach((pixel, i) => {
        if (pixel === ".") return;
        ctx.fillStyle = colours[pixel];
        ctx.fillRect(x + i, y + j, 1, 1);
      }),
    );
  }

  function fire(ctx, [ax, , w], clock) {
    const cx = ax + w / 2;
    // Light on the hearth rug, breathing with the flames.
    const glow = 0.09 + 0.03 * Math.sin(clock * 2.3) + 0.02 * Math.sin(clock * 7.1);
    ctx.fillStyle = `rgba(243, 180, 69, ${glow})`;
    for (const [half, y, h] of [[26, 68, 8], [32, 76, 10], [24, 86, 7]])
      ctx.fillRect(cx - half, y, half * 2, h);
    ctx.fillStyle = COLOURS.ink;
    ctx.fillRect(cx - 11, 39, 22, 18);
    const frame = [0, 1, 2, 1, 0, 2][Math.floor(clock * 5) % 6];
    sprite(ctx, FLAMES[frame], cx - 7, 42, COLOURS);
    const spark = (clock * 0.6) % 1;
    if (Math.floor(clock * 0.6) % 3 === 0 && spark < 0.6) {
      ctx.fillStyle = COLOURS.y;
      ctx.fillRect(Math.round(cx + 5 - spark * 6), Math.round(50 - spark * 18), 1, 1);
    }
  }

  /** The grandfather clock keeps your computer's time. */
  function clockFace(ctx, [x], clock) {
    const now = new Date();
    const hand = (turn, length) => {
      const angle = turn * Math.PI * 2 - Math.PI / 2;
      for (let n = 0; n <= length; n++)
        ctx.fillRect(Math.round(x + 8 + Math.cos(angle) * n), Math.round(24 + Math.sin(angle) * n), 1, 1);
    };
    ctx.fillStyle = COLOURS.cream;
    ctx.fillRect(x + 3, 19, 10, 10);
    ctx.fillStyle = COLOURS.ink;
    hand(now.getMinutes() / 60, 4);
    ctx.fillStyle = "#84412c";
    hand(((now.getHours() % 12) + now.getMinutes() / 60) / 12, 2);
    // The pendulum, a second each way.
    ctx.fillStyle = COLOURS.ink;
    ctx.fillRect(x + 5, 34, 6, 20);
    const swing = Math.sin(clock * Math.PI);
    ctx.fillStyle = "#c79a3e";
    for (let n = 0; n < 12; n++) ctx.fillRect(Math.round(x + 8 + (swing * 1.6 * n) / 12), 34 + n, 1, 1);
    ctx.fillStyle = "#eccf7c";
    ctx.fillRect(Math.round(x + 6 + swing * 1.6), 45, 4, 4);
  }

  // What the window looks out on, by season: the sky, the hills, and what lies on them.
  const VIEWS = {
    spring: ["#a9c3c0", "#8fb070", "#c9d39a"], summer: null, // as it was painted
    autumn: ["#b9c2b4", "#b9743c", "#d9a04a"], winter: ["#b4bfc4", "#dfe3dc", "#f3f1e6"],
  };

  function season(ctx, cx, clock, { season: name, weather }) {
    const view = VIEWS[name];
    const [air, hill, light] = view ?? ["#a9c3c0", "#6f9468", "#6f9468"];
    if (view || weather !== "clear") for (const left of [cx - 14, cx + 1]) {
      ctx.fillStyle = weather === "clear" ? air : "#a3abab";
      ctx.fillRect(left, 23, 13, 8);
      ctx.fillRect(left, 33, 13, 9);
      for (let x = 0; x < 13; x++) {
        const top = 37 + Math.round(1.6 * Math.sin((left + x) * 0.33));
        ctx.fillStyle = hill;
        ctx.fillRect(left + x, top, 1, 42 - top);
        ctx.fillStyle = light;
        ctx.fillRect(left + x, top, 1, 1);
      }
    }
  }
  /** Rain or snow, on the far side of the glass. */
  function falling(ctx, cx, clock, weather) {
    const snow = weather === "snow";
    if (!snow && weather !== "rain") return;
    ctx.fillStyle = snow ? "#ffffff" : "rgba(69, 96, 117, 0.75)";
    for (let n = 0; n < 12; n++) {
      const y = 23 + ((clock * (snow ? 4 : 26) + n * 7.3) % 19);
      const x = cx - 14 + ((n * 11.7 + (snow ? Math.sin(clock + n) * 2 : 0) + 28) % 28);
      ctx.fillRect(Math.floor(x), Math.floor(y), 1, snow ? 1 : 2);
    }
  }

  function sky(ctx, [ax, , w], clock, _, outside = null) {
    const cx = ax + w / 2;
    if (outside) season(ctx, cx, clock, outside);
    ctx.save();
    ctx.beginPath();
    for (const x of [cx - 14, cx + 1]) for (const [y, h] of [[26, 5], [33, 2]]) ctx.rect(x, y, 13, h);
    ctx.clip();
    // Two clouds at their own pace, with long gaps of clear sky.
    for (const [speed, start, y] of [[1.1, 0, 27], [0.7, 55, 30]]) {
      const x = cx - 26 + ((clock * speed + start + cx) % 90);
      sprite(ctx, CLOUD, Math.floor(x), y, { x: "rgba(243, 233, 205, 0.8)" });
    }
    const bird = (clock + cx) % 47;
    if (bird < 4) {
      ctx.fillStyle = COLOURS.ink;
      const x = Math.floor(cx + 14 - bird * 8);
      const flap = Math.floor(clock * 6) % 2;
      ctx.fillRect(x, 28, 1, 1);
      ctx.fillRect(x - 1, 27 + flap, 1, 1);
      ctx.fillRect(x + 1, 27 + flap, 1, 1);
    }
    ctx.restore();
    if (!outside) return;
    ctx.save();
    ctx.beginPath();
    for (const x of [cx - 14, cx + 1]) for (const [y, h] of [[23, 8], [33, 9]]) ctx.rect(x, y, 13, h);
    ctx.clip();
    falling(ctx, cx, clock, outside.weather);
    ctx.restore();
  }

  /** Each machine flickers in its own time. The amber ones are nothing to worry about. */
  function lights(ctx, [x, y], clock) {
    for (const left of [x, x + 25])
      for (let row = 0; row < 7; row++) {
        if (row === (left === x ? 5 : 3)) continue; // only cables here
        const beat = Math.sin(Math.floor(clock * 5 + row * 3.7) * 12.9898 + left * 7.1 + row * 78.2);
        ctx.fillStyle = beat > 0.85 ? "#eccf7c" : beat > -0.2 ? "#9db587" : "#38543c";
        ctx.fillRect(left + 19, y - 38 + 8 + row * 5, 1, 1);
      }
  }

  /** Paper creeping out, a green light, and a red one when it has thought better of it. */
  function printer(ctx, [x, y, , h], clock, state) {
    if (!state) return;
    const top = y + h - 38;
    const { printing, trouble, sheets } = state;
    const blink = Math.floor(clock * 4) % 2;
    ctx.fillStyle = trouble ? (blink ? "#d9662b" : "#5b2b20") : printing ? (blink ? "#9db587" : "#38543c") : "#9db587";
    ctx.fillRect(x + 23, top + 7, 2, 2);
    // What has come out so far, and the page on its way.
    for (let n = 0; n < Math.min(4, sheets); n++) {
      ctx.fillStyle = n % 2 ? "#cdb78e" : COLOURS.cream;
      ctx.fillRect(x + 8, top + 19 - n, 14, 1);
    }
    if (printing || trouble === "jam") {
      const out = trouble ? 3 : Math.floor(state.progress * 5);
      ctx.fillStyle = COLOURS.cream;
      ctx.fillRect(x + 8 + (trouble ? blink : 0), top + 14, 14, out);
      ctx.fillStyle = "#8d8478";
      if (out > 2) ctx.fillRect(x + 10, top + 15, 9, 1);
    }
  }

  const MOVING = { fireplace: fire, clock: clockFace, window: sky, rack: lights, printer };

  /** One part to draw, with its depth, for each moving thing in a room. */
  globalThis.sceneryParts = (ctx, room, clock, printerState, outside = null) =>
    room.uses
      .filter((use) => MOVING[use.kind])
      .map((use) => ({
        y: (room.fronts[use.front]?.base ?? 0) + 0.1,
        draw: () => MOVING[use.kind](ctx, use.area, clock, printerState, outside),
      }));
}

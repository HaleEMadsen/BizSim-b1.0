// What has got into the building: a pigeon, a dog, forty plants, the dark, and what a disaster
// leaves behind. Drawn over the room among everybody else, and in nobody's way: people walk
// round none of it, so it keeps to where few of them go. When, is in happenings.js and
// disaster.js.
{
  const C = { i: "#2e1d17", g: "#8b8f98", d: "#5d626d", l: "#c3c6cc", o: "#d9662b", w: "#f3e9cd", b: "#8a5a34", t: "#5b3a22", r: "#b23f2e", n: "#31543f", m: "#5f8455", p: "#a5512f", q: "#c9713f" };
  const PIGEON = {
    stand: ["..ii.....", ".iddi....", "oidwi....", ".innii...", ".iggggii.", ".iglgddgi", "..iggggi.", "...o.o...", "...o.o..."],
    peck: [".........", ".........", "...iiii..", "..iggggii", ".iglgddgi", "iddggggi.", "idwi.o...", "oii..o.o.", ".....o..."],
    fly: ["ll.....ll", ".dl...ld.", "..dlild..", "..iggggi.", ".oidggii.", "...iii...", ".........", ".........", "........."],
  };
  const DOG = {
    sit: ["..ii.......", ".ibbii.....", "itbwbbi....", "itbbbii....", ".ibbrri....", "..ibbbi....", "..iwwbbi...", "..iwbbbbi.i", "..ibibbbbib", "..ibibbbbi.", "..iiiiiii.."],
    wag: ["..ii.......", ".ibbii.....", "itbwbbi....", "itbbbii....", ".ibbrri....", "..ibbbi....", "..iwwbbi.i.", "..iwbbbbib.", "..ibibbbbi.", "..ibibbbbi.", "..iiiiiii.."],
  };
  const PLANTS = [
    ["...mm....", ".m.nm.m..", "mnmmnmnm.", ".mnmnmm..", "..mnnm...", "..iiiii..", "..ipppi..", "..iqppi..", "...iii..."],
    ["....m....", "m..mm..m.", "mm.nm.mm.", ".mnmmnm..", "mmnmnmmm.", "..mnnm...", "..iiiii..", "..iqppi..", "...iii..."],
  ];

  function sprite(ctx, rows, x, y, flip = false) {
    rows.forEach((row, j) => [...row].forEach((pixel, i) => {
      if (pixel === ".") return;
      ctx.fillStyle = C[pixel];
      ctx.fillRect(Math.round(x) + (flip ? row.length - 1 - i : i), Math.round(y) + j, 1, 1);
    }));
  }
  const shade = (ctx, x, y, w) => {
    ctx.fillStyle = "rgba(46, 29, 23, 0.25)";
    ctx.fillRect(Math.round(x), Math.round(y), w, 2);
  };

  // Free floor, found once for each room: a spot every so often, from the back to the front.
  const floors = new Map();
  function floorOf(roomId, room) {
    if (!floors.has(roomId)) {
      const list = [];
      for (let y = 60; y < room.h - 24; y += 14) for (let x = 20 + ((y / 14) % 2) * 9; x < room.w - 20; x += 22)
        if ([[-9, -4], [9, -4], [0, 3], [0, -9]].every(([dx, dy]) => isFree(room, x + dx, y + dy)) && !room.exits.some((e) => Math.hypot(e.arrive[0] - x, e.arrive[1] - y) < 40)) list.push([x, y]);
      floors.set(roomId, list);
    }
    return floors.get(roomId);
  }
  /** The same spot for the same number, spread about. */
  const spot = (list, k) => list[(k * 37 + 11) % list.length];

  /** Where the pigeon is: a few seconds here, then a flap across to there. */
  function pigeon(ctx, list, clock, scared) {
    const beat = 7;
    const k = Math.floor(clock / beat);
    const t = (clock % beat) / beat;
    const [from, to] = [spot(list, k), spot(list, k + 1)];
    if (t < 0.8 && !(scared && Math.hypot(scared.x - from[0], scared.y - from[1]) < 26)) {
      const art = Math.floor(clock * 2.2) % 5 < 2 ? PIGEON.peck : PIGEON.stand;
      return { y: from[1], draw: () => { shade(ctx, from[0] - 3, from[1] - 1, 8); sprite(ctx, art, from[0] - 4, from[1] - 9, to[0] > from[0]); } };
    }
    const s = Math.max(0, (t - 0.8) / 0.2);
    const [x, y] = [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s];
    const up = Math.sin(s * Math.PI) * 34 + Math.sin(clock * 30) * 2 + (s ? 0 : 10);
    return { y: 9990, flying: true, draw: () => { shade(ctx, x - 3, y - 1, 7); sprite(ctx, PIGEON.fly, x - 4, y - 9 - up, to[0] > from[0]); } };
  }

  /** What's left lying about after a disaster: `kind` is "snow", "mud", "glass" or "leaves". It's flat, so one can walk over it. */
  function litter(ctx, list, { kind, worst }) {
    const tones = { snow: ["#dfe6e6", "#a9c3c0"], mud: ["#7a5a3c", "#5f4530"], glass: ["#cfe0dd", "#8fa9a6"], leaves: ["#c9713f", "#8a5a34"] }[kind];
    const parts = [];
    for (let k = 0; k < Math.min(list.length, worst ? 16 : 6); k++) {
      const [x, y] = spot(list, k * 3 + 1);
      parts.push({ y: 1 + k * 0.001, draw: () => {
        for (let j = 0; j < 9; j++) {
          ctx.fillStyle = tones[j % 2];
          const [dx, dy] = [((j * 7 + k * 5) % 19) - 9, ((j * 5 + k * 3) % 9) - 4];
          ctx.fillRect(x + dx, y + dy, kind === "mud" || kind === "snow" ? 7 : 2, kind === "mud" ? 3 : 2);
        }
      } });
      // A bucket under every third hole.
      if (k % 3 === 0) parts.push({ y: y + 2, draw: () => {
        for (const [colour, dx, dy, w, h] of [[C.i, -5, -9, 10, 10], [C.d, -4, -8, 8, 8], [C.l, -4, -8, 2, 7], ["#7fa3a8", -3, -8, 6, 2]]) {
          ctx.fillStyle = colour;
          ctx.fillRect(x + dx, y + dy, w, h);
        }
      } });
    }
    return parts;
  }

  /** The yard, where there's weather. */
  function skies(ctx, room, clock, { season, weather }) {
    const parts = [];
    const flakes = (count, draw) => parts.push({ y: 9994, draw: () => { for (let k = 0; k < count; k++) draw(k); } });
    if (weather === "snow") {
      parts.push({ y: 0.5, draw: () => { ctx.fillStyle = "rgba(232, 238, 238, 0.62)"; ctx.fillRect(0, 74, room.w, room.h - 74); } });
      flakes(70, (k) => { ctx.fillStyle = "#f4f7f7"; ctx.fillRect((k * 71 + Math.sin(clock + k) * 8 + 480) % room.w, (k * 53 + clock * (14 + (k % 5) * 3)) % room.h, k % 4 ? 1 : 2, k % 4 ? 1 : 2); });
    } else if (weather === "rain") {
      parts.push({ y: 9993, draw: () => { ctx.fillStyle = "rgba(40, 50, 70, 0.22)"; ctx.fillRect(0, 0, room.w, room.h); } });
      flakes(80, (k) => { ctx.fillStyle = "rgba(200, 215, 220, 0.55)"; ctx.fillRect((k * 67) % room.w, (k * 47 + clock * 260) % room.h, 1, 6); });
    }
    if (season === "autumn") parts.push({ y: 0.6, draw: () => { for (let k = 0; k < 60; k++) { ctx.fillStyle = ["#c9713f", "#eccf7c", "#8a5a34"][k % 3]; ctx.fillRect((k * 97 + 13) % room.w, 90 + ((k * 61) % (room.h - 110)), 2, 2); } } });
    return parts;
  }

  /**
   * Everything there is to see in this room beyond the usual. `sight` is run.happenings.sight(),
   * `damage` run.disaster.damage(), `alarm` whether the bell is ringing. `player` scares birds.
   */
  function critterParts(ctx, { roomId, room, clock, sight, damage, alarm, player, outside }) {
    const parts = roomId === "yard" && outside ? skies(ctx, room, clock, outside) : [];
    const here = sight && (sight.room === null || sight.room === roomId);
    const list = here || damage ? floorOf(roomId, room) : [];
    if (here && list.length) {
      if (sight.what === "pigeon") parts.push(pigeon(ctx, list, clock, player));
      if (sight.what === "dog") {
        const at = list.find(([x, y]) => x > room.w * 0.55 && y > room.h * 0.45) ?? spot(list, 5);
        parts.push({ y: at[1], draw: () => { shade(ctx, at[0] - 5, at[1] - 1, 11); sprite(ctx, Math.floor(clock * 4) % 2 && Math.floor(clock / 3) % 2 ? DOG.wag : DOG.sit, at[0] - 5, at[1] - 11); } });
      }
      if (sight.what === "plants") for (let k = 0; k < Math.min(31, list.length); k++) {
        const [x, y] = spot(list, k);
        parts.push({ y, draw: () => { shade(ctx, x - 4, y - 1, 9); sprite(ctx, PLANTS[k % 2], x - 4, y - 9, k % 3 === 0); } });
      }
    }
    if (damage && (damage.room === roomId || (damage.worst && roomId === "lobby"))) parts.push(...litter(ctx, list, damage));
    const cover = (colour) => parts.push({ y: 9995, draw: () => { ctx.fillStyle = colour; ctx.fillRect(0, 0, room.w, room.h); } });
    if (roomId !== "yard") {
      if (sight?.what === "dark") cover("rgba(20, 16, 40, 0.62)");
      else if (damage?.worst) cover("rgba(20, 16, 40, 0.28)"); // running on the generator
    }
    if (alarm && Math.floor(clock * 2) % 2) cover("rgba(178, 63, 46, 0.16)");
    return parts;
  }

  Object.assign(globalThis, { critterParts });
}

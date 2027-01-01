// Draws whatever occasions.js says is on: bunting, balloons, pizza boxes, a flamingo. Like
// decor.js, it's a few pixels over the room's picture and in nobody's way.
{
  const INK = "#2e1d17";
  const DARK = ["storage", "servers", "executive"];
  /** What's on this month, on the lobby wall, to be read like anything else there. */
  const NOTICE = { kind: "occasion", area: [60, 40, 16, 13], at: [68, 64] };

  /** `desk` is where to tie a birthday balloon, if it's somebody's day in this room: { x, y, z }. */
  function festoonParts(ctx, { roomId, room, clock, occasion, dusk = 0, desk = null }) {
    const dot = (colour, x, y, w = 1, h = 1) => {
      ctx.fillStyle = colour;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const parts = [];
    const add = (y, draw) => parts.push({ y, draw });
    /** A balloon on a string, tied at x, y. It sways a little. */
    const balloon = (x, y, colour, tall = 20, k = 0) => {
      const sway = Math.round(Math.sin(clock * 0.9 + k * 2.1));
      for (let n = 0; n < tall; n += 2) dot("#8c6424", x + (n > tall / 2 ? sway : 0), y - n, 1, 2);
      const [bx, by] = [x - 3 + sway, y - tall - 8];
      dot(INK, bx, by - 1, 7, 10);
      dot(INK, bx - 1, by, 9, 7);
      dot(colour, bx, by, 7, 7);
      dot(colour, bx + 1, by + 7, 5, 1);
      dot("#fff8e2", bx + 1, by + 1, 2, 2);
    };
    const bunch = (x, y, colours) => colours.forEach((colour, k) => balloon(x + k * 6, y, colour, [18, 25, 16][k % 3], k));
    const pizza = (x, y, high) => {
      for (let n = 0; n < high; n++) {
        const nudge = (n * 5) % 3;
        dot(INK, x + nudge, y - n * 4, 18, 5);
        dot(n % 2 ? "#d6a873" : "#e8d3a4", x + 1 + nudge, y + 1 - n * 4, 16, 3);
        dot("#a43f2c", x + 6 + nudge, y + 2 - n * 4, 5, 1);
      }
    };
    /** One left open, with a slice that nobody wants to be seen taking. */
    const lastSlice = (x, y) => {
      dot(INK, x, y, 18, 11);
      dot("#e8d3a4", x + 1, y + 1, 16, 9);
      dot("#eccf7c", x + 5, y + 3, 7, 2);
      dot("#eccf7c", x + 6, y + 5, 5, 2);
      dot("#eccf7c", x + 7, y + 7, 2, 1);
      dot("#a43f2c", x + 7, y + 4, 2, 1);
    };
    const cakes = (x, y) => {
      dot(INK, x - 1, y + 4, 28, 3);
      dot("#f3e9cd", x, y + 4, 26, 2);
      for (const [k, colour] of ["#e8b79a", "#9db587", "#eccf7c", "#e8b79a"].entries()) {
        dot("#7a4d33", x + 2 + k * 6, y + 1, 4, 3);
        dot(colour, x + 1 + k * 6, y - 1, 6, 2);
        dot("#a43f2c", x + 3 + k * 6, y - 2, 2, 1);
      }
    };

    if (occasion && !DARK.includes(roomId)) {
      const { flags, rooms, props } = occasion;
      if (rooms.includes(roomId) && flags.length) add(0.35, () => {
        for (let x = 20, n = 0; x < room.w - 26; x += 9, n++) {
          const y = 15 + [0, 1, 2, 3, 2, 1][n % 6];
          dot("#7a4d33", x, y, 9, 1);
          const colour = flags[n % flags.length];
          for (let row = 0; row < 4; row++) dot(colour, x + 1 + row, y + 1 + row * 2, 7 - row * 2, 2);
        }
      });
      if (roomId === "lobby") {
        add(0.45, () => {
          const [x, y] = [60, 24];
          dot(INK, x, y, 16, 14);
          dot("#fff8e2", x + 1, y + 1, 14, 12);
          dot(flags[0] ?? "#84412c", x + 1, y + 1, 14, 3);
          for (const row of [6, 8, 10]) dot("#7a4d33", x + 3, y + row, row === 10 ? 6 : 10, 1);
        });
        if (props.includes("balloons")) add(172.3, () => bunch(166, 138, [flags[0], flags[1] ?? flags[0], flags[2] ?? flags[0]]));
        if (props.includes("ball")) add(172.3, () => {
          dot(INK, 167, 138, 8, 8);
          dot(INK, 166, 139, 10, 6);
          dot("#fff8e2", 167, 139, 8, 6);
          dot(INK, 170, 141, 2, 2);
          dot(INK, 167, 140, 1, 2);
          dot(INK, 174, 143, 1, 2);
        });
        if (props.includes("eggs")) add(172.3, () => {
          for (const [k, colour] of ["#e8b79a", "#9db587", "#a9c3c0", "#eccf7c"].entries()) {
            dot(INK, 165 + k * 5, 141, 5, 6);
            dot(colour, 166 + k * 5, 142, 3, 4);
          }
          dot("#8c6424", 164, 146, 22, 3);
        });
        if (props.includes("flamingo")) add(172.3, () => {
          const y = 118 + Math.round(Math.sin(clock * 0.7));
          dot("#c4627a", 170, y + 14, 18, 8); // the ring
          dot("#e58ca0", 170, y + 14, 18, 3);
          dot("#e58ca0", 171, y + 3, 4, 13); // the neck
          dot("#e58ca0", 169, y, 7, 5);
          dot(INK, 166, y + 2, 3, 3);
          dot(INK, 172, y + 1, 1, 1);
          dot("#c4627a", 185, y + 10, 5, 5);
        });
      }
      if (props.includes("treat") && roomId === "break") add(182.3, () => cakes(66, 150));
      // The thermometer is on the door of the fridge, where everybody has to look at it.
      if (props.includes("thermometer") && roomId === "break") add(90, () => {
        dot(INK, 206, 33, 9, 20);
        dot("#fff8e2", 207, 34, 7, 18);
        dot("#cdb78e", 209, 36, 3, 12);
        dot("#a43f2c", 209, 40, 3, 9);
        dot("#a43f2c", 208, 47, 5, 4);
      });
      if (props.includes("cobwebs")) add(0.36, () => {
        for (const [x, way] of [[17, 1], [room.w - 18, -1]]) for (let n = 0; n < 16; n++) {
          dot("#cfc6b4", x + n * way, 40 - n);
          if (n % 5 === 0) for (let k = 0; k < n; k += 2) dot("#cfc6b4", x + k * way, 40 - n + k / 2);
        }
      });
      // The pizza comes with the evening, and nobody clears it away.
      if (props.includes("pizza") && dusk > 0) {
        if (roomId === "conference") add(135.2, () => { pizza(98, 105, 4); pizza(190, 105, 2); lastSlice(140, 101); });
        if (roomId === "cfo") add(254.2, () => { pizza(54, 229, 3); lastSlice(82, 226); });
        if (roomId === "sales") add(262.2, () => { pizza(380, 237, 3); lastSlice(410, 233); });
      }
    }
    if (desk) add(desk.z, () => { balloon(desk.x, desk.y, "#d9662b", 20, 1); balloon(desk.x + 7, desk.y, "#456075", 15, 2); });
    if (dusk > 0) add(1e6, () => {
      ctx.fillStyle = `rgba(38, 32, 66, ${(Math.ceil(dusk * 4) / 4) * 0.3})`; // in steps, like the fades
      ctx.fillRect(0, 0, room.w, room.h);
    });
    return parts;
  }

  Object.assign(globalThis, { festoonParts, NOTICE_BOARD: NOTICE });
}

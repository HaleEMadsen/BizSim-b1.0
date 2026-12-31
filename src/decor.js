// Draws what almanac.js works out: December's lights, cleared desks, the comforts of a good
// year, and the player's own desk as it fills up. Each is a few pixels over the room's picture,
// and none is in anybody's way.
{
  const INK = "#2e1d17";
  const LIGHTS = ["#d9662b", "#eccf7c", "#9db587", "#a9c3c0"];
  const DARK = ["storage", "servers"]; // nobody decorates in here

  /** `boxes` says where to put a cardboard box: { x, y, z }, `z` being the depth, and `mine` which desk is the player's own. */
  function decorParts(ctx, { roomId, room, clock, almanac, boxes, mine: own }) {
    const dot = (colour, x, y, w = 1, h = 1) => {
      ctx.fillStyle = colour;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    /** What piles up on a desk, from the corner where the papers go. */
    const gather = (mine, x, y) => {
      for (let n = 0; n < mine.pile; n++) {
        const nudge = (n * 7) % 3;
        dot(INK, x + nudge, y - n * 2, 11, 3);
        dot(n % 3 === 1 ? "#eccf7c" : "#f3e9cd", x + 1 + nudge, y - n * 2, 9, 2);
      }
      if (mine.behind) for (const [n, dx] of [[0, -19], [1, -13], [2, -7]]) {
        dot(["#eccf7c", "#9db587", "#d58a5c"][n], x + dx, y + 13 + (n % 2), 5, 5);
        dot("#8c6424", x + dx + 1, y + 15 + (n % 2), 3, 1);
      }
      if (mine.mug) {
        dot(INK, x - 7, y - 1, 6, 6);
        dot("#31543f", x - 6, y, 4, 4);
        dot("#5b2b20", x - 6, y, 4, 1);
      }
      if (mine.plant) {
        dot("#a85c3c", x + 28, y + 4, 4, 4);
        dot("#4f7150", x + 27, y, 2, 4);
        dot("#76956a", x + 29, y - 2, 2, 6);
        dot("#4f7150", x + 31, y, 2, 4);
      }
    };
    const parts = [];
    const add = (y, draw) => parts.push({ y, draw });
    const lit = (n) => Math.floor(clock * 0.8 + n * 1.7) % 4 > 0;

    if (almanac.holiday() && !DARK.includes(roomId)) {
      // A string of lights along the beam, slack between the nails.
      add(0.3, () => {
        for (let x = 22, n = 0; x < room.w - 22; x += 6, n++) {
          const y = 15 + [0, 1, 2, 2, 1][n % 5];
          dot("#31543f", x, y, 6, 1);
          if (n % 2) dot(lit(n) ? LIGHTS[n % 4] : "#7a4d33", x + 2, y + 1, 2, 2);
        }
      });
      // The big potted trees are pressed into service.
      room.fronts.forEach((front, k) => {
        if (front.w !== 31 || front.h !== 54) return;
        add(front.base + 0.1, () => {
          [[9, 9], [20, 8], [14, 14], [6, 18], [23, 17], [12, 22], [19, 24]].forEach(([dx, dy], n) => dot(lit(n + k) ? LIGHTS[(n + k) % 4] : "#38543c", front.x + dx, front.y + dy, 2, 2));
          dot("#c79a3e", front.x + 14, front.y - 2, 3, 3);
          dot("#eccf7c", front.x + 15, front.y - 3, 1, 5);
          dot("#eccf7c", front.x + 13, front.y - 1, 5, 1);
        });
      });
    }
    if (roomId === "lobby" && almanac.outside().month === 10) add(172.2, () => {
      dot(INK, 170, 139, 9, 8); // somebody has carved a pumpkin
      dot("#d9662b", 171, 140, 7, 6);
      dot("#4f7150", 174, 137, 1, 3);
      dot(lit(1) ? "#f3b445" : INK, 172, 142, 1, 1);
      dot(lit(1) ? "#f3b445" : INK, 176, 142, 1, 1);
      dot(INK, 173, 144, 3, 1);
    });

    for (const { x, y, z } of boxes) add(z, () => {
      dot(INK, x - 1, y - 1, 15, 11);
      dot("#d6a873", x, y, 13, 9);
      dot("#bd8a5a", x, y + 5, 13, 4);
      dot("#f3e9cd", x + 2, y - 3, 4, 4); // a picture frame, and a plant that will be forgotten
      dot("#456075", x + 3, y - 2, 2, 2);
      dot("#4f7150", x + 8, y - 4, 1, 5);
      dot("#76956a", x + 7, y - 4, 3, 2);
      dot("#7a4d33", x + 5, y + 6, 3, 1);
    });

    const level = almanac.comforts();
    if (roomId === "break") {
      if (level > 0) add(82.2, () => { // a bowl of fruit that somebody pays for
        dot(INK, 142, 48, 7, 5);
        dot("#456075", 143, 49, 5, 3);
        dot("#d9662b", 143, 47, 2, 2);
        dot("#eccf7c", 145, 46, 2, 3);
        dot("#94b876", 147, 47, 1, 2);
      });
      if (level > 1) add(82.3, () => { // and a proper coffee machine
        dot("#c79a3e", 66, 34, 17, 1);
        dot("#c79a3e", 66, 52, 17, 1);
        dot("#eccf7c", 72, 31, 5, 3);
        dot(INK, 73, 30, 3, 1);
      });
      if (level < 0) add(82.2, () => { // or a note about the biscuits
        dot(INK, 103, 35, 13, 10);
        dot("#f3e9cd", 104, 36, 11, 8);
        for (const row of [38, 40, 42]) dot("#84412c", 106, row, 7, 1);
      });
    }
    if (roomId === "lobby" && level > 0) add(0.4, () => {
      for (let n = 0; n < level; n++) { // plaques, one for each good year
        const x = 232 + n * 7;
        dot(INK, x, 24, 6, 8);
        dot("#8c6424", x + 1, 25, 4, 6);
        dot("#eccf7c", x + 2, 26, 2, 2);
      }
    });
    if (roomId === "lobby" && level > 2) add(328.2, () => {
      dot("#c79a3e", 185, 318, 30, 1); // brass on the doormat
      dot("#c79a3e", 185, 330, 30, 1);
    });

    if (roomId === own.room) {
      const mine = almanac.desk();
      if (own.finance) add(own.depth, () => gather(mine, 306, 283));
      if (!own.finance && mine.level) add(129.2, () => { // a better chair
        const [trim, leather, light] = mine.level > 1 ? ["#c79a3e", "#2f3f4d", "#456075"] : ["#8c6424", "#38543c", "#4f7150"];
        dot(leather, 267, 83, 18, 24);
        dot(light, 267, 83, 18, 2);
        dot(light, 267, 85, 2, 22);
        for (const y of [88, 94, 100]) for (const x of [272, 276, 280]) dot(trim, x, y);
        if (mine.level > 1) dot(trim, 268, 81, 16, 1);
      });
      if (!own.finance && mine.first) add(0.4, () => {
        dot(INK, 258, 24, 13, 11);
        dot("#c79a3e", 259, 25, 11, 9);
        dot("#f3e9cd", 260, 26, 9, 7);
        dot("#8c6424", 262, 28, 5, 1);
        dot("#8c6424", 262, 30, 3, 1);
        dot("#a43f2c", 266, 30, 2, 2);
      });
      if (!own.finance) add(131.2, () => gather(mine, 270, 104));
    }
    return parts;
  }

  /** The frame can be read like any other thing on a wall. */
  const FRAME = { kind: "first-frame", area: [258, 40, 13, 16], at: [264, 63] };

  Object.assign(globalThis, { decorParts, FIRST_FRAME: FRAME });
}

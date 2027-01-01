// The pictures on the player's computer: one for each app, and the view behind them. All drawn
// here, on a grid of 20 by 20, in the colours that office software has taught everybody to expect.
{
  // Each: the tile's colour, its shaded edge, and then blocks of [colour, x, y, width, height].
  const [W, INK, GREY] = ["#fffdf4", "#2e1d17", "#c9c3b4"];
  const [RED, BLUE, YELLOW, GREEN] = ["#d8463a", "#3f78d0", "#efb52f", "#3a9a55"];
  const ICONS = {
    post: [W, GREY, ["#ece6d6", 3, 5, 14, 10], [BLUE, 3, 14, 5, 2], [GREEN, 8, 14, 5, 2], [YELLOW, 13, 14, 4, 2], [RED, 3, 5, 2, 2], [RED, 15, 5, 2, 2], [RED, 5, 6, 2, 2], [RED, 7, 8, 2, 2], [RED, 9, 9, 2, 2], [RED, 11, 8, 2, 2], [RED, 13, 6, 2, 2]],
    work: [BLUE, "#2c579c", [W, 4, 4, 12, 12], [BLUE, 6, 10, 2, 2], [BLUE, 8, 12, 2, 2], [BLUE, 10, 10, 2, 2], [BLUE, 12, 8, 2, 2], [YELLOW, 14, 6, 2, 2]],
    files: [W, GREY, [YELLOW, 3, 5, 6, 2], [YELLOW, 3, 7, 14, 3], [GREEN, 3, 10, 7, 6], [BLUE, 10, 10, 7, 6], [W, 5, 12, 10, 1]],
    slides: [YELLOW, "#c48a18", [W, 3, 5, 14, 10], ["#e08a1e", 5, 7, 10, 6], [W, 6, 11, 2, 2], [W, 9, 9, 2, 4], [W, 12, 8, 2, 5]],
    analyst: ["#5b2f63", "#421f49", [W, 3, 4, 14, 9], [W, 5, 13, 3, 3], ["#38a5c9", 5, 7, 2, 3], [GREEN, 8, 7, 2, 3], [YELLOW, 11, 7, 2, 3], [RED, 14, 7, 1, 3]],
    trail: ["#f4cf56", "#cda32c", ["#fff6d2", 4, 3, 12, 14], ["#c8b57c", 6, 6, 8, 1], ["#c8b57c", 6, 9, 8, 1], ["#c8b57c", 6, 12, 5, 1], [RED, 9, 2, 2, 3], ["#a22f26", 9, 4, 2, 1]],
    month: [W, GREY, [BLUE, 3, 3, 14, 4], [INK, 6, 2, 1, 3], [INK, 13, 2, 1, 3], ["#e9e3d2", 3, 7, 14, 10]],
    books: ["#2f8f57", "#20693e", [W, 4, 4, 12, 12], ["#2f8f57", 4, 7, 12, 1], ["#2f8f57", 4, 10, 12, 1], ["#2f8f57", 4, 13, 12, 1], ["#2f8f57", 8, 4, 1, 12], ["#a9d8b6", 9, 11, 7, 2]],
    sales: ["#2f9fd8", "#1f74a3", [W, 6, 6, 6, 3], [W, 4, 8, 12, 5], [W, 3, 10, 14, 3], ["#2f9fd8", 6, 10, 2, 2], ["#2f9fd8", 9, 10, 2, 2], ["#2f9fd8", 12, 10, 2, 2]],
    news: ["#b3262e", "#821920", [W, 3, 4, 14, 12], [INK, 5, 6, 10, 2], ["#9c968a", 5, 10, 4, 4], ["#9c968a", 10, 10, 5, 1], ["#9c968a", 10, 12, 5, 1], ["#9c968a", 10, 14, 3, 1]],
    people: ["#5661b8", "#3d4690", ["#f0c9a0", 11, 5, 4, 4], ["#a9b1ea", 10, 10, 7, 5], ["#d59a72", 5, 5, 4, 4], ["#5b3a29", 5, 4, 4, 2], ["#e4b95c", 11, 4, 4, 2], [W, 3, 10, 7, 6]],
    terms: ["#e0752d", "#ab531a", [W, 5, 3, 11, 14], ["#ab531a", 5, 3, 2, 14], ["#e0752d", 10, 6, 3, 1], ["#e0752d", 9, 7, 1, 4], ["#e0752d", 13, 7, 1, 4], ["#e0752d", 10, 9, 3, 1]],
    record: ["#1f6aa8", "#154c7a", [W, 4, 6, 12, 10], ["#1f6aa8", 9, 3, 2, 4], ["#d59a72", 6, 8, 3, 3], ["#5b3a29", 6, 7, 3, 1], ["#456075", 5, 12, 5, 2], ["#9fb6c9", 11, 9, 4, 1], ["#9fb6c9", 11, 11, 4, 1], [YELLOW, 11, 13, 3, 2]],
    scrapbook: ["#8a5a34", "#63401f", ["#f6ecd2", 4, 3, 13, 14], ["#63401f", 4, 3, 1, 14], [W, 7, 5, 5, 5], ["#7fb0c9", 8, 6, 3, 2], [GREEN, 8, 8, 3, 1], [YELLOW, 11, 4, 2, 2], [W, 10, 10, 5, 5], [RED, 11, 11, 3, 3], ["#c8b57c", 6, 12, 3, 1], ["#c8b57c", 6, 14, 3, 1]],
    quill: ["#d57a55", "#a4552f", [W, 13, 3, 3, 3], [W, 11, 4, 4, 4], [W, 9, 6, 4, 4], [W, 7, 8, 4, 4], ["#f3d3bd", 12, 6, 2, 1], ["#f3d3bd", 10, 8, 2, 1], [INK, 6, 12, 2, 2], [INK, 4, 14, 2, 2], [INK, 4, 16, 10, 1]],
    money: ["#1e9e8a", "#13705f", [W, 8, 4, 4, 1], [W, 7, 5, 6, 2], [W, 6, 7, 8, 5], ["#d9f2ea", 11, 6, 1, 4], ["#8a5a34", 3, 11, 14, 2], ["#b98048", 4, 13, 12, 2], ["#8a5a34", 6, 15, 8, 1], ["#e3b36f", 5, 12, 3, 1], ["#e3b36f", 11, 13, 3, 1]],
  };
  // Figures for the calendar, three dots wide: each row is a number from 0 to 7.
  const FONT = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7] };

  /** An app's picture, crisp at any size. The calendar shows the month's number. */
  function appIcon(id, { month = 1 } = {}) {
    const node = document.createElement("canvas");
    Object.assign(node, { width: 20, height: 20, className: "app-icon" });
    node.setAttribute("aria-hidden", "true");
    const pen = node.getContext("2d");
    const [tile, edge, ...blocks] = ICONS[id];
    const fill = (colour, ...at) => {
      pen.fillStyle = colour;
      pen.fillRect(...at);
    };
    fill(edge, 2, 0, 16, 20);
    fill(edge, 0, 2, 20, 16);
    fill(edge, 1, 1, 18, 18);
    fill(tile, 2, 1, 16, 17);
    fill(tile, 1, 2, 18, 15);
    for (const [colour, ...at] of blocks) fill(colour, ...at);
    if (id === "month") {
      const text = String(month);
      [...text].forEach((digit, n) => FONT[digit].forEach((row, y) => [4, 2, 1].forEach((bit, x) => row & bit && fill(RED, (text.length > 1 ? 6 : 8) + n * 4 + x, 9 + y, 1, 1))));
    }
    return node;
  }

  // The hills behind the icons: the colours of each season's sky, far hills, near hills and field.
  const VIEWS = {
    winter: ["#8fa9b5", "#c5d3d3", "#a9bcc2", "#d7dfdc", "#eef0ea"], spring: ["#8dbfc4", "#dfe8cf", "#7fa58a", "#8fb56c", "#a8c977"],
    summer: ["#79b4cc", "#e9e2bc", "#6d9a7c", "#6f9f52", "#d9bb58"], autumn: ["#d9996a", "#f1d29b", "#8b6a5c", "#b5653a", "#cf9440"],
  };
  /** A farm under this month's weather, for the desktop. Low and blocky on purpose. */
  function wallpaper({ season, weather }) {
    const [w, h] = [240, 135];
    const node = document.createElement("canvas");
    Object.assign(node, { width: w, height: h, className: "wallpaper" });
    node.setAttribute("aria-hidden", "true");
    const pen = node.getContext("2d");
    const fill = (colour, x, y, wide = 1, high = 1) => {
      pen.fillStyle = colour;
      pen.fillRect(Math.round(x), Math.round(y), wide, high);
    };
    const [high, low, far, near, field] = VIEWS[season];
    const dull = weather === "clear" ? 0 : 0.35;
    const d = createDice(createRandom(seedFrom(11, season)));
    const parts = (colour) => [1, 3, 5].map((n) => parseInt(colour.slice(n, n + 2), 16));
    const blend = (a, b, t) => `#${parts(a).map((value, n) => Math.round(value + (parts(b)[n] - value) * t).toString(16).padStart(2, "0")).join("")}`;
    for (let band = 0; band < 12; band++) fill(blend(blend(high, low, Math.min(1, band / 9)), "#8d949a", dull), 0, band * 9, w, 9);
    if (weather === "clear") for (const [x, y, wide, high2] of [[172, 20, 14, 18], [170, 22, 18, 14]]) fill("#f7e7a6", x, y, wide, high2);
    for (let n = 0; n < (weather === "clear" ? 3 : 8); n++) {
      const [x, y] = [d.int(0, w), d.int(8, 42)];
      for (const [dx, dy, wide] of [[0, 3, 34], [6, 0, 16], [4, 6, 22]]) fill(weather === "clear" ? "#f4f1e2" : "#b9bdbd", x + dx - 12, y + dy, wide, 3);
    }
    const hills = (colour, base, tall, slow, shift) => {
      for (let x = 0; x < w; x += 2) {
        const y = Math.round((base - tall * (Math.sin(x / slow + shift) + 0.5 * Math.sin(x / (slow * 0.43) + shift * 2))) / 2) * 2;
        fill(colour, x, y, 2, h - y);
      }
    };
    hills(blend(far, "#8d949a", dull / 2), 82, 7, 34, 1);
    hills(near, 98, 6, 47, 3.1);
    fill(field, 0, 108, w, h);
    for (let y = 110; y < h; y += 5) for (let x = (y * 7) % 9; x < w; x += 9) fill(blend(field, near, 0.45), x, y, 5, 1);
    // The barn, its silo, and pines that don't care what season it is.
    fill(INK, 150, 82, 34, 28);
    fill("#a03b2e", 151, 88, 32, 21);
    for (let n = 0; n < 6; n++) fill("#5b3a29", 151 + n * 2.7, 87 - n, 32 - n * 5.4, 1);
    fill("#7e2c22", 151, 100, 32, 1);
    fill(W, 162, 97, 10, 12);
    fill("#a03b2e", 163, 98, 8, 11);
    fill(W, 166, 98, 2, 11);
    fill(INK, 187, 74, 10, 36);
    fill("#c9c3b4", 188, 78, 8, 31);
    fill("#8d8478", 188, 75, 8, 3);
    for (let y = 82; y < 108; y += 6) fill("#a39c8e", 188, y, 8, 1);
    for (const [x, y] of [[18, 108], [30, 112], [44, 107], [210, 110], [224, 113], [128, 107]]) {
      for (let n = 0; n < 5; n++) fill(season === "winter" && n % 2 ? "#e6ece8" : n % 2 ? "#2f5240" : "#3b6549", x - n * 1.4, y - 20 + n * 4, 2 + n * 2.8, 4);
      fill("#5b3a29", x, y, 2, 3);
    }
    if (weather === "rain") for (let n = 0; n < 150; n++) fill("#a9c3cc", d.int(0, w), d.int(0, h), 1, 4);
    if (weather === "snow") for (let n = 0; n < 170; n++) fill("#f8f8f2", d.int(0, w), d.int(0, h), d.int(1, 2), 1);
    return node;
  }

  Object.assign(globalThis, { APP_ICONS: ICONS, appIcon, wallpaper });
}

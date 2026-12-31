// The rooms, seen from the player's own chair, or from the front of the room.
{
  const C = { ink: "#2e1d17", w0: "#452a1f", w1: "#5e3a28", w2: "#7a4d33", w3: "#966343", o0: "#a8744a", o1: "#bd8857", o2: "#c89562", o3: "#d6a873", c0: "#cdb78e", c1: "#e6d6b0", c2: "#f3e9cd", g0: "#26392c", g1: "#38543c", g2: "#4f7150", g3: "#74946a", b0: "#8c6424", b1: "#c79a3e", b2: "#eccf7c", r0: "#5b2b20", r1: "#84412c", r2: "#a85c3c", sky: "#a9c3c0" };
  const cache = new Map();
  /** A person, drawn once for each expression and size. */
  function bust(id, s, pose) {
    const key = [id, s.toFixed(3), JSON.stringify(pose)].join();
    if (!cache.has(key)) {
      if (cache.size > 500) cache.clear();
      cache.set(key, drawBust(CAST[id].look, s, pose));
    }
    return cache.get(key);
  }

  function painter(ctx, W, H, texts) {
    const u = H / 200; // everything below is measured in two-hundredths of the height
    const X = (x) => Math.round(W / 2 + x * u), Y = (y) => Math.round(y * u);
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(X(x), Y(y), Math.max(1, X(x + w) - X(x)), Math.max(1, Y(y + h) - Y(y))); };
    const box = (x, y, w, h, c) => { const i = 1 / u; r(x - i, y - i, w + 2 * i, h + 2 * i, C.ink); r(x, y, w, h, c); };
    /** A solid slab between two horizontal edges of different widths, without smoothing. */
    const slab = (y0, half0, y1, half1, c) => {
      ctx.fillStyle = c;
      const [a, b] = [Y(y0), Y(y1)];
      for (let y = a; y < b; y++) { const half = (half0 + ((half1 - half0) * (y - a)) / (b - a)) * u; ctx.fillRect(Math.round(W / 2 - half), y, Math.round(half * 2), 1); }
    };
    const edge = W / 2 / u;
    /** Writing is set over the picture at the screen's own sharpness, or nobody could read it. */
    const write = (text, x, y, size, most, align = "left") => texts.push({ text, x: W / 2 + x * u, y: y * u, size: size * u, most: most * u, align });
    function window(x, y, w, h) {
      box(x - 4, y - 4, w + 8, h + 8, C.w2);
      box(x, y, w, h, C.sky);
      r(x, y, w, h * 0.3, "#e6d3b0");
      for (let i = 0; i < w; i++) { const hill = h * (0.36 + 0.09 * Math.sin((x + i) / 9) + 0.05 * Math.sin((x + i) / 4)); r(x + i, y + h - hill, 1, hill, C.g3); r(x + i, y + h - hill * 0.55, 1, hill * 0.55, C.g2); }
      r(x + w / 2 - 1.2, y, 2.4, h, C.w2);
      r(x, y + h / 2 - 1.2, w, 2.4, C.w2);
      box(x - 7, y + h + 4, w + 14, 4, C.w3);
    }
    function panels(top) {
      r(-edge, top, edge * 2, 200 - top, C.g1);
      r(-edge, top, edge * 2, 3, C.w3);
      r(-edge, top + 3, edge * 2, 1, C.ink);
      for (let x = -Math.ceil(edge / 34) * 34; x < edge; x += 34) { r(x + 4, top + 9, 26, 1, C.g0); r(x + 4, top + 9, 1, 60, C.g0); r(x + 29, top + 9, 1, 60, C.g2); }
    }
    function chair(x, y, s) {
      box(x - 27 * s, y - 40 * s, 54 * s, 70 * s, C.r1);
      r(x - 25 * s, y - 38 * s, 50 * s, 3 * s, C.r2);
      for (const k of [-1, 1]) r(x + k * 19 * s - s, y - 33 * s, 2 * s, 2 * s, C.b1);
    }
    function person(id, x, base, s, pose) {
      const image = bust(id, s * u, pose);
      ctx.drawImage(image, X(x) - Math.round(image.width / 2), Y(base) - image.height + 1);
    }
    function chart(x, y, w, h, slide) {
      box(x - 3, y - 3, w + 6, h + 6, C.w1);
      box(x, y, w, h, C.c2);
      if (!slide) {
        [9, 15, 13, 24, 32].forEach((b, i) => r(x + 9 + i * 10, y + h - 8 - b * (h / 46), 7, b * (h / 46), [C.g2, C.g2, C.r1, C.g2, C.b1][i]));
        r(x + 6, y + h - 8, 54, 1, C.ink);
        return;
      }
      write(slide.title, x + 5, y + 4, 7, w - 10);
      const top = Math.max(...slide.bars.map((b) => b[1]));
      const step = (w - 16) / slide.bars.length;
      slide.bars.forEach(([label, value], i) => {
        const tall = (value / top) * (h - 46), bx = x + 8 + i * step + step * 0.18;
        r(bx, y + h - 22 - tall, step * 0.64, tall, value === top ? C.r1 : C.g2);
        write(String(value), bx + step * 0.32, y + h - 30 - tall, 6.4, step, "center");
        write(label, bx + step * 0.32, y + h - 20, 6, step, "center");
      });
      write(slide.foot, x + 5, y + h - 9.5, 6, w - 10);
    }

    function office(t, pose) {
      r(-edge, 0, edge * 2, 200, C.w2);
      for (let x = -Math.ceil(edge / 22) * 22; x < edge; x += 22) { r(x, 0, 1, 200, C.w1); r(x + 1, 0, 1, 200, C.w3); }
      r(-edge, 0, edge * 2, 8, C.w0);
      r(-edge, 8, edge * 2, 2, C.b0);
      window(62, 28, 62, 66);
      // Books.
      const books = [C.r1, C.g1, C.b1, C.w3, "#456075", C.r2, C.g2, C.c0];
      const sx = -Math.min(edge + 10, 150);
      box(sx, 20, 74, 150, C.w1);
      for (let row = 0; row < 4; row++) {
        r(sx + 4, 25 + row * 32, 66, 27, C.w0);
        let x = sx + 6;
        for (let i = 0; x < sx + 64; i++) { const w = 3 + ((i * 7 + row * 5) % 4), h = 17 + ((i * 5 + row * 3) % 8); if ((i + row * 3) % 9 !== 7) { r(x, 52 + row * 32 - h, w, h, books[(i * 3 + row * 2) % 8]); r(x, 52 + row * 32 - h + 4, w, 1, C.b2); } x += w + 0.8; }
      }
      // Firelight, from somewhere off to the left.
      ctx.globalAlpha = 0.07 + 0.025 * Math.sin(t * 3.1) + 0.015 * Math.sin(t * 7.7);
      r(-edge, 0, edge * 0.9, 200, "#f3b445");
      ctx.globalAlpha = 1;
      chair(0, 128, 2.35);
      person(...pose[0]);
      // The desk, and what's on it.
      slab(171, edge * 0.86, 200, edge * 1.4, C.w3);
      slab(171, edge * 0.86, 173, edge * 0.9, C.o1);
      slab(169.5, edge * 0.86, 171, edge * 0.86, C.ink);
      for (const [x, y, w] of [[-120, 180, 40], [30, 188, 60], [-40, 194, 50], [90, 178, 30]]) r(x, y, w, 1, C.w2);
      box(-84, 176, 40, 9, C.c2); r(-80, 178, 24, 1, C.c0); r(-80, 181, 30, 1, C.c0);
      box(66, 158, 12, 17, C.c2); box(78, 162, 5, 8, C.c1); r(66, 158, 12, 2.5, C.w0);
      // A green lamp.
      box(106, 140, 3, 34, C.b1); box(94, 172, 27, 4, C.b0); box(90, 128, 35, 13, C.g2); r(90, 128, 35, 3, C.g3);
      // Your notepad.
      box(-30, 187, 60, 20, C.c2); r(-30, 187, 60, 3, C.r1); r(-25, 194, 38, 1, C.c0); r(-25, 198, 44, 1, C.c0);
    }

    function conference(t, pose, standing, slide) {
      r(-edge, 0, edge * 2, 200, C.c2);
      r(-edge, 0, edge * 2, 12, C.w1);
      r(-edge, 12, edge * 2, 1.5, C.c0);
      panels(92);
      for (let x = -Math.ceil(edge / 92) * 92 - 46; x < edge + 10; x += 92) if (Math.abs(x) > 60 || !standing) { box(x - 5, 0, 10, 200, C.w2); r(x - 4, 0, 2, 200, C.w3); }
      if (!standing) { chart(-34, 21, 68, 44); window(-124, 24, 42, 42); window(82, 24, 42, 42); }
      else { window(-20, 22, 48, 44); window(94, 22, 42, 44); }
      for (const p of pose) chair(p[1], p[2] - 52 * p[3], p[3] * 1.75);
      for (const p of pose) person(...p);
      const top = standing ? 142 : 160;
      slab(top - 1.5, edge * 0.94, top, edge * 0.95, C.ink);
      slab(top, edge * 0.95, 200, edge * 1.7, C.w2);
      slab(top, edge * 0.95, top + 2, edge, C.w3);
      for (const p of pose) { box(p[1] - 9, top + 6, 18, 5, C.c2); r(p[1] - 6, top + 8, 10, 1, C.c0); }
      if (standing) {
        // Your lectern, your notes, and the screen beside you.
        const sx = -Math.min(edge - 6, 218);
        chart(sx, 30, 96, 74, slide);
        box(sx + 45, 108, 4, 92, "#6d5d52");
        slab(176, 40, 200, 52, C.w1); slab(174.5, 40, 176, 40, C.ink); slab(176, 40, 178, 41, C.w3);
        box(-26, 181, 52, 24, C.c2);
        for (let i = 0; i < 4; i++) r(-21, 185 + i * 4, 30 + ((i * 11) % 13), 1, C.c0);
      } else { box(-34, 186, 68, 20, C.c2); r(-34, 186, 68, 3, C.g1); r(-28, 193, 40, 1, C.c0); r(-28, 197, 50, 1, C.c0); }
    }
    return { u, edge, office, conference };
  }

  /** Places round the table: [across, base, size], from the left. */
  const SEATS = { staff: [[-128, 178, 0.98], [-66, 168, 0.86], [0, 164, 0.8], [66, 168, 0.86], [128, 178, 0.98]], talk: [[-40, 150, 0.6], [2, 148, 0.57], [44, 147, 0.56], [86, 148, 0.57], [128, 150, 0.6]] };

  function drawRoom(ctx, W, H, mode, t, act) {
    const texts = [];
    const p = painter(ctx, W, H, texts);
    ctx.imageSmoothingEnabled = false;
    if (mode === "one") { p.office(t, [["Ingrid", 0, 186, 1.4, act("Ingrid", 0, 0)]]); return texts; }
    const ids = MODES[mode].present;
    const standing = mode === "talk";
    // They spread out as far as the window lets them.
    const spread = Math.max(0.4, Math.min(1.45, (p.edge - 48) / 128));
    const small = Math.max(0.72, Math.min(1, spread + 0.1));
    const seats = SEATS[mode].map(([x, y, s]) => standing ? [p.edge > 150 ? 42 + (x - 44) * Math.min(1.35, (p.edge - 70) / 110) + 14 : x * spread - 10 * spread, y, s * small] : [x * spread, y, s * small]);
    const place = (id) => (ids.includes(id) ? seats[ids.indexOf(id)][0] : 0);
    const cast = ids.map((id, i) => [id, seats[i][0], seats[i][1], seats[i][2], act(id, seats[i][0] / (128 * spread), place)]);
    cast.sort((a, b) => a[3] - b[3]); // those in the middle sit further off
    p.conference(t, cast, standing, SLIDES[act.slide ?? 0]);
    return texts;
  }
  globalThis.drawRoom = drawRoom;
}

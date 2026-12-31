// The rooms where people talk, seen from the player's own chair, or from the front of the room
// when the player is presenting. People come from bust.js. Everything is measured in
// two-hundredths of the picture's height, with 0 in the middle.
{
  const C = { ink: "#2e1d17", w0: "#452a1f", w1: "#5e3a28", w2: "#7a4d33", w3: "#966343", o0: "#a8744a", o1: "#bd8857", o2: "#c89562", c0: "#cdb78e", c1: "#e6d6b0", c2: "#f3e9cd", g0: "#26392c", g1: "#38543c", g2: "#4f7150", g3: "#74946a", b0: "#8c6424", b1: "#c79a3e", b2: "#eccf7c", r0: "#5b2b20", r1: "#84412c", r2: "#a85c3c", sky: "#a9c3c0" };
  const cache = new Map();
  let looks = 0;
  const numbers = new WeakMap(); // so that somebody new in an old chair gets a new face

  /** A person, drawn once for each expression and size. */
  function bust(look, s, pose) {
    if (!numbers.has(look)) numbers.set(look, ++looks);
    const key = `${numbers.get(look)}/${s.toFixed(3)}/${pose.mouth}${pose.blink}${pose.gaze}/${pose.down}/${pose.turn}${pose.mood}${pose.nod ?? 0}`;
    if (!cache.has(key)) {
      if (cache.size > 600) cache.clear();
      cache.set(key, drawBust(look, s, { ...pose, hand: null }));
    }
    return cache.get(key);
  }

  /** Their hands, over the rest of them. */
  function arms(look, s, hand, side) {
    if (!numbers.has(look)) numbers.set(look, ++looks);
    const key = `${numbers.get(look)}/${s.toFixed(3)}/${hand}${side}`;
    if (!cache.has(key)) cache.set(key, drawBust(look, s, { hand, side }));
    return cache.get(key);
  }

  function painter(ctx, W, H, middle, cam) {
    const u = H / 200;
    const X = (x) => Math.round(middle + (x - cam) * u);
    const Y = (y) => Math.round(y * u);
    const [left, right] = [cam - middle / u, cam + (W - middle) / u];
    const r = (x, y, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(X(x), Y(y), Math.max(1, X(x + w) - X(x)), Math.max(1, Y(y + h) - Y(y)));
    };
    /** From one side of the picture to the other. */
    const band = (y, h, c) => r(left - 1, y, right - left + 2, h, c);
    const box = (x, y, w, h, c) => {
      const i = 1 / u;
      r(x - i, y - i, w + 2 * i, h + 2 * i, C.ink);
      r(x, y, w, h, c);
    };
    /** A solid slab between two horizontal edges of different widths, without smoothing. */
    const slab = (y0, half0, y1, half1, c) => {
      ctx.fillStyle = c;
      const [a, b] = [Y(y0), Y(y1)];
      for (let y = a; y < b; y++) {
        const half = (half0 + ((half1 - half0) * (y - a)) / (b - a)) * u;
        ctx.fillRect(Math.round(X(0) - half), y, Math.round(half * 2), 1);
      }
    };
    const every = (gap, draw, from = 0) => {
      for (let x = Math.floor((left - from) / gap) * gap + from; x < right + gap; x += gap) draw(x);
    };
    function window(x, y, w, h) {
      box(x - 4, y - 4, w + 8, h + 8, C.w2);
      box(x, y, w, h, C.sky);
      r(x, y, w, h * 0.3, "#e6d3b0");
      for (let i = 0; i < w; i++) {
        const hill = h * (0.36 + 0.09 * Math.sin((x + i) / 9) + 0.05 * Math.sin((x + i) / 4));
        r(x + i, y + h - hill, 1, hill, C.g3);
        r(x + i, y + h - hill * 0.55, 1, hill * 0.55, C.g2);
      }
      r(x + w / 2 - 1.2, y, 2.4, h, C.w2);
      r(x, y + h / 2 - 1.2, w, 2.4, C.w2);
      box(x - 7, y + h + 4, w + 14, 4, C.w3);
    }
    function panels(top) {
      band(top, 200 - top, C.g1);
      band(top, 3, C.w3);
      band(top + 3, 1, C.ink);
      every(34, (x) => {
        r(x + 4, top + 9, 26, 1, C.g0);
        r(x + 4, top + 9, 1, 60, C.g0);
        r(x + 29, top + 9, 1, 60, C.g2);
      });
    }
    function chair(x, y, s) {
      box(x - 27 * s, y - 40 * s, 54 * s, 70 * s, C.r1);
      r(x - 25 * s, y - 38 * s, 50 * s, 3 * s, C.r2);
      for (const k of [-1, 1]) r(x + k * 19 * s - s, y - 33 * s, 2 * s, 2 * s, C.b1);
    }
    function person({ look, x, y, s, pose }) {
      const image = bust(look, s * u, pose);
      const [left, top] = [X(x + (pose.sway ?? 0) * s) - Math.round(image.width / 2), Y(y) - image.height + 1 + Math.round((0.7 - (pose.rise ?? 0)) * s * u)];
      ctx.drawImage(image, left, top);
      if (pose.hand) ctx.drawImage(arms(look, s * u, pose.hand, pose.side), left, top - Math.round((pose.lift ?? 0) * s * u));
    }
    function chart(x, y, w, h) {
      box(x - 3, y - 3, w + 6, h + 6, C.w1);
      box(x, y, w, h, C.c2);
      [9, 15, 13, 24, 32].forEach((b, i) => r(x + 9 + i * 10, y + h - 8 - b * (h / 46), 7, b * (h / 46), [C.g2, C.g2, C.r1, C.g2, C.b1][i]));
      r(x + 6, y + h - 8, 54, 1, C.ink);
    }
    function plant(x, y) {
      for (const [dx, h, c] of [[-9, 26, C.g1], [-5, 40, C.g2], [0, 48, C.g3], [5, 38, C.g1], [9, 28, C.g2]]) {
        r(x + dx - 1, y - h, 3, h, c);
        r(x + dx - 4, y - h - 3, 9, 8, c);
      }
      box(x - 10, y, 20, 18, C.r2);
      r(x - 10, y, 20, 3, C.r1);
    }
    /** Your own papers, at the bottom of what you see. */
    function pad(y, colour) {
      box(-34, y, 68, 22, C.c2);
      r(-34, y, 68, 3, colour);
      r(-28, y + 7, 40, 1, C.c0);
      r(-28, y + 11, 50, 1, C.c0);
    }

    // ---- the rooms

    /** The CEO's own office, across the desk. */
    function office(t, cast) {
      band(0, 200, C.w2);
      every(22, (x) => {
        r(x, 0, 1, 200, C.w1);
        r(x + 1, 0, 1, 200, C.w3);
      });
      band(0, 8, C.w0);
      band(8, 2, C.b0);
      window(62, 28, 62, 66);
      const spines = [C.r1, C.g1, C.b1, C.w3, "#456075", C.r2, C.g2, C.c0];
      const shelf = -Math.min(-left + 10, 150);
      box(shelf, 20, 74, 150, C.w1);
      for (let row = 0; row < 4; row++) {
        r(shelf + 4, 25 + row * 32, 66, 27, C.w0);
        let x = shelf + 6;
        for (let i = 0; x < shelf + 64; i++) {
          const [w, h] = [3 + ((i * 7 + row * 5) % 4), 17 + ((i * 5 + row * 3) % 8)];
          if ((i + row * 3) % 9 !== 7) {
            r(x, 52 + row * 32 - h, w, h, spines[(i * 3 + row * 2) % 8]);
            r(x, 52 + row * 32 - h + 4, w, 1, C.b2);
          }
          x += w + 0.8;
        }
      }
      // Firelight, from somewhere off to the left.
      ctx.globalAlpha = 0.07 + 0.025 * Math.sin(t * 3.1) + 0.015 * Math.sin(t * 7.7);
      r(left - 1, 0, (right - left) * 0.45, 200, "#f3b445");
      ctx.globalAlpha = 1;
      for (const p of cast) {
        chair(p.x, 128, 2.35);
        person(p);
      }
      const wide = Math.max(-left, right);
      slab(169.5, wide * 0.86, 171, wide * 0.86, C.ink);
      slab(171, wide * 0.86, 200, wide * 1.4, C.w3);
      slab(171, wide * 0.86, 173, wide * 0.9, C.o1);
      for (const [x, y, w] of [[-120, 180, 40], [30, 188, 60], [-40, 194, 50], [90, 178, 30]]) r(x, y, w, 1, C.w2);
      box(-84, 176, 40, 9, C.c2);
      r(-80, 178, 24, 1, C.c0);
      r(-80, 181, 30, 1, C.c0);
      box(66, 158, 12, 17, C.c2);
      box(78, 162, 5, 8, C.c1);
      r(66, 158, 12, 2.5, C.w0);
      box(106, 140, 3, 34, C.b1);
      box(94, 172, 27, 4, C.b0);
      box(90, 128, 35, 13, C.g2);
      r(90, 128, 35, 3, C.g3);
      pad(187, C.r1);
    }

    /** The small meeting room: a round table, a door, and a picture that nobody chose. */
    function small(t, cast) {
      band(0, 200, "#dcc99f");
      band(0, 8, C.w1);
      band(8, 1.5, C.c0);
      panels(104);
      box(-128, 26, 48, 180, C.w2);
      r(-124, 30, 40, 172, C.w3);
      box(-119, 38, 30, 56, C.sky);
      r(-119, 38, 30, 56, "#c8cfae");
      r(-105, 38, 2, 56, C.w2);
      box(-90, 116, 4, 5, C.b1);
      box(84, 26, 50, 36, C.b0);
      box(88, 30, 42, 28, "#456075");
      r(88, 46, 42, 12, C.g2);
      r(100, 41, 14, 6, C.c1);
      box(-14, 15, 17, 17, C.c2);
      r(-6, 18, 1.5, 7, C.ink);
      r(-6, 23.5, 5, 1.5, C.ink);
      plant(150, 150);
      for (const p of cast) {
        chair(p.x, p.y - 52 * p.s, p.s * 1.7);
        person(p);
      }
      const wide = Math.min(190, Math.max(-left, right) * 0.95);
      slab(170.5, wide * 0.8, 172, wide * 0.82, C.ink);
      slab(172, wide * 0.82, 200, wide * 1.25, C.o0);
      slab(172, wide * 0.82, 174, wide * 0.86, C.o2);
      box(50, 164, 9, 14, "#c9dcd8");
      r(50, 169, 9, 9, "#a9c3c0");
      pad(188, C.g1);
    }

    /** The conference room. Presenting, you stand; there's a lectern, and a screen on your left. */
    function conference(t, cast, standing, top) {
      band(0, 200, C.c2);
      band(0, 12, C.w1);
      band(12, 1.5, C.c0);
      panels(92);
      if (!standing) {
        every(92, (x) => {
          box(x - 5, 0, 10, 200, C.w2);
          r(x - 4, 0, 2, 200, C.w3);
        }, 46);
        chart(-34, 21, 68, 44);
        for (const x of [-216, -124, 82, 174]) window(x, 24, 42, 42);
      } else for (const x of [-20, 94, 208]) window(x, 22, 46, 44);
      for (const p of cast) chair(p.x, p.y - 52 * p.s, p.s * 1.75);
      for (const p of cast) person(p);
      const wide = Math.max(-left, right) + 10;
      slab(top - 1.5, wide * 0.97, top, wide * 0.97, C.ink);
      slab(top, wide * 0.97, 200, wide * 1.7, C.w2);
      slab(top, wide * 0.97, top + 2, wide, C.w3);
      for (const p of cast) {
        box(p.x - 8, top + 6, 16, 5, C.c2);
        r(p.x - 5, top + 8, 9, 1, C.c0);
      }
      if (!standing) pad(186, C.g1);
    }
    return { u, left, right, r, box, slab, office, small, conference };
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * Where everybody sits, for `n` people in a picture `half` wide on each side. Too many for
   * the picture, and it turns towards whoever is speaking, as your head would.
   */
  function places(kind, n, half) {
    if (kind === "office" || n === 1) return [{ x: 0, y: kind === "office" ? 186 : 187, s: Math.min(1.4, half / 46) }];
    if (n === 2) {
      const x = clamp(half * 0.42, 40, 70);
      return [-x, x].map((at) => ({ x: at, y: 186, s: clamp(x / 52, 0.85, 1.2) }));
    }
    const gap = clamp((half - 34) * 2 / (n - 1), 47, 68);
    return Array.from({ length: n }, (_, k) => {
      const off = Math.abs(k - (n - 1) / 2) / ((n - 1) / 2); // those in the middle sit further off
      return { x: (k - (n - 1) / 2) * gap, y: 164 + off * 13, s: (0.72 + off * 0.14) * clamp(gap / 56, 0.92, 1.12) };
    });
  }

  /**
   * One picture. `kind` is office, small, table or talk; `cast` is [{ id, look }] from the left;
   * `act(person, side, towards)` gives a pose; `view` is kept between pictures, for the
   * camera. `aside` moves the middle to the right, by a share of the width. While you
   * present, `slide` is drawn on the screen: a picture, or null for an empty one. Returns
   * where the screen is, in pixels of the picture.
   */
  function drawRoom(ctx, W, H, { kind, cast, speaker, t, act, view, aside = 0, slide = null }) {
    ctx.imageSmoothingEnabled = false;
    const talk = kind === "talk";
    const u = H / 200;
    const narrow = W / H < 1.35;
    // The screen has its own part of the picture, and the audience has the rest.
    const screen = talk ? (narrow ? { w: Math.min(W * 0.94, H * 0.66), top: 0.03 } : { w: Math.min(W * 0.47, H * 1.05), top: 0.07 }) : null;
    const middle = talk && !narrow ? screen.w + H * 0.05 + (W - screen.w - H * 0.05) / 2 : W / 2 + W * aside;
    const half = Math.min(middle - (talk && !narrow ? screen.w + H * 0.05 : W * aside * 2), W - middle) / u;
    let seats = places(kind, cast.length, half);
    if (talk) seats = seats.map((p) => ({ x: p.x * 0.8, y: (cast.length > 2 ? p.y - 16 : 150) + (narrow ? 20 : 0), s: (cast.length > 2 ? p.s * 0.74 : 0.75) * (narrow ? 0.9 : 1) }));
    const at = cast.findIndex((p) => p.id === speaker);
    const reach = Math.max(0, (seats.at(-1).x - seats[0].x) / 2 + 40 - half);
    const target = at < 0 ? 0 : clamp(seats[at].x, -reach, reach);
    view.cam = view.cam === undefined ? target : Math.abs(view.cam - target) < 0.6 ? target : view.cam + (target - view.cam) * 0.3;
    const p = painter(ctx, W, H, middle, view.cam);
    const widest = Math.max(1, Math.abs(seats[0].x));
    const people = cast.map((who, n) => ({ look: who.look, ...seats[n], pose: act(who, cast.length > 1 ? seats[n].x / widest : 0, at < 0 ? null : seats[at].x / widest) }));
    people.sort((a, b) => a.s - b.s);
    if (kind === "office") p.office(t, people);
    else if (kind === "small") p.small(t, people);
    else p.conference(t, people, talk, talk ? (narrow ? 162 : 142) : 160);
    if (!talk) return null;
    const h = Math.round((screen.w * 9) / 16);
    const area = { x: narrow ? Math.round((W - screen.w) / 2) : Math.round(H * 0.05), y: Math.round(H * screen.top), w: Math.round(screen.w), h };
    const fill = (x, y, w, tall, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(tall));
    };
    if (!narrow) fill(area.x + area.w / 2 - 2, area.y + h, 5, H, "#6d5d52");
    fill(area.x - 5, area.y - 5, area.w + 10, h + 10, C.ink);
    fill(area.x - 4, area.y - 4, area.w + 8, h + 8, C.w1);
    fill(area.x, area.y, area.w, h, slide ? "#ffffff" : "#cfc4a8");
    return area;
  }
  globalThis.drawRoom = drawRoom;
}

// People from the chest up, drawn from the same `look` that dresses the little walking
// figures (see lookOf() in looks.js), at any size. Everything is worked out in a 100 by 125
// space and then set pixel by pixel, with no smoothing, so it stays pixel art.
{
  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const INK = "#2e1d17";
  const HAIR = {
    grey: ["#8d8478", "#6d5d52", "#c4bdae"], brown: ["#6b4430", "#472b20", "#966343"], dark: ["#3b2620", "#241613", "#62432f"],
    blond: ["#c79a3e", "#8c6424", "#eccf7c"], red: ["#94492f", "#612c20", "#bd6c46"],
  };
  const SKIN = {
    white: ["#edbf94", "#cf9670", "#f9d9b3", "#b4714f"], brown: ["#c98d66", "#a3664a", "#dfa980", "#84492f"], black: ["#8a583d", "#65402d", "#a87150", "#4a2c20"],
  };
  const COATS = {
    mustard: ["#c79a3e", "#8c6424", "#eccf7c"], green: ["#38543c", "#26392c", "#4f7150"], navy: ["#3a5064", "#263542", "#56738a"],
    russet: ["#84412c", "#5b2b20", "#a85c3c"], brown: ["#7a4d33", "#5e3a28", "#966343"], sage: ["#74946a", "#4f7150", "#9db587"],
    stone: ["#8e7c6c", "#6d5d52", "#ab9a86"], clay: ["#b9683f", "#8f4a30", "#d58a5c"],
  };

  /** A closed curve through the points. */
  function curve(points, steps = 8) {
    const out = [];
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
      }
    }
    return out;
  }
  const mirror = (half) => [...half, ...half.slice().reverse().map(([x, y]) => [100 - x, y])];
  const oval = (cx, cy, rx, ry) => Array.from({ length: 28 }, (_, i) => [cx + rx * Math.cos((i / 14) * Math.PI), cy + ry * Math.sin((i / 14) * Math.PI)]);

  /**
   * `s`: pixels per unit. `pose`: { mouth 0-3, blink, gaze -1..1, down, turn -1..1, mood, nod }, where
   * `nod` is how far the head has dipped. With `hand`, it's only the arms, to be laid over the rest.
   */
  function drawBust(look, s, pose = {}) {
    const { mouth = 0, blink = false, gaze = 0, down = 0, turn = 0, mood = "calm", nod = 0, hand = null, side = 1 } = pose;
    const w = Math.round(100 * s), h = Math.round(125 * s);
    let lift = -nod; // the body is drawn this much higher, so that the neck isn't a giraffe's
    const grid = new Array(w * h).fill(null);
    const inside = (pts) => {
      const m = new Uint8Array(w * h);
      const p = pts.map(([x, y]) => [x * s, (y > 124 ? y : y - lift) * s]);
      for (let y = 0; y < h; y++) {
        const xs = [];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y + 0.5 !== p[j][1] > y + 0.5) xs.push(p[i][0] + ((y + 0.5 - p[i][1]) / (p[j][1] - p[i][1])) * (p[j][0] - p[i][0]));
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x < Math.min(w, Math.round(xs[i + 1])); x++) m[y * w + x] = 1;
      }
      return m;
    };
    const at = (m, x, y) => (x < 0 || x >= w || y < 0 ? 0 : y >= h ? 1 : m[y * w + x]);
    /** Fill, lit from the upper left. The edge of the shade is dithered. */
    function form(pts, [base, shade, light], { depth = 5, lit = 2.2, only = null } = {}) {
      const m = inside(pts);
      const d = Math.max(1, Math.round(depth * s)), l = Math.max(1, Math.round(lit * s));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!m[y * w + x] || (only && !only[y * w + x])) continue;
        const dark = !at(m, x + d, y + Math.round(d * 0.7));
        const half = !at(m, x + Math.round(d * 1.5), y + d) && (x + y) % 2 === 0;
        const bright = light && !at(m, x - l, y - l) && at(m, x - 1, y - 1);
        grid[y * w + x] = dark || half ? shade : bright ? light : base;
      }
      return m;
    }
    const flat = (pts, c, only) => {
      const m = inside(pts);
      for (let i = 0; i < m.length; i++) if (m[i] && (!only || only[i])) grid[i] = c;
      return m;
    };
    /** A stroke from a to b, `t` units thick and never thinner than a pixel. */
    const stroke = (a, b, t, c, only) => {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * s) + 1;
      const r = Math.max(1, Math.round(t * s));
      for (let i = 0; i <= n; i++) {
        const X = Math.round((a[0] + ((b[0] - a[0]) * i) / n) * s - r / 2), Y = Math.round((a[1] - lift + ((b[1] - a[1]) * i) / n) * s - r / 2);
        for (let y = Y; y < Y + r; y++) for (let x = X; x < X + r; x++) if (x >= 0 && y >= 0 && x < w && y < h && (!only || only[y * w + x])) grid[y * w + x] = c;
      }
    };
    const has = (f) => look.features.includes(f);
    const hair = HAIR[look.hair], skin = SKIN[look.skin], coat = COATS[look.coat];
    const wide = look.heavy ? 1.1 : 1;
    const fat = look.heavy ? 3 : 0;
    const woman = look.woman;
    const f = turn * 4; // how far the features slide when the head turns

    if (hand) {
      drawArms(hand);
      return inked();
    }

    // Behind the head.
    if (look.style === "long") form(curve([[50, 13], [72, 20], [79, 42], [80, 70], [84, 92], [70, 99], [30, 99], [16, 92], [20, 70], [21, 42], [28, 20]]), hair, { depth: 7 });
    if (look.style === "bob") form(curve([[50, 13], [73, 20], [80, 42], [79, 66], [70, 73], [30, 73], [21, 66], [20, 42], [27, 20]]), hair, { depth: 7 });
    if (look.style === "bun") form(oval(50 + f, 11, 11, 9), hair, { depth: 4 });
    if (look.style === "curly") form(curve([[50, 6], [66, 8], [79, 20], [84, 38], [80, 56], [70, 62], [30, 62], [20, 56], [16, 38], [21, 20], [34, 8]]), hair, { depth: 8 });

    lift = 8;
    // The body: neck, shirt, coat.
    const span = (x) => 50 + (x - 50) * wide;
    const shoulders = curve(mirror([[43, 84], [34, 88], [woman ? 21 : 15, 94], [woman ? 13 : 7, 104], [woman ? 10 : 3, 128]]).map(([x, y]) => [span(x), y]), 6);
    const body = form(shoulders, coat, { depth: 6 });
    form([[39 - fat, 66], [61 + fat, 66], [62 + fat, 92], [50, 100], [38 - fat, 92]], [skin[1], skin[3], null], { depth: 3 });
    if (woman) {
      flat([[36, 89], [64, 89], [57, 112], [50, 118], [43, 112]], look.shirt, body);
      flat([[40, 86], [60, 86], [54, 100], [50, 104], [46, 100]], skin[0]);
      stroke([42, 90], [50, 103], 1, skin[1]);
      stroke([58, 90], [50, 103], 1, skin[1]);
      if (has("lovely") || look.pearls) for (let i = 0; i <= 8; i++) flat(oval(41 + i * 2.25, 91 + Math.sin((i / 8) * Math.PI) * 5, 1.2, 1.2), "#f3e9cd");
    } else {
      flat([[36, 87], [64, 87], [58, 128], [42, 128]], "#f3e9cd", body);
      flat([[38, 84], [50, 97], [43, 103], [35, 90]], "#e6d6b0");
      flat([[62, 84], [50, 97], [57, 103], [65, 90]], "#e6d6b0");
      if (look.tie) {
        form([[46, 95], [54, 95], [52.5, 101], [57, 128], [43, 128], [47.5, 101]], [look.tie, INK, null], { depth: 2 });
        stroke([47, 101], [53, 101], 1, INK);
      }
    }
    // Lapels.
    const lapel = (k) => [[50 + k * 15, 86], [50 + k * 21, 95], [50 + k * 17, 101], [50 + k * 21, 104], [50 + k * (woman ? 3 : 7), 128], [50 + k * (woman ? 1 : 6), 122]];
    for (const k of [-1, 1]) {
      form(lapel(k), [coat[2], coat[0], null], { depth: 2 });
      const l = lapel(k);
      for (let i = 1; i < 4; i++) stroke(l[i], l[i + 1], 0.9, coat[1]);
    }

    lift = -nod;

    // The head.
    const jaw = woman ? 0 : 2;
    for (const k of [-1, 1]) if (!["long", "bob"].includes(look.style)) form(oval(50 + k * (21.5 + fat * 0.4) + f * 0.3, 49, 3.6, 5.6), [skin[0], skin[1], null], { depth: 2 });
    const face = curve(mirror([[50, 20], [36, 23], [28.5, 34], [28 - fat * 0.6, 50], [31 - jaw * 0.6 - fat, 61], [38 - jaw - fat, 70 + jaw * 0.4], [45, 75.5 + jaw * 0.5]]));
    const head = form(face, skin, { depth: 5.5, lit: 2.4 });
    if (fat) stroke([40, 74], [60, 74], 1, skin[1], head);

    const ex = woman ? 9 : 9.2;
    const eyes = [50 - ex + f, 50 + ex + f];
    const lid = mood === "stern" ? 1 : 0;
    // Cheeks, age and tiredness, under everything else.
    if (woman) for (const x of eyes) flat(oval(x + (x < 50 + f ? -3 : 3), 57, 3.4, 1.8), { white: "#e3a17f", brown: "#bd7a5b", black: "#93583f" }[look.skin], head);
    if (has("aged")) for (const x of eyes) {
      stroke([x - 4, 54], [x + 3, 54.8], 0.8, skin[1], head);
      const o = x < 50 + f ? -1 : 1;
      stroke([50 + f + o * 7, 58], [50 + f + o * 10.5, 65], 0.9, skin[1], head);
    }
    if (has("aged")) stroke([42 + f, 32], [58 + f, 32], 0.8, skin[1], head);

    // Eyes.
    for (const x of eyes) {
      const o = x < 50 + f ? -1 : 1;
      if (blink) stroke([x - 4.4, 49], [x + 4.4, 49], 1.3, INK, head);
      else {
        flat([[x - 4.6, 49], [x - 2.4, 45.6 + lid], [x + 2.4, 45.6 + lid], [x + 4.6, 49], [x + 2.6, 51.2], [x - 2.6, 51.2]], "#fbf4e2", head);
        const gx = x + gaze * 2, gy = 48.2 + down * 1.1;
        flat(oval(gx, gy, 2.3, 2.7), look.eye ?? "#5e3a28", head);
        flat(oval(gx, gy, 1.15, 1.5), INK, head);
        stroke([gx - 0.9, gy - 1.3], [gx - 0.9, gy - 1.3], 0.7, "#fff");
        stroke([x - 4.8, 47.6 + lid], [x - 2.2, 45.2 + lid], 1.1, INK, head);
        stroke([x - 2.2, 45.2 + lid], [x + 2.2, 45.2 + lid], 1.2, INK, head);
        stroke([x + 2.2, 45.2 + lid], [x + 4.8, 47.6 + lid], 1.1, INK, head);
        if (woman) stroke([x + o * 4.6, 47], [x + o * 6.2, 45.2], 1, INK);
        stroke([x - 2.4, 51.9], [x + 2.4, 51.9], 0.6, skin[1], head);
      }
      // Brows do most of the acting.
      const inner = { calm: 0, warm: -0.8, stern: 2, doubt: o > 0 ? -2.4 : 1, think: -1.4 }[mood] ?? 0;
      const outer = { stern: -0.6, warm: 0.2, doubt: o > 0 ? -1.4 : 0.4, think: 0.4 }[mood] ?? 0;
      const thick = woman ? 1.3 : 2.1;
      stroke([x + o * 5.6, 41.6 + outer], [x + o * 1, 40 + (inner + outer) / 2], thick, hair[1], head);
      stroke([x + o * 1, 40 + (inner + outer) / 2], [x - o * 4.2, 41 + inner], thick, hair[1], head);
    }
    // Nose.
    stroke([52 + f * 1.3, 47], [53.4 + f * 1.4, 56], 0.9, skin[1], head);
    stroke([47.4 + f * 1.4, 58.6], [53.4 + f * 1.4, 58.6], 1.1, skin[3], head);
    stroke([49 + f * 1.4, 50], [49 + f * 1.4, 56], 1, skin[2], head);

    // A beard goes under the mouth.
    if (has("beard")) {
      const m = curve(mirror([[50, 60.6], [42, 61.4], [35, 60], [28, 50], [28 - fat, 60], [34 - jaw - fat, 71], [44, 78]]).map(([x, y]) => [x + (y < 64 ? f * 0.5 : 0), y]));
      form(m, hair, { depth: 3, lit: 1.5, only: head });
    } else if (has("stubble")) {
      const m = inside(curve(mirror([[50, 61], [40, 62], [31, 58], [30, 64], [37, 73], [45, 78]])));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x] && head[y * w + x] && (x + y) % 2) grid[y * w + x] = skin[1];
    }
    // The mouth: shut, and three stages of open.
    const mx = 50 + f * 1.15, my = 66;
    const lips = woman ? "#a03a34" : skin[3];
    if (mouth === 0) {
      const up = { warm: -1.6, calm: -0.5, stern: 0.9, doubt: 0.4, think: 0.2 }[mood] ?? 0;
      stroke([mx - 6.4, my + up], [mx - 3, my], 1.1, INK, head);
      stroke([mx - 3, my], [mx + 3, my], 1.1, INK, head);
      stroke([mx + 3, my], [mx + 6.4, my + (mood === "doubt" ? -1.4 : up)], 1.1, INK, head);
      stroke([mx - 3, my + 1.8], [mx + 3, my + 1.8], woman ? 1.7 : 1, lips, head);
    } else {
      const [rx, ry] = [[5, 1.7], [5.6, 3], [4, 3.6]][mouth - 1];
      flat(oval(mx, my + 0.6, rx + 1.1, ry + 1.2), lips, head);
      const hole = flat(oval(mx, my + 0.6, rx, ry), "#4a1f1b", head);
      if (mouth < 3) flat([[mx - rx, my - ry], [mx + rx, my - ry], [mx + rx, my - ry + 2.2], [mx - rx, my - ry + 2.2]], "#fbf4e2", hole);
      if (mouth > 1) flat(oval(mx, my + ry, rx * 0.7, 1.4), "#b9584a", hole);
    }

    // Hair in front.
    const t = f * 0.6;
    const cap = { depth: 5, lit: 2.6 };
    if (look.style === "short") form(curve([[50 + t, 11], [68, 14], [75, 28], [74, 45], [71, 44], [70, 34], [63 + t, 29], [52 + t, 31], [40 + t, 25], [32 + t, 33], [29, 44], [26, 45], [25, 28], [32, 15]]), hair, cap);
    if (look.style === "cropped") form(curve([[50, 16], [65, 19], [73, 31], [73, 45], [71, 44], [69, 33], [58 + t, 28.5], [42 + t, 28.5], [31, 33], [29, 44], [27, 45], [27, 31], [35, 19]]), hair, { depth: 4, lit: 1.6 });
    if (look.style === "bald") for (const k of [-1, 1]) form(curve([[50 + k * 20, 36], [50 + k * 24, 40], [50 + k * 24.5, 50], [50 + k * 22, 55], [50 + k * 20.5, 47]]), hair, { depth: 2 });
    if (look.style === "bald") flat(oval(42 + t, 26, 5, 2), skin[2], head);
    if (look.style === "long") form(curve([[52, 11], [70, 16], [79, 34], [79, 58], [82, 82], [75, 90], [71, 74], [72, 52], [69, 38], [59 + t, 26], [44 + t, 23], [34, 36], [29, 52], [29, 74], [25, 90], [18, 82], [21, 58], [21, 34], [31, 16]]), hair, cap);
    if (look.style === "bob") form(curve([[50, 11], [69, 15], [79, 32], [79, 56], [74, 67], [70, 58], [70, 40], [62 + t, 31], [48 + t, 34], [36 + t, 30], [30, 42], [30, 58], [26, 67], [21, 56], [21, 32], [31, 15]]), hair, cap);
    if (look.style === "bun") form(curve([[50, 14], [67, 18], [74, 32], [73, 47], [70, 42], [64, 31], [50 + t, 25], [36, 31], [30, 42], [27, 47], [26, 32], [33, 18]]), hair, cap);
    if (look.style === "curly") {
      for (const [x, y, r] of [[29, 32, 8], [35, 21, 9], [47, 16, 9], [59, 17, 9], [69, 25, 9], [74, 38, 7], [25, 43, 7], [44, 24, 6], [57, 25, 6]]) form(oval(x, y, r, r * 0.9), hair, { depth: 3, lit: 1.8 });
    }
    const low = ["cropped", "bun"].includes(look.style) ? 6 : 3; // or it stands up like feathers
    if (has("messy")) for (const [x, y] of [[36, 13], [57, 10], [68, 15]]) stroke([x, y + 3 + low], [x + 4, y - 3 + low], 1.6, hair[0]);
    if (has("glasses")) for (const x of eyes) {
      const r = oval(x, 48.6, 7, 5.8);
      for (let i = 0; i < r.length; i++) stroke(r[i], r[(i + 1) % r.length], 1, "#2f2320");
      stroke([x + (x < 50 + f ? -7 : 7), 47.5], [50 + (x < 50 + f ? -22 : 22), 46], 1, "#2f2320", head);
      stroke([x - 4, 46], [x - 2, 44.6], 0.8, "#fbf4e2", head);
    }
    if (has("glasses")) stroke([eyes[0] + 7, 47.4], [eyes[1] - 7, 47.4], 1, "#2f2320", head);

    return inked();

    /** One hand or two: open, both, point, chin or clasp. */
    function drawArms(kind) {
      const flip = (points, k) => (k > 0 ? points : points.map(([x, y]) => [100 - x, y]));
      const line = (a, b, t, c, k) => stroke(...flip([a, b], k), t, c);
      const raised = (k, pointing) => {
        form(flip([[80, 126], [99, 126], [94, 101], [81, 99]], k), coat, { depth: 4 });
        flat(flip([[80.5, 101], [94, 103], [93.5, 98.5], [81.5, 96.5]], k), "#f3e9cd");
        const tips = pointing ? [[84, 75]] : [[79, 79.5], [84, 76], [89, 76.5], [94, 80]];
        for (const [n, tip] of tips.entries()) {
          const root = pointing ? [85, 89] : [83 + n * 2.7, 88];
          line(root, tip, 4.6, INK, k);
          line(root, tip, 3, skin[0], k);
        }
        line([83, 93], [77.5, 87], 4.6, INK, k);
        line([83, 93], [77.5, 87], 3, skin[0], k);
        form(flip(oval(87, 91.5, 6.6, 6.4), k), [skin[0], skin[1], skin[2]], { depth: 2.5, lit: 1 });
        if (pointing) for (const x of [87, 90]) line([x, 87], [x, 91], 0.8, skin[3], k);
      };
      if (kind === "open" || kind === "point") raised(side, kind === "point");
      else if (kind === "both") for (const k of [-1, 1]) raised(k, false);
      else if (kind === "chin") {
        form(flip([[60, 126], [82, 126], [69, 93], [58, 90]], side), coat, { depth: 4 });
        flat(flip([[57, 92], [69, 95], [67.5, 90], [58, 87.5]], side), "#f3e9cd");
        line([64, 80], [69, 66], 4.6, INK, side);
        line([64, 80], [69, 66], 3, skin[0], side);
        form(flip(oval(61, 82, 7.4, 6), side), [skin[0], skin[1], skin[2]], { depth: 2.5, lit: 1 });
        for (const x of [57, 60.5]) line([x, 79], [x + 0.6, 84], 0.8, skin[3], side);
      } else {
        for (const k of [-1, 1]) {
          form(flip([[72, 126], [92, 126], [64, 98], [57, 106]], k), coat, { depth: 4 });
          flat(flip([[64.5, 97], [57, 105.5], [54.5, 103], [61.5, 95]], k), "#f3e9cd");
        }
        form(oval(50, 97, 9.5, 6.6), [skin[0], skin[1], skin[2]], { depth: 2.5, lit: 1 });
        for (const x of [45, 48.3, 51.7, 55]) stroke([x, 92.5], [x + 0.8, 98.5], 0.9, skin[3]);
      }
    }

    /** With an ink line round the lot. */
    function inked() {
      const canvas = document.createElement("canvas");
      Object.assign(canvas, { width: w + 2, height: h });
      const ctx = canvas.getContext("2d");
      const image = ctx.createImageData(w + 2, h);
      const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && grid[y * w + x];
      for (let y = 0; y < h; y++) for (let x = -1; x <= w; x++) {
        const c = full(x, y) || (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1) ? INK : null);
        if (c) image.data.set([...hex(c), 255], (y * (w + 2) + x + 1) * 4);
      }
      ctx.putImageData(image, 0, 0);
      return canvas;
    }
  }
  globalThis.drawBust = drawBust;
}

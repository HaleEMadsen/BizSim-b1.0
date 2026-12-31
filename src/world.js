// Room geometry: what blocks walking, which doorway you are in, and how to get
// from A to B on foot. No drawing or input here, so the tests can run it without a
// browser.
{
  const STEP = 4; // pathfinding grid, in pixels
  const FOOT = { left: 5, right: 5, up: 5, down: 0 }; // a person's feet around (x, y)
  const DIAGONAL = Math.SQRT1_2; // so walking diagonally is no faster
  const DIRS = {
    up: [0, -1],
    down: [0, 1],
    left: [-1, 0],
    right: [1, 0],
    "down-left": [-DIAGONAL, DIAGONAL],
    "down-right": [DIAGONAL, DIAGONAL],
    "up-left": [-DIAGONAL, -DIAGONAL],
    "up-right": [DIAGONAL, -DIAGONAL],
  };

  const feet = (x, y) => [x - FOOT.left, y - FOOT.up, FOOT.left + FOOT.right, FOOT.up + FOOT.down];
  const overlap = (a, b) =>
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  const inside = (x, y, r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];

  /** Can someone stand with their feet at (x, y)? */
  function isFree(room, x, y) {
    const box = feet(x, y);
    if (box[0] < 0 || box[1] < 0 || box[0] + box[2] > room.w || y > room.h) return false;
    return !room.solids.some((s) => overlap(box, s));
  }

  /** The exit someone at (x, y) facing `face` is walking through, if any. */
  function exitAt(room, x, y, face) {
    return room.exits.find((e) => face.split("-").includes(e.face) && inside(x, y, e.zone));
  }

  /** The rooms to walk through from one to another, ending with `to`. */
  function roomsBetween(rooms, from, to) {
    const came = new Map([[from, null]]);
    for (const id of came.keys())
      for (const exit of rooms[id].exits) if (!came.has(exit.to)) came.set(exit.to, id);
    const list = [];
    for (let id = to; id !== from; id = came.get(id)) list.unshift(id);
    return list;
  }

  /** Where you appear after walking from room `from` into `room`. */
  function arrival(room, from) {
    const exit = room.exits.find((e) => e.to === from);
    const opposite = { up: "down", down: "up", left: "right", right: "left" };
    return { x: exit.arrive[0], y: exit.arrive[1], face: opposite[exit.face] };
  }

  // Which grid points are walkable never changes, so work it out once per room.
  const grids = new WeakMap();
  function gridOf(room) {
    if (!grids.has(room)) {
      const cols = Math.floor(room.w / STEP) + 1;
      const rows = Math.floor(room.h / STEP) + 1;
      const free = new Uint8Array(cols * rows);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) free[j * cols + i] = isFree(room, i * STEP, j * STEP) ? 1 : 0;
      // Cells with something solid within about 16px: allowed, but routes avoid them.
      const tight = new Uint8Array(cols * rows);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
          for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]])
            if (!free[(j + dy) * cols + i + dx]) tight[j * cols + i] = 1;
      grids.set(room, { cols, rows, free, tight });
    }
    return grids.get(room);
  }

  function nearestCell({ cols, rows, free }, x, y, maxDistance) {
    let best = -1;
    let bestD = maxDistance * maxDistance;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const d = (i * STEP - x) ** 2 + (j * STEP - y) ** 2;
        if (free[j * cols + i] && d < bestD) [best, bestD] = [j * cols + i, d];
      }
    return best;
  }

  /**
   * Walkable route as a list of corner points, or null when there is none.
   * It prefers few turns and open floor, so people neither zigzag nor brush past desks.
   * `avoid` lists the feet of people to go round.
   */
  function findPath(room, from, to, maxDistance = 48, avoid = []) {
    const grid = gridOf(room);
    const { cols, rows, free, tight } = grid;
    const start = nearestCell(grid, from.x, from.y, 16);
    const goal = nearestCell(grid, to.x, to.y, maxDistance);
    if (start < 0 || goal < 0) return null;
    const moves = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, 1], [1, 1], [-1, -1], [1, -1]];
    const STRAIGHT = 5;
    const SLANTED = 7; // about 5 times the square root of 2
    const TURN = 12;
    const TIGHT = 8;
    const cost = new Float64Array(cols * rows * 8).fill(Infinity);
    const came = new Int32Array(cols * rows * 8).fill(-1);
    const clear = (i, j) => !avoid.some((box) => overlap(feet(i * STEP, j * STEP), box));
    const open = (i, j) =>
      i >= 0 && j >= 0 && i < cols && j < rows && free[j * cols + i] && (!avoid.length || clear(i, j));
    // Costs are small whole numbers, so a list of buckets works as the queue.
    const queue = [[]];
    for (let d = 0; d < 8; d++) {
      cost[start * 8 + d] = 0;
      queue[0].push(start * 8 + d);
    }
    for (let c = 0; c < queue.length; c++) {
      for (const state of queue[c] || []) {
        if (cost[state] !== c) continue;
        const cell = state >> 3;
        if (cell === goal) return corners(state);
        const i = cell % cols;
        const j = (cell - i) / cols;
        moves.forEach(([dx, dy], d) => {
          const ni = i + dx;
          const nj = j + dy;
          // A diagonal step also needs both cells beside it, so nobody clips a corner.
          if (!open(ni, nj) || !open(ni, j) || !open(i, nj)) return;
          const next = (nj * cols + ni) * 8 + d;
          const total =
            c +
            (dx && dy ? SLANTED : STRAIGHT) +
            (d === (state & 7) ? 0 : TURN) +
            (tight[nj * cols + ni] ? TIGHT : 0);
          if (total >= cost[next]) return;
          cost[next] = total;
          came[next] = state;
          (queue[total] ||= []).push(next);
        });
      }
    }
    return null;

    function corners(state) {
      const cells = [];
      for (let s = state; s >= 0; s = came[s]) cells.unshift(s >> 3);
      const points = cells.map((c) => ({ x: (c % cols) * STEP, y: Math.floor(c / cols) * STEP }));
      return points.filter((p, n) => {
        const a = points[n - 1];
        const b = points[n + 1];
        return !a || !b || b.x - p.x !== p.x - a.x || b.y - p.y !== p.y - a.y; // keep turns only
      });
    }
  }

  /** Move in one direction by up to `distance`, sliding along anything met at an angle. */
  function walk(who, face, distance, blocked) {
    if (who.face !== face) {
      // Start each new direction on a whole pixel, so diagonals don't jitter.
      const x = Math.round(who.x);
      const y = Math.round(who.y);
      if (!blocked(x, y)) Object.assign(who, { x, y });
      who.face = face;
    }
    const [dx, dy] = DIRS[face];
    let moved = 0;
    for (let left = distance; left > 0; left -= 1) {
      const step = Math.min(1, left);
      const x = who.x + dx * step;
      const y = who.y + dy * step;
      if (!blocked(x, y)) Object.assign(who, { x, y });
      else if (dx && dy && !blocked(x, who.y)) who.x = x;
      else if (dx && dy && !blocked(who.x, y)) who.y = y;
      else break;
      moved += step;
    }
    who.moving = moved > 0;
    who.walked += moved;
  }

  const COMPASS = [
    "right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right",
  ];
  /** The direction from one spot to another. */
  const facingOf = (from, to) =>
    COMPASS[(Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) + 8) % 8];

  /** Which way a head turns to look from `a` to `b`: null for straight ahead, and never
   *  further round than a neck allows. */
  function headTurn(body, a, b) {
    const from = COMPASS.indexOf(body);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const turn = ((Math.round(angle / (Math.PI / 4)) - from + 12) % 8) - 4;
    return turn ? COMPASS[(from + Math.max(-2, Math.min(2, turn)) + 8) % 8] : null;
  }

  /** Walk along `points`, returning true on arrival. */
  function follow(who, points, distance, blocked) {
    while (points.length && distance > 0) {
      const p = points[0];
      const dx = p.x - who.x;
      const dy = p.y - who.y;
      const gap = Math.hypot(dx, dy);
      if (gap < 0.01) {
        points.shift();
        continue;
      }
      // Ignore tiny corrections, which would make people twitch.
      if (gap > 3) who.face = COMPASS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
      const step = Math.min(1, gap, distance);
      const x = who.x + (dx / gap) * step;
      const y = who.y + (dy / gap) * step;
      if (blocked(x, y)) return false;
      Object.assign(who, { x, y, moving: true });
      who.walked += step;
      distance -= step;
    }
    return !points.length;
  }

  const REACH = 14;

  /** Distance from a point to a rectangle, 0 inside it. */
  const gapTo = (x, y, [ax, ay, w, h]) =>
    Math.hypot(Math.max(ax - x, 0, x - ax - w), Math.max(ay - y, 0, y - ay - h));

  /** Is (x, y) at the back of this seat? Nobody gets into a chair that way. */
  function behind({ kind, area: [ax, ay, w, h], sit }, x, y) {
    if (!sit || kind === "stool") return false; // a stool has no back
    const [dx, dy] = DIRS[sit[0]];
    const past = (x - ax - w / 2) * dx + (y - 2 - ay - h / 2) * dy;
    return -past > (dx ? w : h) / 2;
  }

  /**
   * What someone at (x, y) facing `face` would use: anything within reach on any
   * side, preferring what they look at and, between two seats, the closer cushion.
   */
  function reach(room, x, y, face, usable) {
    const [dx, dy] = DIRS[face];
    let best = null;
    let bestScore = Infinity;
    for (const use of room.uses) {
      const gap = gapTo(x, y - 2, use.area);
      if (gap > REACH || !usable(use)) continue;
      const [ax, ay, w, h] = use.area;
      const [fx, fy] = use.focus || [ax + w / 2, ay + h / 2];
      const away = Math.hypot(fx - x, fy - y + 2) || 1;
      const facing = ((fx - x) * dx + (fy - y + 2) * dy) / away; // 1 ahead, -1 behind
      const score = gap + (1 - facing) * 4 + away * 0.05;
      if (score < bestScore) [best, bestScore] = [use, score];
    }
    return best;
  }

  globalThis.World = {
    DIRS, COMPASS, facingOf, feet, overlap, inside, isFree, exitAt, roomsBetween, arrival, findPath, walk, headTurn, follow, gapTo, behind, reach,
  };
}

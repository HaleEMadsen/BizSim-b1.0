// The walkable office: draws the current room, moves the player, and keeps
// colleagues coming and going. Room art and data come from assets/data.js.
{
  const { DIRS, feet, overlap, inside, isFree, exitAt, arrival, findPath } = World;
  const { rooms, cell: CELL, people: PEOPLE } = BIZSIM;
  const VIEW = { w: 400, h: 352 }; // the lobby, the biggest room, fills the view
  const WALK = 74; // pixels per second
  const RUN = 130;
  const STAFF_WALK = 42;
  const FADE = 0.16; // seconds

  // Visitors per room. A visitor comes in, goes to a spot, waits, then leaves.
  // Rooms with several exits and no spots just get people passing through.
  const TRAFFIC = {
    lobby: { count: 4, spots: [] },
    break: { count: 2, spots: [[76, 90, "up"], [125, 90, "up"], [122, 122, "down"]] },
    cfo: { count: 1, spots: [[164, 212, "up"], [88, 172, "up"], [180, 118, "right"]] },
    coo: { count: 1, spots: [[88, 172, "up"], [176, 72, "up"], [180, 118, "right"]] },
    cao: { count: 1, spots: [[280, 172, "up"], [197, 72, "up"], [190, 118, "left"]] },
  };

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const title = document.getElementById("room");
  const start = document.getElementById("start");
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const images = {};
  function load(name) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve((images[name] = img));
      img.onerror = () => reject(new Error(`Could not load assets/${name}.png`));
      img.src = `assets/${name}.png`;
    });
  }

  // ---- people

  const player = { look: 0, x: 268, y: 160, face: "down", walked: 0, moving: false };
  let roomId = "executive";
  let staff = [];
  let route = null; // where a click or tap is taking the player
  let change = null; // the fade between two rooms
  const room = () => rooms[roomId];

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

  function playerBlocked(x, y) {
    if (!isFree(room(), x, y)) return true;
    const now = feet(player.x, player.y);
    const next = feet(x, y);
    // Someone already standing on you never traps you: only new contact blocks.
    return staff.some((s) => {
      const them = feet(s.x, s.y);
      return overlap(next, them) && !overlap(now, them);
    });
  }

  // ---- colleagues

  function newVisitor(underway) {
    const looks = [];
    for (let i = 1; i < PEOPLE; i++) if (!staff.some((s) => s.look === i)) looks.push(i);
    const from = pick(room().exits);
    const at = arrival(room(), from.to);
    const who = { look: pick(looks), ...at, walked: 0, moving: false, stuck: 0, wait: 0 };
    sendOnTrip(who, from);
    if (underway && who.path) {
      // Already part-way there when the player walks in.
      follow(who, who.path, 30 + Math.random() * 160, () => false);
    }
    return who;
  }

  function sendOnTrip(who, from) {
    const { spots } = TRAFFIC[roomId];
    if (spots.length) {
      const taken = staff.map((s) => s.spot);
      who.spot = pick(spots.filter((s) => !taken.includes(s)));
      who.path = findPath(room(), who, { x: who.spot[0], y: who.spot[1] });
    } else {
      leaveBy(who, pick(room().exits.filter((e) => e !== from)));
    }
  }

  function leaveBy(who, exit) {
    who.spot = null;
    who.exit = exit;
    who.path = findPath(room(), who, { x: exit.arrive[0], y: exit.arrive[1] });
  }

  function updateVisitor(who, dt) {
    who.moving = false;
    if (who.wait > 0) {
      who.wait -= dt;
      if (who.wait <= 0) leaveBy(who, pick(room().exits));
      return;
    }
    const inTheWay = (x, y) => {
      const me = feet(player.x, player.y);
      return overlap(feet(x, y), me) && !overlap(feet(who.x, who.y), me);
    };
    const arrived = follow(who, who.path || [], STAFF_WALK * dt, inTheWay);
    who.stuck = who.moving || arrived ? 0 : who.stuck + dt;
    if (who.stuck > 1.5) {
      // The player is standing in the way: give up politely and go elsewhere.
      who.stuck = 0;
      leaveBy(who, pick(room().exits.filter((e) => e !== who.exit).concat(room().exits)));
    } else if (arrived && who.spot) {
      who.face = who.spot[2];
      who.wait = 4 + Math.random() * 8;
    } else if (arrived) {
      walk(who, who.exit.face, STAFF_WALK * dt, inTheWay);
      if (exitAt(room(), who.x, who.y, who.face)) who.gone = true;
    }
  }

  let nextVisitor = 0;
  function updateStaff(dt) {
    staff.forEach((who) => updateVisitor(who, dt));
    staff = staff.filter((who) => !who.gone);
    nextVisitor -= dt;
    if (staff.length < (TRAFFIC[roomId]?.count ?? 0) && nextVisitor <= 0) {
      staff.push(newVisitor(false));
      nextVisitor = 1.5 + Math.random() * 3;
    }
  }

  // ---- rooms

  function enter(id, from) {
    roomId = id;
    route = null;
    staff = [];
    if (from) Object.assign(player, arrival(room(), from));
    for (let n = 0; n < (TRAFFIC[id]?.count ?? 0); n++) {
      const who = newVisitor(true);
      if (!overlap(feet(who.x, who.y), feet(player.x, player.y))) staff.push(who);
    }
    nextVisitor = 2;
    title.textContent = room().title;
  }

  // ---- input

  const KEYS = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right",
  };
  let held = []; // directions being pressed, latest last
  let running = false;

  /** One of eight directions; of two opposite keys, the latest wins. */
  function heldDirection() {
    const latest = (a, b) => held.findLast((face) => face === a || face === b);
    return [latest("up", "down"), latest("left", "right")].filter(Boolean).join("-");
  }

  addEventListener("keydown", (e) => {
    running = e.shiftKey;
    const face = KEYS[e.code];
    if (!face || !start.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    route = null;
    if (!held.includes(face)) held.push(face);
  });
  addEventListener("keyup", (e) => {
    running = e.shiftKey;
    held = held.filter((face) => face !== KEYS[e.code]);
  });
  addEventListener("blur", () => {
    held = [];
    running = false;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (change) return;
    const box = canvas.getBoundingClientRect();
    const [ox, oy] = roomOffset();
    const x = ((e.clientX - box.left) / box.width) * VIEW.w - ox;
    const y = ((e.clientY - box.top) / box.height) * VIEW.h - oy;
    const exit = room().exits.find((r) => inside(x, y, r.hit));
    const to = exit ? { x: exit.arrive[0], y: exit.arrive[1] } : { x, y };
    const path = findPath(room(), player, to);
    route = path && { path, exit, waited: 0 };
  });

  // ---- each frame

  function update(dt) {
    if (change) {
      change.t += dt;
      if (change.t >= FADE && !change.done) {
        change.done = true;
        enter(change.to, roomId);
      }
      if (change.t >= FADE * 2) change = null;
      return;
    }
    player.moving = false;
    const face = heldDirection();
    const distance = (running ? RUN : WALK) * dt;
    if (face) {
      walk(player, face, distance, playerBlocked);
    } else if (route) {
      // A colleague in the way is given a moment to move on, then squeezed past.
      const patient = route.waited < 0.5;
      const blocked = patient ? playerBlocked : (x, y) => !isFree(room(), x, y);
      const arrived = follow(player, route.path, distance, blocked);
      if (arrived && route.exit) walk(player, route.exit.face, distance, blocked);
      if (!player.moving) route.waited += dt;
      if ((arrived && !route.exit) || route.waited > 1.5) route = null;
    }
    const exit = player.moving && exitAt(room(), player.x, player.y, player.face);
    if (exit) change = { to: exit.to, t: 0, done: false };
    updateStaff(dt);
  }

  const roomOffset = () => [
    Math.floor((VIEW.w - room().w) / 2),
    Math.floor((VIEW.h - room().h) / 2),
  ];

  // Column order of assets/people.png, as listed in tools/art/kit.py.
  const POSES = [
    "down", "up", "left", "right", "down-left", "down-right", "up-left", "up-right",
  ];
  function drawPerson(who) {
    const [w, h] = CELL;
    const phase = who.moving ? [1, 0, 2, 0][Math.floor(who.walked / 7) % 4] : 0;
    const x = Math.round(who.x) - 8;
    const y = Math.round(who.y) - 23;
    ctx.fillStyle = "rgba(46, 29, 23, 0.28)";
    ctx.fillRect(x + 3, y + 22, 12, 3);
    const col = POSES.indexOf(who.face) * 3 + phase;
    ctx.drawImage(images.people, col * w, who.look * h, w, h, x, y - (phase ? 1 : 0), w, h);
  }

  function draw() {
    ctx.fillStyle = "#2e1d17";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const [ox, oy] = roomOffset();
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.rect(0, 0, room().w, room().h);
    ctx.clip();
    ctx.drawImage(images[roomId], 0, 0);
    // Back to front: people, then any furniture standing in front of them.
    const front = images[`${roomId}-front`];
    const things = [
      ...[player, ...staff].map((who) => ({ y: who.y, draw: () => drawPerson(who) })),
      ...room().fronts.map((f) => ({
        y: f.base,
        draw: () => ctx.drawImage(front, 0, f.sy, f.w, f.h, f.x, f.y, f.w, f.h),
      })),
    ];
    things.sort((a, b) => a.y - b.y).forEach((t) => t.draw());
    ctx.restore();
    if (change) {
      // Fade in four flat steps, to keep the 16-bit look.
      const dark = 1 - Math.abs(change.t - FADE) / FADE;
      ctx.fillStyle = `rgba(46, 29, 23, ${Math.ceil(dark * 4) / 4})`;
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    }
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (start.hidden) update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  /** Biggest whole-number zoom, so every pixel stays square, unless that wastes the screen. */
  function resize() {
    const stage = canvas.parentElement;
    const dpr = devicePixelRatio || 1;
    const fit = Math.min(stage.clientWidth / VIEW.w, stage.clientHeight / VIEW.h);
    const whole = Math.floor(fit * dpr) / dpr;
    const zoom = whole > fit * 0.85 ? whole : fit;
    canvas.style.width = `${VIEW.w * zoom}px`;
    canvas.style.height = `${VIEW.h * zoom}px`;
  }

  start.querySelector("button").addEventListener("click", () => {
    start.hidden = true;
    canvas.focus();
  });

  const names = ["people", ...Object.keys(rooms).flatMap((id) => [id, `${id}-front`])];
  Promise.all(names.map(load)).then(
    () => {
      canvas.width = VIEW.w;
      canvas.height = VIEW.h;
      addEventListener("resize", resize);
      resize();
      enter(roomId);
      requestAnimationFrame(frame);
    },
    (error) => {
      title.textContent = error.message;
    },
  );
}

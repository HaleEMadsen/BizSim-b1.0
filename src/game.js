// The walkable office: draws the current room, moves the player and lets them use
// the furniture. Room art and data come from assets/data.js; the staff look after
// themselves in staff.js.
{
  const { feet, overlap, inside, isFree, exitAt, arrival, findPath, walk, follow, gapTo, behind } = World;
  const body = createBody();
  const tells = createTells({ body });
  const { rooms, cell: CELL, headCell: HEAD_CELL, seatCell: SEAT_CELL, carryCell: CARRY_CELL } = BIZSIM;
  // The camera holds still with the whole room in view. Only in a window too small
  // for that (below this many screen pixels per art pixel) does it follow you.
  const SMALLEST = 1.4;
  const LARGEST = 4.6; // so the closet still feels like a closet
  const WALK = 55; // pixels per second
  const RUN = 98;
  const FADE = 0.16; // seconds

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const title = document.getElementById("room");
  const soundButton = document.getElementById("sound");
  const start = document.getElementById("start");
  const fired = document.getElementById("fired");
  const message = document.getElementById("message");

  const images = {};
  const sheets = {}; // the art for people, in stand-in colours
  function load(name, src = `assets/${name}.png`) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve((images[name] = img));
      img.onerror = () => reject(new Error(`Could not load assets/${name}.png`));
      img.src = src;
    });
  }

  // ---- the player

  rooms.executive.uses.push(FIRST_FRAME);
  rooms.lobby.uses.push(NOTICE_BOARD);

  const player = { look: 0, x: 276, y: 146, face: "down", walked: 0, moving: false };
  let roomId = "executive";
  let bumped = null; // who the player has just walked into
  let route = null; // where a click or tap is taking the player
  let change = null; // the fade between two rooms
  let clock = 0;
  let lastStep = 0;
  const room = () => rooms[roomId];

  const sound = createSound({ taste: (room) => run?.offices.at(room)?.music });
  const speech = createSpeech({ muted: sound.isMuted, hush: sound.hush });
  const earshot = createEarshot({ rooms, effect: sound.effect, chatter: sound.chatter, settle: sound.settle });
  let curios = null; // what the odder things in the office have to say: see curios.js
  let lastMail = 0; // the newest letter that has been announced
  // The player as colleagues see them: the same object throughout, so they can watch it.
  const you = { room: roomId, x: player.x, y: player.y, face: player.face, moving: false };
  // The company, its people and the career in progress. New ones for each game: see begin().
  let [company, crew, staff, run] = [null, null, null, null];
  let choices = null; // from the title screen
  const ONWARD = "bizsim-onward";
  let onward = false; // whether this page was loaded to go straight into a save
  try {
    onward = Boolean(sessionStorage.getItem(ONWARD));
    sessionStorage.removeItem(ONWARD);
  } catch {
    // Private browsing: they start from the title screen.
  }
  const store = createStore({ describe: aboutGame, onChange: () => offer() });
  let career = { seen: [], runs: [] }; // what earlier games used up, and how they ended

  const look = (p) => lookOf(p, createRandom(seedFrom(run.seed, `look-${p.name}`)));
  const closeUps = new Map(); // the same looks, for when you're face to face
  function closeUp(p) {
    const key = `${p.id}/${p.name}`;
    if (!closeUps.has(key)) closeUps.set(key, look(p));
    return closeUps.get(key);
  }
  /** Dress everybody afresh: at the start, and when somebody new takes a desk. */
  function dress() {
    closeUps.clear();
    Object.assign(images, dressEveryone(sheets, [PLAYER_LOOK, ...[...crew.people, ...run.directors, ...run.outsiders()].map(look)]));
  }

  const ORDINARY = ["executive", "lobby", "conference", "break", "cfo", "coo", "sales", "hr"];
  /** The player has been here, and could find the way again. */
  function noted(id) {
    const seen = run?.state.visited;
    if (seen && !seen.includes(id)) seen.push(id);
  }

  /** Start a career, or go on with a saved one. */
  function begin({ seed: drawn, ...asked }, saved = null) {
    choices = asked;
    company = createCompany();
    company.open(choices);
    const seed = saved?.run.seed ?? drawn ?? Math.floor(Math.random() * 2 ** 31);
    crew = createPeople(createRandom(seedFrom(seed, "crew")));
    run = createRun({ seed, crew, company, ask: () => chat.claude(), seen: career.seen, saved: saved?.run ?? null, track: choices.role === "cfo" ? "cfo" : null, pace: choices.pace });
    openOffice(saved?.warnings);
    showing = run.pace.yearly ? null : createCues({ state: (run.state.cues ??= {}), say, at: moment });
    if (run.finance) {
      const { at } = rooms.cfo.uses.find(mine);
      Object.assign(player, { x: at[0], y: at[1], face: "up" });
      enter("cfo");
    }
    // A game from before anybody kept count: they've been round the ordinary rooms by now.
    run.state.visited ??= run.state.month > 1 ? ORDINARY.slice() : [];
    noted(roomId);
    lastMail = run.state.mail.at(-1)?.id ?? 0;
    dress();
  }

  let showing = null; // in a quick game, who tells them about what they haven't found: see cues.js
  /** What cues.js goes by. */
  const moment = () => {
    const { visited, month, talks = [], helped = [] } = run.state;
    return {
      month, rooms: visited.length, talks: talks.length, open: run.open().length > 0,
      free: message.hidden && !you.using && !staff.drill() && !(run.state.surprise && !run.state.surprise.over) && !run.crises.view(),
      known: [talks.length && "talk", run.state.cues.debriefed && "oracle", helped.length && "quill"].filter(Boolean),
    };
  };
  /** The first talk with something in it is gone over whether they ask or not, or they might never learn that it can be. */
  function debrief() {
    if (!showing || run.state.cues.debriefed || !shrine.fresh() || !moment().free) return;
    run.state.cues.debriefed = true;
    keep(true);
    shrine.open();
    say("That was a real conversation. The Oracle will go over it with you, if you like: what worked, and what you might have said. It's there after every one.");
  }

  let desksTaken = ""; // who had none to sit at when the office was last filled
  const without = () => crew.people.filter((p) => p.vacant).map((p) => p.id).join();
  /** Fill the office: at the start, and again when a desk has become vacant or is taken after all. */
  function openOffice(warnings) {
    staff = createStaff(rooms, Math.random, (thing) => company.moveCard(thing.info), crew);
    staff.embody(body, tells.leanings);
    // Where the player is, and who could see or hear them, nearest first: for the Oracle.
    run.journal.around(() => ({
      room: talkParts.PLACES[roomId], desk: desk.isOpen(),
      near: staff.inRoom(roomId).map((p) => ({ name: p.who.name, title: p.who.job.title, doing: sceneOf(staff, p, staff.now()).doing.replace(/\byour\b/g, "their"), far: Math.hypot(p.x - player.x, p.y - player.y) })).sort((a, b) => a.far - b.far),
    }));
    if (warnings) staff.warnings(warnings);
    curios = createCurios({ run, crew, staff, company });
    staff.follow({ facts: (who) => run.lore.known(who, 12), routine: (who) => run.routines.now(who), birthday: () => run.almanac.birthday(), holiday: () => run.almanac.holiday() });
    desksTaken = without();
    boxes = null;
    for (let t = 0; t < 120; t += 0.1) staff.update(0.1, null); // the day is already underway
  }

  function playerBlocked(x, y) {
    if (!isFree(room(), x, y)) return true;
    if (staff.drill()) return false; // everybody squeezes past everybody
    const now = feet(player.x, player.y);
    const next = feet(x, y);
    // Someone already standing on you never traps you: only new contact blocks.
    const hit = staff.inRoom(roomId).find((s) => {
      if (s.seated) return false; // the chair is in the way already
      const them = feet(s.x, s.y);
      return overlap(next, them) && !overlap(now, them);
    });
    if (hit) bumped = hit;
    return Boolean(hit);
  }

  // ---- using furniture

  let target = null; // what Enter would work on now
  let task = null; // an appliance at work

  const isTaken = (use) => staff.people.some((p) => p.seated?.sofa === use);
  const usable = (use) => (use === NOTICE_BOARD ? Boolean(run.occasions.now()) : use.info || FURNITURE[use.kind] || isCurio(use)) && (use !== FIRST_FRAME || Boolean(!run.finance && run.almanac.desk().first)) && !(use.sit && isTaken(use));

  function say(text) {
    message.textContent = text;
    message.hidden = false;
    message.whispered = false;
    message.until = clock + 4 + text.length / 25;
  }

  function finish(use) {
    if (use === NOTICE_BOARD) return say(run.occasions.now().note);
    if (isCurio(use)) {
      const found = curios.look(use, you, clock);
      if (typeof found === "string") say(found);
      else showPage(found, use);
      keep(true);
      return;
    }
    const { say: words, mug } = FURNITURE[use.kind];
    say(words(use === FIRST_FRAME ? run.almanac.desk().first : use.kind === "printer" && staff.printer(roomId)));
    if (mug) player.mugUntil = clock + 60;
  }

  /** The desk that's the player's own: outside the CEO's door, or the spare one in Finance. */
  const myRoom = () => (run?.finance ? "cfo" : "executive");
  const mine = (use) => use.kind === (run?.finance ? "spare-desk" : "my-desk") && rooms[myRoom()].uses.includes(use);

  function interact(use) {
    const [ax, ay, w, h] = use.area;
    player.face = facing(ax + w / 2 - player.x, ay + h / 2 - player.y, h);
    if (use.info) openPage(use);
    else if (mine(use)) sitDown();
    else if (use.kind === "my-desk") say("A desk for the CEO's apprentice, with nobody at it. Yours is in Finance, by the printer.");
    else if (use.sit) {
      player.sitting = use;
      use.taken = true; // so no colleague heads for the same seat
      sound.effect(use.kind === "stool" ? "stool" : "seat");
      finish(use);
    } else if (CURIO_SECONDS[use.kind] || FURNITURE[use.kind]?.seconds) {
      if (use.kind === "safe" && !curios.wants()) return finish(use);
      task = { use, done: 0, seconds: CURIO_SECONDS[use.kind] ?? FURNITURE[use.kind].seconds };
      sound.effect(use.kind, {});
      message.hidden = true;
    } else finish(use);
  }

  // ---- reading

  const NAMES = {
    executive: "Executive", lobby: "Reception", cfo: "Finance", coo: "Operations",
    sales: "Sales & Marketing", hr: "People & Legal",
  };
  // Counted when a page is opened, so it is always the company as it stands.
  const staffing = () => ({
    // One more where the player sits.
    departments: Object.entries(NAMES).map(([id, name]) => [
      name, crew.people.filter((p) => p.job.dept === id).length + (id === myRoom() ? 1 : 0),
    ]),
    total: Math.max(company.state.headcount, crew.people.length + 1),
    upstairs: Math.max(0, company.state.headcount - crew.people.length - 1),
    remote: crew.people.filter((p) => p.remote && !p.vacant).length,
  });
  const page = document.getElementById("page");
  const opened = new Map(); // how often each thing has been read, so shelves have more to say
  let reading = null;

  /** A small picture of someone's face, or of the player's without one. */
  function portrait(who) {
    const look = who ? who.id + 1 : 0;
    const [w, h] = HEAD_CELL;
    const face = document.createElement("canvas");
    const [wide, high] = [w, h + 3];
    Object.assign(face, { width: wide, height: high, className: "face" });
    const pen = face.getContext("2d");
    const front = POSES.indexOf("down") * 3;
    pen.drawImage(images.people, front * CELL[0], look * CELL[1], w, high - BIZSIM.headroom, 0, BIZSIM.headroom, w, high - BIZSIM.headroom);
    pen.drawImage(images.heads, HEADS.indexOf("down") * w, look * h, w, h, 0, 0, w, h);
    return face;
  }

  /** Show what a board, cabinet or shelf says, as things stand now. */
  function openPage(use) {
    const turn = opened.get(use) ?? Math.floor(use.area[0] / 28);
    opened.set(use, turn + 1);
    const found = PAGES[use.info](company, turn, staffing());
    showPage({ ...found, note: [found.note, curios.margin(use.info, turn)].filter(Boolean).join("\n\n") }, use);
  }

  function showPage({ title: heading, rows, chart, note, term }, use) {
    const add = (parent, tag, text = "") => {
      const node = parent.appendChild(document.createElement(tag));
      node.textContent = text;
      return node;
    };
    page.replaceChildren();
    add(page, "h2", heading);
    page.classList.toggle("wide", Boolean(chart));
    if (chart) drawOrgChart(page, crew.people, portrait, run.career.title(), run.boss, { interim: run.turnover.interim(), lately: run.turnover.lately().slice(0, 6).map(({ m, text }) => ({ text, when: run.ledger.nameOf(m) })) });
    if (rows) {
      const list = add(page, "dl");
      for (const [label, value] of rows) {
        add(list, "dt", label);
        add(list, "dd", value);
      }
    }
    for (const line of note ? note.split("\n\n") : []) add(page, "p", line);
    if (term) {
      const box = add(page, "p");
      box.className = "term";
      add(box, "strong", `${term[0]}. `);
      box.append(term[1]);
    }
    run.journal.looked(`page/${heading}`);
    page.hidden = false;
    page.scrollTop = 0;
    message.hidden = true;
    reading = use;
    sound.effect("paper");
  }

  /** The end. A letter, and the offer of another company to disappoint. */
  function dismissal({ text, by, reason }) {
    closePage();
    message.hidden = true;
    held = [];
    route = null;
    fired.querySelector(".quote").textContent = text;
    fired.querySelector(".reason").textContent = `Reason given: ${reason}.`;
    fired.querySelector(".service").textContent = `Length of service: ${run.state.month} ${run.state.month === 1 ? "month" : "months"}.`;
    fired.querySelector(".signed").textContent = `${by}, ${run.boss.job.title}`;
    desk.close(true);
    notebook.close();
    warroom.close();
    saves.close();
    places.close();
    shrine.close();
    fired.hidden = false;
    run.dismissed = true;
    run.state.phase = "fired";
    run.career.moment(run.quarter(), "bad", `Dismissed: ${reason.replace(/\.$/, "")}.`);
    keep();
    fired.querySelector("button").focus();
    sound.effect("door");
    sound.effect("dread");
  }
  fired.querySelector("button").addEventListener("click", () => {
    fired.hidden = true;
    theEnd();
  });

  /** Ask the nearest person for a word. See chat.js for the bubble, talk.js for the talking. */
  wordsBox.mic = (box, options) => micFor(box, { speech, ...options });
  const chat = createChat({
    speech,
    tells,
    onOver: (who, log) => run.wrote(who, log),
    staff: () => staff,
    player: () => you,
    launch: ({ person, ...rest }) =>
      createTalk({ who: person.who, scene: () => sceneOf(staff, person, staff.now()), crew, company, office: officeOf(person.who), ...rest }),
    topics: (who) => run.topics(who),
    onSaid: (who, text) => run.trail.heard(who, text),
    onTold(who, { told, tip, figure, line }) {
      const topic = told && run.topics(who).find(({ key }) => key === told);
      if (topic) {
        run.hear(who, topic, line);
        sound.effect("paper");
      }
      if (tip) run.tipped(who, line);
      if (figure && run.numbers.caught(who)) sound.effect("paper");
      keep();
    },
    onEnd: () => {
      canvas.focus();
      keep();
    },
    journal: () => run?.journal ?? null,
    setting(p) {
      const { room, doing } = sceneOf(staff, p, staff.now());
      return { room: talkParts.PLACES[room], doing: doing.replace(/\byour\b/g, "their") };
    },
  });
  /** What the round system adds to somebody's side of a conversation: see talk.js. */
  function officeOf(who) {
    const tip = Math.random() < 0.4 ? run.tipFrom(who) : null;
    const months = run.state.month;
    const voice = who === run.boss ? run.blindspot.voice() : "";
    run.buzz.follow(crew.cases);
    const burning = run.buzz.burning(who);
    return () => ({
      talk: run.buzz.heardBy(who), burning, raised: (topic) => run.buzz.raised(who, topic),
      memories: run.smalltalk.memories(who), life: [...run.smalltalk.lines(who), ...run.routines.lines(who)],
      remember: (text) => run.smalltalk.remember(who, text), raise: () => run.smalltalk.raise(who),
      voice, tip: run.state.tips[`${who.id}-${run.quarter()}`] ? null : tip, known: run.lore.known(who, 7), job: run.knowhow.brief(who), answer: (text, n) => run.knowhow.answer(who, text, n), works: knowhowParts.aboutWork, asks: run.topics(who), figure: run.numbers.heldBy(who),
      standing: run.career.state.level ? `The ${run.ceo.job}'s former apprentice, now ${run.career.title()}, ${months} months in. People take them more seriously than they used to` : months < 3 ? `The ${run.ceo.job}'s new apprentice, who has just started` : `The ${run.ceo.job}'s apprentice, ${months} months into the job`,
    });
  }

  function startChat() {
    if (change || reading || task) return;
    if (staff.drill()) return say(LINES.alarmed(staff.drill()));
    const start = staff.startChat(you, (who) => run.topics(who).reduce((most, topic) => Math.max(most, topic.text && !topic.key.startsWith("odd:") ? (topic.key === "surprise" || topic.key.startsWith("crisis:") ? 2 : 1) : 0), 0));
    if (!start) {
      say("Nobody is close enough to talk to.");
      return;
    }
    sound.effect("hello");
    talkTo(start);
  }
  function talkTo(start) {
    desk.close(true);
    shrine.close();
    notebook.close();
    warroom.close();
    saves.close();
    places.close();
    held = [];
    route = null;
    message.hidden = true;
    chat.open(start);
    player.head = null;
    if (!player.sitting) player.face = World.facingOf(you, start.who);
  }

  function closePage() {
    page.hidden = true;
    reading = null;
  }

  // ---- the career: the computer, the notebook, the months and the meetings

  let lastKept = 0;
  let lastSent = 0; // to claude.ai, and not only to the browser
  let toKeep = 0;
  let toKeepNear = 0;
  let warned = false; // that saving isn't working
  let leaving = false; // for another save: this one has been put away, and mustn't be written over it
  /** Save. Typing asks for it `soon`; everything else happens at once. */
  function keep(soon = false, quiet = false, near = false) {
    clearTimeout(toKeepNear);
    if (!near) clearTimeout(toKeep);
    if (!run?.state.month || leaving) return null;
    if (soon) {
      // In this browser almost at once: a page that's closed or reloaded doesn't always get to say goodbye.
      toKeepNear = setTimeout(() => keep(false, true, true), 300);
      toKeep = setTimeout(() => keep(false, true), 2500);
      return null;
    }
    lastKept = clock;
    if (!near) lastSent = clock;
    const written = store.keep("game", snapshot(), { near });
    written.then((ok) => {
      if (!ok && !warned) say("This game can't be saved in this browser just now. Press K to download a backup.");
      warned = !ok;
      if (ok && !quiet) saves.blink();
    });
    return written;
  }
  const snapshot = () => ({ about: { boss: run.boss.name }, choices, run: run.save(), warnings: staff.warnings() });
  addEventListener("pagehide", () => { desk.settle(); keep(); });

  const google = createGoogle();
  const desk = createDesk({
    root: document.getElementById("desk"), run: () => run, portrait, helper: createHelper({ ask: () => chat.claude(), people: () => crew.people, firm: () => run?.state.firm }),
    onCrisis: () => warroom.open(), onTalks: (key, practice) => intoTalks(key, practice), onOracle: (about) => { desk.close(); shrine.open(about); },
    google, keep, onHard: (item) => sitIn(item), onChair: (item) => runMeeting(item), onPodium: (item, how) => present(item, how), onOne: (item) => sitWithBoss(item), onCounsel: (item) => seeCounsel(item), onMonth: () => endMonth(), onClose: getUp, effect: (kind) => sound.effect(kind),
  });
  // Getting into the chair and out of it again: { way, use, t, from, chair, then }. While they sit
  // there the camera leans in, by `lean` from 0 to 1.
  let seating = null;
  let lean = 0;
  const STEP = 0.34; // seconds from beside the desk to the chair
  const LEAN = 0.38;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  /** Where they stand just before they sit: in front of the chair, behind the desk. */
  const chairOf = ({ sit: [pose, x, y] }) => [x + (pose === "down" ? 8 : 10), y + 23];
  function takeSeat(use) {
    player.sitting = use;
    use.taken = true;
    [player.x, player.y] = use.at;
  }
  function sitDown(app, item) {
    held = [];
    route = null;
    message.hidden = true;
    chat.end();
    const use = rooms[myRoom()].uses.find(mine);
    const begin = () => {
      chat.end();
      sound.effect("paper");
      desk.open(app, item);
    };
    if (roomId !== myRoom()) return begin();
    if (still.matches) {
      takeSeat(use);
      return begin();
    }
    target = null;
    seating = { way: "down", use, t: 0, from: [player.x, player.y], chair: chairOf(use), then: begin };
  }
  /** Push the chair back. Whoever presses a key to walk is on their feet at once. */
  function getUp() {
    canvas.focus();
    if (!player.sitting || !mine(player.sitting)) return;
    const use = player.sitting;
    if (still.matches) return leaveSeat();
    target = null;
    seating = { way: "up", use, t: 0, from: chairOf(use), chair: use.at };
  }
  function leaveSeat() {
    if (player.sitting) player.sitting.taken = false;
    player.sitting = null;
    seating = null;
  }
  /** One frame of either. */
  function moveSeat(dt) {
    const { way, use, from, chair, then } = seating;
    seating.t += dt;
    player.moving = false;
    if (way === "up" && heldDirection()) {
      [player.x, player.y] = use.at;
      return leaveSeat();
    }
    const walked = way === "down" ? seating.t / STEP : (seating.t - LEAN) / STEP;
    if (walked > 0 && walked < 1) {
      if (player.sitting) {
        player.sitting.taken = false;
        player.sitting = null;
        sound.effect("seat");
      }
      const [dx, dy] = [chair[0] - from[0], chair[1] - from[1]];
      Object.assign(player, { x: from[0] + dx * walked, y: from[1] + dy * walked, moving: true, face: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down" });
      player.walked += WALK * dt;
    } else if (walked >= 1 && way === "up") {
      [player.x, player.y] = use.at;
      leaveSeat();
    } else if (walked >= 1 && !player.sitting) {
      takeSeat(use);
      sound.effect("seat");
    }
    if (way === "down" && seating.t > STEP + LEAN) {
      seating = null;
      then();
    }
  }

  /** Straight back to your own desk, from wherever you are. */
  function toDesk(then = null) {
    const use = rooms[myRoom()].uses.find(mine);
    if (player.sitting) standUp();
    chat.end();
    change = { to: myRoom(), t: 0, done: false, at: use.at, then };
  }

  const notebook = createNotebook({
    strip: document.getElementById("strip"), book: document.getElementById("notebook"), run: () => run, portrait, toDesk,
    whereIs: (who) => staff.people.find((p) => p.who === who)?.room ?? null,
    openWork: (key) => toDesk(() => sitDown("work", key)),
    onCrisis: () => warroom.open(), onHard: (item) => sitIn(item), onChair: (item) => runMeeting(item), onPodium: (item) => toDesk(() => sitDown("work", `podium:${item.id}`)), onOne: (item) => sitWithBoss(item), onWord: () => privateWord(), onCounsel: (item) => seeCounsel(item), onReport: () => keep(), onClose: () => canvas.focus(),
  });
  const warroom = createWarroom({
    panel: document.getElementById("warroom"), run: () => run, portrait, places: PLACES_HERE, whereIs: (who) => staff.people.find((p) => p.who === who)?.room ?? null,
    keep, effect: (kind) => sound.effect(kind), onOpen: () => { clearAway(); shrine.close(); }, onClose: () => canvas.focus(),
  });
  const shrine = createShrine({
    button: document.getElementById("ask-oracle"), panel: document.getElementById("oracle"), run: () => run, oracle: createOracle({ ask: () => chat.claude() }),
    keep, onOpen: clearAway, onClose: () => canvas.focus(),
  });
  const saves = createSaves({
    panel: document.getElementById("saves"), button: document.getElementById("open-saves"), store,
    playing: () => Boolean(start.hidden && run?.state.month), game: snapshot, onAsk: () => openSaves(), flush: () => keep(),
    record: (extra) => {
      if (extra) store.keep("career", (career = { ...career, seen: [...new Set([...career.seen, ...extra.seen])], runs: career.runs.length ? career.runs : extra.runs }));
      return career;
    },
    onOpen: () => { if (start.hidden) { clearAway(); shrine.close(); } },
    onClose: () => (start.hidden ? canvas.focus() : offer()),
    onResign: resign, onPlay: (id) => (start.hidden ? away(true) : titleScreen.play(id)), onLeave: () => away(), onChange: () => offer(),
  });
  const places = createPlaces({
    panel: document.getElementById("places"), rooms, visited: () => run.state.visited, here: () => roomId, go: goTo,
    onOpen: () => { clearAway(); shrine.close(); }, onClose: () => canvas.focus(),
  });
  const LEG = 7; // seconds to walk through a room, for a clock that's running
  let owing = 0; // time spent on the way, to be taken off that clock
  /** Straight to a room they've been in. It takes as long as it would have, if anybody's counting. */
  function goTo(id) {
    if (change || id === roomId || !run.state.visited.includes(id)) return;
    if (player.sitting) standUp();
    task = null;
    const legs = World.roomsBetween(rooms, roomId, id)?.length ?? 2;
    const hurried = run.state.surprise && !run.state.surprise.over || run.crises.view();
    const at = arrival(rooms[id], rooms[id].exits[0].to);
    change = { to: id, t: 0, done: false, at: [at.x, at.y], face: at.face, then: () => {
      if (!hurried) return;
      owing += legs * LEG;
      say(`The walk took ${legs * LEG} seconds. The clock didn't wait.`);
    } };
  }

  let paused = false;
  const pauseSign = document.getElementById("paused");
  /** Everything stops: the office, the music's company, and any clock. */
  function pause(on = !paused) {
    if (paused === on || (on && (!start.hidden || !fired.hidden || !run?.state.month))) return;
    paused = on;
    held = [];
    pauseSign.hidden = !on;
    if (on) keep();
  }

  /** Whether the keys are for writing with just now. */
  const typing = () => {
    const at = document.activeElement;
    return Boolean(at && (at.closest(".sheet") || at.isContentEditable || at.tagName === "TEXTAREA" || at.tagName === "SELECT" || (at.tagName === "INPUT" && !["checkbox", "radio", "button", "file"].includes(at.type))));
  };
  /** Whatever's open that can simply be shut, the latest first. */
  const shuts = () => [places, saves, warroom, desk, notebook, shrine].find((panel) => panel.isOpen());
  // Heard before anything else has a say, so that these work wherever the player is, unless they're writing.
  addEventListener("keydown", (e) => {
    const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    const stop = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    if (paused) {
      if (!plain) return;
      stop();
      if (!e.repeat && ["KeyP", "Escape", "Enter", "NumpadEnter", "Space"].includes(e.code)) pause(false);
      return;
    }
    if (!plain || e.repeat || typing()) return;
    if (e.code === "KeyP" && start.hidden && fired.hidden && !scenes.isOpen()) {
      stop();
      pause(true);
    } else if (e.code === "KeyX") {
      const open = shuts();
      if (open === desk) desk.step();
      else if (open) open.close();
      else if (reading) closePage();
      else if (!scenes.isOpen()) message.hidden = true;
      if (open || reading) stop();
    }
  }, true);
  pauseSign.addEventListener("click", () => pause(false));

  /** Back to the title screen, with everything kept, or straight on into the save that was just opened. */
  function away(onward = false) {
    leaving = true;
    try {
      if (onward) sessionStorage.setItem(ONWARD, "1");
    } catch {
      // Then they'll find it first on the title screen.
    }
    location.reload();
  }
  function openSaves() {
    if (change || !fired.hidden || scenes.isOpen() || desk.isOpen()) return;
    saves.open();
  }

  /** Put down whatever is in hand, to look at something else. */
  function clearAway() {
    held = [];
    route = null;
    closePage();
    chat.end();
    notebook.close();
    warroom.close();
    saves.close();
    places.close();
    message.hidden = true;
  }
  function openNotebook() {
    if (change || scenes.isOpen() || desk.isOpen()) return;
    shrine.close();
    warroom.close();
    saves.close();
    held = [];
    route = null;
    closePage();
    chat.end();
    message.hidden = true;
    notebook.open();
  }

  const scenes = createScenes({ root: document.getElementById("scene"), portrait, look: closeUp, speech, effect: (kind) => sound.effect(kind), strain: sound.strain });

  /** Into the room for a negotiation, and back to its page on the computer. */
  async function intoTalks(key, practice) {
    desk.close();
    const mine = run;
    const table = practice ? run.parley.practise(key) : run.parley.sit(key);
    await scenes.haggle(run, table, { keep, practice });
    if (mine !== run) return;
    keep();
    sitDown("work", key);
  }

  /** Into the small meeting room, for something that nobody looks forward to. */
  async function sitIn(item) {
    clearAway();
    if (player.sitting) standUp();
    await scenes.hard(run, item, keep);
    canvas.focus();
  }

  /** The conference room, with the player at the head of the table. */
  async function runMeeting(item) {
    clearAway();
    if (player.sitting) standUp();
    await scenes.chair(run, item, keep);
    canvas.focus();
  }
  /** In front of the heads of department, or of an empty room, and back to the page about it. */
  async function present(item, how) {
    const mine = run;
    desk.close();
    clearAway();
    await scenes.present(run, item, { ...how, keep });
    if (mine !== run) return;
    sitDown("work", `podium:${item.id}`);
  }
  /** Something for the CEO's ears only. */
  async function privateWord() {
    clearAway();
    if (player.sitting) standUp();
    await scenes.word(run, keep);
    canvas.focus();
  }
  /** Half an hour with the CFO. */
  async function sitWithBoss(item) {
    clearAway();
    if (player.sitting) standUp();
    await scenes.oneOnOne(run, item, keep);
    canvas.focus();
  }
  async function seeCounsel(item) {
    clearAway();
    if (player.sitting) standUp();
    await scenes.counsel(run, item, keep, google);
    canvas.focus();
  }

  /** Somebody stops you before you've sat down. */
  async function stopped() {
    if (run.disaster.pending()) await scenes.calamity(run, keep);
    const item = run.trouble.pending();
    if (item) await scenes.moment(run, item, keep, google);
    const outsider = run.outside.pending();
    if (outsider) await scenes.visit(run, outsider, keep);
    const odd = run.finance?.pending();
    if (odd) await scenes.incident(run, odd, keep);
    const silly = run.happenings.pending();
    if (silly) await scenes.happening(run, silly, keep);
    const both = run.clashes.pending();
    if (both) await scenes.clash(run, both, keep);
    const lapse = run.lapses.pending();
    if (lapse) await scenes.lapse(run, lapse, keep);
    const row = run.tokens.pending();
    if (row) await scenes.lapse(run, row, keep, run.tokens);
    canvas.focus();
  }

  /** Somebody forgets how to behave, out on the floor, and the player's there to see it. */
  async function witness(item) {
    clearAway();
    if (player.sitting) standUp();
    await scenes.lapse(run, item, keep);
    canvas.focus();
  }

  async function endMonth() {
    chat.end();
    const { meeting, crisis } = run.endMonth();
    keep();
    if (crisis) {
      desk.close(true);
      desk.refresh();
      warroom.open();
      sound.effect("dread");
      return say("You've got your coat on when the shouting starts. Nobody's going home yet.");
    }
    if (meeting) await closeQuarter();
    else await nextMonth();
  }

  /** The meeting, unless it has been held, and then the CEO's note. */
  async function closeQuarter() {
    if (!run.state.meetings.some(({ n }) => n === run.quarter())) await scenes.meeting(run, keep);
    if (run.reading.pending()?.n === run.quarter()) await scenes.reading(run, keep);
    scenes.writing(run, `${run.boss.first} is ${run.quarter() % 4 ? "writing you a note" : "reading through your year"}`);
    const words = await run.closeQuarter();
    if (!words.review) run.post({ from: run.boss.id, subject: "The quarter", text: words.note });
    keep();
    if (words.review) await scenes.review(run, keep);
    await scenes.quarter(run, words);
    if (words.fired) await theEnd();
    else await nextMonth();
  }

  async function nextMonth() {
    const now = run.goOn();
    if (!now) return theEnd();
    if (without() === desksTaken) staff.newRound();
    else openOffice(staff.warnings());
    boxes = null;
    if (now.departures.length || now.joined || now.started.length) dress();
    await openMonth(now);
  }

  async function openMonth(now) {
    // Kept as it goes, so that a game begun after this one was given up doesn't set the same work.
    store.keep("career", (career = { ...career, read: Skim.save(), seen: remembered(career.seen, usedBy(run)) }));
    keep();
    await scenes.month(run, now);
    if (!(await shownTheDoor())) return;
    await stopped();
    if (now.month === 1) say("Your computer is on your desk. Press Enter beside it. J is your notebook.");
  }

  /** If it has been decided that the player should go, now's when they hear it. False if they're gone. */
  async function shownTheDoor() {
    if (!run.sidelined.due()) return true;
    const staying = await scenes.parting(run, keep);
    keep();
    if (!staying) await theEnd();
    return staying;
  }

  /** The player has asked to go, and has been asked if they're sure. Straight to the last page. */
  async function resign() {
    if (!run.resign()) return;
    clearAway();
    shrine.close();
    keep();
    sound.effect("door");
    await theEnd();
  }

  /** The verdict, and then another go. */
  async function theEnd() {
    if (!run.state.verdict && run.exit.due()) await scenes.leaving(run, keep);
    if (!run.state.verdict) {
      scenes.writing(run, `${run.boss.first} is going through your file`);
      const { data, words } = await finalVerdict(run);
      run.state.verdict = { data, words };
      career = { ...career, read: Skim.save(), seen: remembered(career.seen, usedBy(run)), runs: [...career.runs, { ...(run.finance ? { track: "cfo" } : {}), history: run.ledger.history, rank: data.rank, months: data.months, average: data.average }].slice(-20) };
      store.keep("career", career);
      keep();
    }
    const oracle = createOracle({ ask: () => chat.claude() });
    // This page may be opened again after other careers have ended, so this one isn't always the last.
    const { rank, months, average } = run.state.verdict.data;
    const own = career.runs.findLastIndex((r) => r.history === run.ledger.history && r.rank === rank && r.months === months && r.average === average);
    const earlier = career.runs.filter((_, n) => n !== own);
    const kept = await scenes.verdict(run, { ...run.state.verdict, epilogue: EPILOGUE[run.ledger.history] }, earlier, createReplay({ oracle }), createDebriefPage({ oracle, keep: () => keep() }));
    if (kept) {
      await keep();
      return away();
    }
    clearTimeout(toKeep);
    clearTimeout(toKeepNear);
    run.state.month = 0; // nothing more to save
    await Promise.race([store.keep("game", null), new Promise((done) => setTimeout(done, 4000))]);
    location.reload();
  }

  /** From the title screen, into the office. */
  async function arrive(asked) {
    await loaded;
    const cases = ["bear", "base", "bull"];
    // `resume` is the id of a save, or true for the career played last.
    let from = null;
    let saved = null;
    if (asked.resume) try {
      from = asked.resume === true ? store.latest() : store.all().find(({ id }) => id === asked.resume);
      saved = await store.read(from.id);
    } catch {
      sound.overture(true);
      offer();
      return titleScreen.trouble("That game can’t be reached just now. Try again in a moment.");
    }
    if (saved) {
      store.resume(from.id);
      begin(saved.choices, saved);
    } else {
      store.start();
      // A surprise is seldom the same company as last time.
      const last = career.runs.at(-1)?.history;
      const open = cases.filter((id) => HISTORIES[id] !== last || Math.random() < 0.2);
      begin(asked.outlook === "surprise" ? { ...asked, outlook: open[Math.floor(Math.random() * open.length)] } : asked);
    }
    start.hidden = true;
    sound.overture(false);
    canvas.focus();
    const { phase } = run.state;
    if (!saved) await openMonth(run.begin());
    else if (phase === "meeting") await closeQuarter();
    else if (phase === "closing") {
      // Called away in the middle of the yearly review? The chair's still warm.
      const left = run.sitdown.pending();
      if (left) {
        await scenes.review(run, keep);
        await scenes.quarter(run, left.words);
      }
      await nextMonth();
    }
    else if (phase === "paused") await nextMonth(); // the finance career used to stop after its first year
    else if (phase !== "work") await theEnd();
    else if (await shownTheDoor()) {
      await stopped();
      say(`${run.ledger.nameOf(run.state.month)}. Where were we?`);
    }
  }

  /** Chairs are entered from the side, so from the back it takes a few steps. */
  function walkRound(use) {
    const [x, y] = use.at;
    const path = findPath(room(), player, { x, y }, 12);
    if (path) route = { path, use, waited: 0 };
  }

  function standUp() {
    player.sitting.taken = false;
    player.sitting = null;
    message.hidden = true;
  }

  function pressEnter() {
    if (reading) {
      closePage();
      return;
    }
    if (change || task || seating) return;
    const colleague = staff.hoverer({ room: roomId, x: player.x, y: player.y });
    if (colleague) {
      say(LINES.hovering());
      staff.brushOff(colleague);
      return;
    }
    if (player.sitting) standUp();
    else if (target && behind(target, player.x, player.y)) walkRound(target);
    else if (target) interact(target);
  }

  /** "Pardon me": an apology, a plea, or a polite way to break in. See manners.js. */
  function excuseMe() {
    const to = staff.excuseMe(you);
    if (!to) say("Nobody is near enough to beg pardon of.");
    return to;
  }

  /** Say something to whoever is nearest, with a nod in their direction. */
  function speak(words) {
    if (change || reading || you.greeting) return;
    if (staff.drill()) return say(LINES.alarmed(staff.drill()));
    const to = words(you);
    you.greeting = 1.1;
    sound.effect("hello");
    if (to) player.head = World.headTurn(player.sitting ? player.sitting.sit[0] : player.face, you, to);
  }

  // ---- rooms

  function enter(id, from) {
    roomId = id;
    route = null;
    if (seating || (player.sitting && run && mine(player.sitting))) leaveSeat();
    task = null;
    chat.end();
    message.hidden = true;
    if (from) Object.assign(player, arrival(room(), from));
    noted(id);
    run?.journal.looked(`room/${room().title}`);
    title.textContent = room().title;
    sound.enter(id);
    if (from) sound.effect("shut");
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

  function showSound() {
    const muted = sound.isMuted();
    soundButton.classList.toggle("off", muted);
    soundButton.setAttribute("aria-pressed", String(!muted));
  }
  function switchSound() {
    if (sound.toggle()) speech.quiet();
    showSound();
  }
  soundButton.addEventListener("click", () => {
    switchSound();
    if (start.hidden) canvas.focus();
  });
  showSound();

  addEventListener("keydown", (e) => {
    if (!fired.hidden) return;
    if (scenes.isOpen()) return scenes.key(e);
    if (saves.isOpen()) {
      if (e.code === "Escape") saves.close();
      return;
    }
    if (places.isOpen()) {
      if (e.code === "Escape") places.close();
      return;
    }
    if (desk.isOpen() || notebook.isOpen() || shrine.isOpen() || warroom.isOpen()) {
      if (e.code === "Escape") { if (desk.isOpen() && !warroom.isOpen()) desk.step(); else (warroom.isOpen() ? warroom : notebook.isOpen() ? notebook : shrine).close(); }
      return;
    }
    running = e.shiftKey;
    if (e.code === "KeyM" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) switchSound();
    if (start.hidden && ["Enter", "NumpadEnter", "Space"].includes(e.code)) {
      e.preventDefault();
      if (!e.repeat) pressEnter();
      return;
    }
    if (e.code === "Escape" && reading) closePage();
    if (e.code === "KeyC" && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault(); // or the C ends up in the box
      startChat();
      return;
    }
    if (e.code === "KeyJ" && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openNotebook();
      return;
    }
    if (e.code === "KeyO" && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !change) {
      e.preventDefault();
      shrine.open();
      return;
    }
    if (e.code === "KeyK" && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openSaves();
      return;
    }
    const panel = { KeyH: "keys", KeyF: "places" }[e.code];
    if (panel && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !change) {
      e.preventDefault();
      places.open(panel);
      return;
    }
    const words = { KeyG: (you) => staff.greet(you), KeyE: excuseMe }[e.code];
    if (words && start.hidden && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) speak(words);
    const face = KEYS[e.code];
    if (face && chat.person() && !chat.active()) chat.end();
    if (!face || !start.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    route = null;
    task = null;
    closePage();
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
    if (change || !fired.hidden || !run) return;
    if (reading) {
      closePage();
      return;
    }
    const box = canvas.getBoundingClientRect();
    const x = (e.clientX - box.left) / view.zoom + view.x;
    const y = (e.clientY - box.top) / view.zoom + view.y;
    task = null;
    chat.end();
    const exit = room().exits.find((r) => inside(x, y, r.hit));
    if (player.sitting) standUp();
    const use = !exit && useAt(x, y);
    const [tx, ty] = exit ? exit.arrive : use ? use.at : [x, y];
    const path = findPath(room(), player, { x: tx, y: ty });
    route = path && { path, exit, use, waited: 0 };
  });

  /** The furniture drawn at a clicked point, frontmost first. */
  function useAt(x, y) {
    const hits = room().uses.filter(usable).filter((use) => {
      const front = room().fronts[use.front];
      if (inside(x, y, use.area)) return true;
      if (use.sit) return false;
      if (front) return inside(x, y, [front.x, front.y, front.w, front.h]);
      return inside(x, y, [use.area[0], use.area[1] - 24, use.area[2], use.area[3] + 24]);
    });
    return hits.sort((a, b) => b.area[1] - a.area[1])[0];
  }

  /** Close enough to their own desk to be working at it, or at the computer on it. */
  const atMyDesk = () => desk.isOpen() || (!player.moving && roomId === myRoom() && World.gapTo(player.x, player.y, room().uses.find(mine).area) < 14);

  /** Something on the player's list that this person knows about and hasn't been asked. */
  const workWith = (who) => run.topics(who).find((topic) => topic.text && !topic.heard && !topic.key.startsWith("odd:")) ?? null;

  /** Something the whole office is talking about, about the player, which this person hasn't mentioned. */
  const talkOf = (who) => run.buzz.heardBy(who).find((topic) => topic.you && !topic.raised.includes(who.id)) ?? null;

  // ---- each frame

  function update(dt) {
    clock += dt;
    // Called away from the computer: they're on their feet by the time anybody looks.
    if (player.sitting && !seating && !desk.isOpen() && mine(player.sitting)) leaveSeat();
    if (!message.hidden && clock > message.until && (!player.sitting || desk.isOpen() || message.whispered)) message.hidden = true;
    const { sitting } = player;
    Object.assign(you, { room: roomId, moving: player.moving, sitting: Boolean(sitting), using: Boolean(task || reading || chat.active() || desk.isOpen() || notebook.isOpen() || shrine.isOpen() || warroom.isOpen() || saves.isOpen() || places.isOpen()), running, atDesk: atMyDesk(), level: run.career.state.level, work: workWith, talk: talkOf });
    if (sitting) {
      const [pose, x, y] = sitting.sit;
      Object.assign(you, { x: x + 11, y: y + 23, face: pose, pose });
    } else Object.assign(you, { x: player.x, y: player.y, face: player.face, pose: null });
    staff.update(dt, you);
    earshot.update(dt, { ...you, partner: chat.person() }, staff);
    unplanned(dt);
    showing?.update(dt);
    debrief();
    const newest = run.state.mail.at(-1)?.id ?? 0;
    if (newest !== lastMail) sound.effect("mail");
    lastMail = newest;
    for (const puff of staff.puffs)
      if (puff.age <= dt && puff.room === roomId) sound.effect(puff.kind);
    const heard = staff.printer(roomId)?.takeSound();
    if (heard) sound.effect(heard);
    const disturbed = staff.takeInterruption();
    const urgent = run.tick(dt + owing);
    owing = 0;
    if (urgent === "starts") {
      sound.effect("hurry");
      say(`${run.boss.first} needs something, quickly: ${run.surprise().title}. Press J.`);
      desk.refresh();
    } else if (urgent === "breaks") {
      sound.effect("dread");
      say(`${run.boss.first} is standing in the doorway: "${run.crises.view().title}." Press J.`);
      desk.refresh();
      keep();
    } else if (urgent === "missed") {
      sound.effect("gone");
      warroom.missed();
    }
    else if (urgent === "minute") {
      sound.effect("clock");
      say("One minute left to report back.");
    } else if (urgent === "over") {
      sound.effect("gone");
      say(`Time's up. ${run.boss.first} had to decide without you. You can still report.`);
    }
    const arrived = run.arrivals();
    if (arrived.length) {
      say(arrived.at(-1));
      if (!desk.typing()) desk.refresh();
      keep();
    }
    if (run.occasions.tick(dt) === "late") say("It's dark outside, and hardly anybody has gone home. Somebody has ordered pizza.");
    if (desk.isOpen()) desk.tick(dt);
    run.analyst.tick(dt)?.then((job) => {
      if (!job) return;
      say(`${run.analyst.me().first} has sent you a draft.`);
      if (!desk.typing()) desk.refresh();
      keep();
    });
    if (clock - lastKept > 15) keep(false, true, clock - lastSent < 60);
    if (disturbed) say(LINES.interrupting(disturbed));
    run.buzz.follow(crew.cases);
    for (const incident of staff.takeIncidents()) run.journal.incident({ ...incident, room: talkParts.PLACES[roomId] });
    const notice = staff.takeNotice();
    if (notice?.kind === "cut-in") {
      if (chat.person()?.who === notice.friend) chat.cutOff(LINES.cutIn(notice), `${notice.who.name} cut in, and they had to go.`);
    } else if (notice?.kind === "drill") say(LINES.counted(run.happenings.counted(notice), notice));
    else if (notice && notice.who) say(LINES[notice.kind](notice));
    let remark = staff.takeRemark();
    // Somebody has cut in, or they have walked off without a word.
    if (remark?.kind === "too-close" && chat.active() && chat.person().who.name === remark.from) {
      chat.cutOff(remark.text.slice(1, -1));
      return;
    }
    if (remark?.kind === "fussing") {
      if (!chat.active() || chat.person().who.name === remark.from) say(remark.text);
      remark = null; // and that is all: nobody breaks off over it
    }
    if (chat.active() && (remark || chat.person().moving)) chat.end();
    if (remark?.kind === "fired") dismissal(remark);
    else if (remark?.kind === "hearing") {
      sound.effect("dread");
      talkTo(remark);
    }
    else if (remark) {
      const text = remark.text || LINES[remark.kind](remark);
      say(text);
      if (["apology", "appeased", "unmoved"].includes(remark.kind)) run.journal.replied(remark.name, text);
    }
    const words = staff.whispers.takeWords();
    if (words && !chat.active() && !desk.isOpen() && (message.hidden || message.whispered || clock > message.until)) {
      say(words.text);
      message.whispered = true;
      message.until = clock + words.seconds;
    }
    for (const { key, ...story } of staff.whispers.takeOverheard()) {
      run.state.overheard = [...(run.state.overheard ?? []).filter((x) => x.text !== story.text), { m: run.state.month, ...story }].slice(-12);
      keep(true);
    }
    you.greeting = Math.max(0, (you.greeting || 0) - dt);
    player.nod = you.greeting ? you.greeting / 1.5 : 0;
    if (!you.greeting) player.head = null;
    if (change) {
      change.t += dt;
      if (change.t >= FADE && !change.done) {
        change.done = true;
        enter(change.to, change.at ? undefined : roomId);
        if (change.at) Object.assign(player, { x: change.at[0], y: change.at[1], face: change.face ?? "up" });
      }
      if (change.t >= FADE * 2) {
        const { then } = change;
        change = null;
        then?.();
      }
      return;
    }
    moveCover(dt);
    if (seating) return moveSeat(dt);
    player.moving = false;
    const face = heldDirection();
    const distance = (running ? RUN : WALK) * dt;
    if (face && player.sitting) standUp();
    bumped = null;
    if (face) {
      walk(player, face, distance, playerBlocked);
    } else if (route) {
      // With a colleague in the way, give them a moment to move, then go round.
      const arrived = follow(player, route.path, distance, playerBlocked);
      if (arrived && route.exit) walk(player, route.exit.face, distance, playerBlocked);
      if (bumped && route.waited > 0.4 && !route.around && !arrived) {
        const others = staff.inRoom(roomId).filter((s) => !s.seated).map((s) => feet(s.x, s.y));
        const path = findPath(room(), player, route.path.at(-1), 12, others);
        if (path) Object.assign(route, { path, around: true, waited: 0 });
      }
      if (!player.moving) route.waited += dt;
      if (arrived && route.use) {
        if (isTaken(route.use)) say("Someone got there first.");
        else interact(route.use);
        route = null;
      } else if ((arrived && !route.exit) || route.waited > 1.5) route = null;
    }
    if (bumped && !player.moving && staff.bump(bumped, you)) sound.effect("bump");
    if (player.moving && Math.floor(player.walked / 15) !== lastStep) {
      lastStep = Math.floor(player.walked / 15);
      sound.effect("step");
    }
    const exit = player.moving && exitAt(room(), player.x, player.y, player.face);
    if (exit) {
      change = { to: exit.to, t: 0, done: false };
      sound.effect("open");
    }
    if (task && (task.done += dt) >= task.seconds) {
      finish(task.use);
      task = null;
    }
    const idle = !player.sitting && !change && !task && !reading;
    target = idle ? World.reach(room(), player.x, player.y, player.face, usable) : null;
  }

  // ---- what nobody planned: see happenings.js

  let ringing = 0; // until the bell goes again
  let sighted = ""; // what was last pointed out to the player
  function unplanned(dt) {
    if (run.happenings.alarm() && !change && !chat.active()) {
      // It goes for whoever is at a computer as well, though not in the middle of a sentence.
      if (desk.isOpen() && !desk.typing()) desk.close();
      if (!you.using && staff.evacuate()) {
        run.happenings.sound();
        [route, ringing] = [null, 0];
        say(LINES.alarm(roomId === "yard"));
      }
    }
    if (staff.drill() === "out" && (ringing -= dt) <= 0) {
      ringing = 1.7;
      sound.effect("alarm");
    }
    lapses(dt);
    peer(dt);
    const sight = run.happenings.sight();
    const mark = sight ? `${run.state.month}/${sight.what}` : "";
    if (sight && mark !== sighted && (sight.room ?? roomId) === roomId && !change && !desk.isOpen()) {
      sighted = mark;
      sound.effect({ pigeon: "wings", dog: "bark", dark: "dark" }[sight.what] ?? "bump");
      say(LINES.sight[sight.what]);
    }
  }

  let acting = 0; // seconds until the people in it are given their places again
  let watched = 0; // and how long the player has had them in view
  function lapses(dt) {
    const on = run.lapses.now();
    if (!on || staff.drill() || change || scenes.isOpen()) return void (watched = 0);
    if ((acting -= dt) <= 0) {
      acting = 4;
      if (on.kind === "temper") staff.fume(on.a);
      else if (on.where) staff.withdraw(on.a, on.b, on.where);
      else staff.approach(on.a, on.b);
    }
    if (you.using || staff.meeting()) return void (watched = 0);
    const seen = on.kind === "temper" ? staff.whereIs(on.a) === roomId : staff.together(on.a, on.b) === roomId && (!on.where || (roomId === on.where && staff.whereIs(on.b) === roomId));
    watched = seen ? watched + dt : 0;
    if (watched > 1.6 || on.sure) {
      watched = 0;
      witness(on.item);
    }
  }

  // The furniture hiding a way out, if this room has any: how far it has slid open, 0 to 1.
  let cover = null;

  function moveCover(dt) {
    const exit = room().exits.find((e) => e.cover !== undefined);
    if (!exit) {
      cover = null;
      return;
    }
    if (cover?.room !== roomId) cover = { room: roomId, n: exit.cover, open: 0 };
    const [x, y] = exit.arrive;
    const close = (p) => Math.abs(p.x - x) < 16 && p.y < y + 14;
    // It gives way to anyone who walks up to it, and shuts behind whoever came out.
    const wanted =
      (close(player) && (player.moving ? player.face.includes("up") : cover.open > 0.5)) ||
      staff.inRoom(roomId).some((p) => close(p) && !p.seated && (p.plan[0]?.exit === exit.to || p.moving));
    const before = cover.open;
    cover.open = Math.max(0, Math.min(1, cover.open + (wanted ? 5 : -2.5) * dt));
    if (!before && cover.open) sound.effect("slide");
  }

  /** Which way to turn to look at something `dx`, `dy` away and `h` tall. */
  function facing(dx, dy, h) {
    if (Math.abs(dy) > h / 2) return dy > 0 ? "down" : "up";
    return dx > 0 ? "right" : "left";
  }

  // The canvas covers the whole window, in device pixels. `view` is where the camera
  // is: the room point at its top left corner, and CSS pixels per art pixel.
  const hud = document.getElementById("hud");
  const HUD_WIDTH = 190; // CSS pixels it needs on each side of the room
  const view = { x: 0, y: 0, zoom: 1, dpr: 1 };

  function aim() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const whole = Math.min(w / room().w, h / room().h);
    view.zoom = Math.min(LARGEST, Math.max(whole, SMALLEST));
    // The date, the Oracle and so on go beside the room if there's space, and otherwise in a
    // bar above it. They never cover the walls, where half the things worth reading hang.
    const beside = (w - room().w * view.zoom) / 2 >= HUD_WIDTH;
    if (hud.classList.contains("beside") !== beside) hud.classList.toggle("beside", beside);
    const bar = beside ? 0 : hud.offsetHeight;
    if (bar) view.zoom = Math.min(LARGEST, Math.max(Math.min(w / room().w, (h - bar) / room().h), SMALLEST));
    const along = (size, screen, focus) => {
      const seen = screen / view.zoom;
      if (seen >= size) return (size - seen) / 2; // room to spare: centre it
      return Math.min(size - seen, Math.max(0, focus - seen / 2));
    };
    view.x = along(room().w, w, player.x);
    view.y = along(room().h, h - bar, player.y - 10) - bar / view.zoom;
    if (lean > 0) {
      // Towards the player's own desk, which comes to the middle as it grows.
      const [x, y] = [player.x, player.y - 14];
      const ease = lean * lean * (3 - 2 * lean);
      const [across, down] = [(x - view.x) * view.zoom, (y - view.y) * view.zoom];
      view.zoom *= 1 + 0.9 * ease;
      view.x = x - (across + (w / 2 - across) * ease) / view.zoom;
      view.y = y - (down + (h / 2 - down) * ease) / view.zoom;
    }
  }

  /** Outside the room's walls: the dark timber of the rest of the building. */
  function drawSurround() {
    const left = Math.floor(view.x);
    const top = Math.floor(view.y);
    const right = view.x + canvas.clientWidth / view.zoom;
    const bottom = view.y + canvas.clientHeight / view.zoom;
    ctx.fillStyle = "#452a1f";
    ctx.fillRect(left, top, right - left + 1, bottom - top + 1);
    for (let y = Math.floor(top / 8) * 8; y < bottom; y += 8) {
      ctx.fillStyle = "#3a2219";
      ctx.fillRect(left, y + 7, right - left + 1, 1);
      const shift = ((((y / 8) % 4) + 4) % 4) * 17;
      for (let x = Math.floor((left - shift) / 64) * 64 + shift; x < right; x += 64)
        ctx.fillRect(x, y, 1, 7);
    }
  }

  // Column order of the walking sheet in assets/figures.js, as listed in tools/art/kit.py.
  const POSES = [
    "down", "up", "left", "right", "down-left", "down-right", "up-left", "up-right",
  ];
  // The sheet of heads adds one more, bent over a desk, and has the lot in each expression.
  const HEADS = [...POSES, "desk"];
  const EXPRESSIONS = ["plain", "shut", "happy", "laugh", "upset", "irritated", "startled"];

  const armsOf = createArms({ cell: CELL, column: (face) => POSES.indexOf(face) * 3 });
  function drawPerson(who) {
    const [w, h] = CELL;
    const phase = who.moving ? [1, 0, 2, 0][Math.floor(who.walked / 7) % 4] : 0;
    const { body: pose } = who;
    const still = pose && !who.moving && !who.dance;
    const x = Math.round(who.x) - 8 + (still ? pose.dx : 0);
    const y = Math.round(who.y) - 23;
    // The feet can point away from you while the face doesn't.
    const face = still && pose.turn ? World.COMPASS[(World.COMPASS.indexOf(who.face) + pose.turn + 8) % 8] : who.face;
    ctx.fillStyle = "rgba(46, 29, 23, 0.28)";
    ctx.fillRect(x + 3, y + 22, 12, 3);
    const col = POSES.indexOf(face) * 3 + phase;
    const hop = who.dance > 0 ? Math.floor(clock * 5) % 2 : 0;
    const top = y - (phase ? 1 : 0) - hop;
    const cup = who.mugUntil > clock || who.cup;
    const arms = still && pose.arms && !cup && !who.carry ? armsOf(images.people, who.look, face, pose.arms) : null;
    if (arms) ctx.drawImage(arms.body, x, top);
    else ctx.drawImage(images.people, col * w, who.look * h, w, h, x, top, w, h);
    drawHead(who, who.face, who.face, x, top);
    if (arms?.over) ctx.drawImage(arms.over, x, top);
    if (cup && !who.face.startsWith("up")) drawMug(x + 6, y + 15, who.cup?.left === 0);
  }

  /**
   * The head, hair and all, over a body that is drawn without one. `ahead` is the head
   * to draw when it isn't turned.
   */
  function drawHead(who, body, ahead, x, y) {
    const [w, h] = HEAD_CELL;
    const asleep = who.nap > 0;
    const blink = asleep || (clock + who.look * 0.73) % 4.3 < 0.13;
    const face = blink ? "shut" : who.mood?.kind || who.body?.face || "plain";
    const pose = HEADS.indexOf((!asleep && who.head) || ahead);
    const column = pose + EXPRESSIONS.indexOf(face) * HEADS.length;
    const [dx, dy] = headOffset(who, body);
    ctx.drawImage(images.heads, column * w, who.look * h, w, h, x + dx, y + dy - BIZSIM.headroom, w, h);
  }

  /** Heads hang when someone is upset, drop when they doze and jerk when they sneeze. */
  function headOffset(who, face) {
    const ahead = face.includes("left") ? -1 : face.includes("right") ? 1 : 0;
    if (who.nap > 0) return [ahead * 3, 5 + (Math.floor(clock * 0.7) % 2)];
    if (who.sneeze > 0) return [ahead * 2, 3];
    if (who.stumble > 0) return [ahead * 3, 4];
    if (who.mood?.kind === "upset" || who.body?.droop) return [ahead, 2];
    if (who.nod > 0) return [0, Math.floor(who.nod * 6) % 2];
    if (who.mood?.kind === "laugh") return [0, Math.floor(clock * 7) % 2];
    return [0, 0];
  }

  /** Someone walking with a document. From behind, only its edge shows. */
  function drawCarrying(who) {
    const [w, h] = CARRY_CELL;
    const away = who.face.startsWith("up");
    const lift = who.moving && Math.floor(who.walked / 7) % 2 === 0 ? 1 : 0;
    if (!away) drawPerson(who);
    ctx.drawImage(
      images.carry, POSES.indexOf(who.face) * w, who.look * h, w, h,
      Math.round(who.x) - 12, Math.round(who.y) - 23 - lift, w, h,
    );
    if (away) drawPerson(who);
  }

  function drawMug(x, y, empty = false) {
    ctx.fillStyle = "#2e1d17";
    ctx.fillRect(x - 1, y - 1, 6, 6);
    ctx.fillStyle = "#f3e9cd";
    ctx.fillRect(x, y, 4, 4);
    ctx.fillStyle = empty ? "#cdb78e" : "#5b2b20";
    ctx.fillRect(x, y, 4, 1);
    if (empty) return;
    ctx.fillStyle = "rgba(243, 233, 205, 0.7)";
    const drift = Math.floor(clock * 3) % 3;
    ctx.fillRect(x + 1 + (drift % 2), y - 3 - drift, 1, 2);
  }

  // Columns of the seated sheet, by what is drawn and then which way they sit.
  const COLUMNS = BIZSIM.seatColumns;
  const FRAME_RATE = { scratch: 6, phone: 1.5, read: 0.4, sip: 0.9, stretch: 1.5 };
  function drawSeatArt(look, column, x, y) {
    const [w, h] = SEAT_CELL;
    ctx.drawImage(images.seated, column * w, look * h, w, h, Math.round(x) - 4, Math.round(y), w, h);
  }

  /** Someone sitting down: the body, then a head that can turn, hang or nod off. */
  function drawSeated(who, pose, x, y) {
    const [w, h] = SEAT_CELL;
    const left = Math.round(x) - 4;
    const top = Math.round(y);
    ctx.drawImage(images.seated, COLUMNS.body[pose] * w, who.look * h, w, h, left, top, w, h);
    const nudge = { left: 2, right: 3, down: 0, up: -1 }[pose];
    drawHead(who, pose, pose === "down" ? "desk" : pose, Math.round(x) + nudge, top);
  }

  function drawWork(look, seat, resting, diligent) {
    // Two slow waves out of step give each person their own bursts and pauses.
    const busy = diligent || Math.sin(clock * 0.37 + look * 2.1) + Math.sin(clock * 0.23 + look) > -0.3;
    const frame = busy && !resting ? workFrame(look, seat.pose) : 0;
    drawSeatArt(look, COLUMNS.arms[seat.pose] + frame, seat.x, seat.y);
  }

  /** Which of the working positions the hands are in: never a steady to and fro. */
  function workFrame(look, pose) {
    const noise = (n) => Math.abs(Math.sin((n + 1) * 12.9898 + look * 78.233) * 43758.5453) % 1;
    if (pose === "down") {
      // A line of writing: across the page, a short think, then back to the start.
      const beat = Math.floor(clock * 2.6 + look * 1.7);
      return [3, 0, 4, 1, 2, 2, noise(Math.floor(beat / 8)) < 0.5 ? 2 : 0, 0][beat % 8];
    }
    // Typing comes in phrases of about a second and a half, each at its own speed.
    const time = clock + look * 0.61;
    const phrase = Math.floor(time / 1.5);
    const pace = noise(phrase);
    if (pace < 0.2) return 0; // reading it back
    const key = noise(Math.floor(time * (3.5 + pace * 4)) + phrase * 31);
    return key < 0.3 ? 0 : key < 0.62 ? 1 : key < 0.78 ? 2 : key < 0.92 ? 3 : 4;
  }

  function gestureColumn({ kind: gesture }, pose) {
    const kind = gesture === "tidy" ? "move" : gesture; // both reach across the desk
    const frame = Math.floor(clock * (FRAME_RATE[kind] || 1)) % BIZSIM.gestureFrames[kind];
    return COLUMNS[kind][pose] + frame;
  }

  const MEMO = ["#eccf7c", "#c3d3ae", "#e8b79a"];
  /** What is on a page, by kind: marks as [colour, x, y, w, h]. */
  const PRINT = {
    text: [["#8c6424", 2, 2, 3, 1], ["#8c6424", 2, 4, 3, 1]],
    memo: [["#8c6424", 2, 2, 3, 1], ["#8c6424", 2, 4, 2, 1]],
    table: [["#456075", 1, 1, 5, 1], ["#8d8478", 2, 3, 1, 3], ["#8d8478", 4, 3, 1, 3]],
    chart: [["#4f7150", 2, 4, 1, 2], ["#c79a3e", 3, 3, 1, 3], ["#84412c", 4, 2, 1, 4]],
    form: [["#8c6424", 2, 2, 3, 1], ["#a43f2c", 4, 4, 2, 2]],
    sketch: [["#456075", 2, 2, 3, 1], ["#456075", 2, 2, 1, 3], ["#456075", 4, 3, 1, 3]],
    receipt: [["#8d8478", 2, 2, 2, 1], ["#8d8478", 2, 4, 2, 1], ["#84412c", 2, 6, 2, 1]],
  };

  /** A sheet of paper, in someone's hand or on a desk. */
  function drawPaper(x, y, { kind = "text", shade = 0 } = {}) {
    // Till receipts are long and thin.
    const [w, h] = kind === "receipt" ? [6, 10] : [7, 8];
    dot("#2e1d17", x, y, w, h);
    dot(kind === "memo" ? MEMO[shade] : "#f3e9cd", x + 1, y + 1, w - 2, h - 2);
    for (const [colour, dx, dy, wide, high] of PRINT[kind]) dot(colour, x + dx, y + dy, wide, high);
  }

  // Where things stand on a desk, measured from the owner's chair: the papers, the cup.
  function deskSpots({ pose, x, y, rank, role }) {
    if (pose === "right") return [[x + 35, y + 17], [x + 39, y + 11]];
    if (pose === "left") return [[x - 20, y + 17], [x - 21, y + 11]];
    if (role === "receptionist") return [[x + 17, y + 26], [x + 23, y + 29]];
    return rank > 2 ? [[x - 15, y + 24], [x + 28, y + 30]] : [[x + 17, y + 26], [x - 4, y + 31]];
  }

  /** Free corners of a desk where the rest collects, one for each item. */
  function itemSpots({ pose, x, y, rank, role }) {
    const POD = [[29, 24], [41, 26], [20, 33], [40, 33], [30, 33], [22, 26]];
    if (pose === "right") return POD.map(([dx, dy]) => [x + dx, y + dy]);
    if (pose === "left") return POD.map(([dx, dy]) => [x + 16 - dx, y + dy]);
    if (role === "receptionist") return [[x - 7, y + 33]];
    const WIDE = rank > 2
      ? [[-23, 23], [-22, 31], [24, 31]]
      : [[-5, 23], [28, 31], [-18, 31], [10, 31], [27, 22], [-11, 27]];
    return WIDE.map(([dx, dy]) => [x + dx, y + dy]);
  }

  /** Where post is put down: within the owner's reach, wherever the visitor could. */
  function traySpots({ pose, x, y, rank }) {
    const POD = [[25, 19], [34, 27], [44, 20]];
    if (pose === "right") return POD.map(([dx, dy]) => [x + dx, y + dy]);
    if (pose === "left") return POD.map(([dx, dy]) => [x + 15 - dx, y + dy]);
    const WIDE = rank > 2 ? [[-7, 30], [19, 24], [16, 32]] : [[-7, 24], [24, 25], [-15, 25]];
    return WIDE.map(([dx, dy]) => [x + dx, y + dy]);
  }

  /** The page in hand, in front of someone who works on paper. */
  function drawPage({ pose, x, y }, page) {
    if (pose !== "down") return;
    const [left, top] = [x + 3, y + 24];
    dot("#cdb78e", left, top, 10, 8);
    dot(page.kind === "memo" ? MEMO[page.shade] : "#f3e9cd", left, top, 10, 7);
    for (const [colour, dx, dy, w, h] of PRINT[page.kind]) dot(colour, left + dx + 1, top + Math.min(dy, 5), w + 1, Math.min(h, 7 - dy));
  }

  const NOTES = ["#eccf7c", "#9db587", "#d58a5c"];
  const COVERS = ["#84412c", "#456075", "#4f7150"];

  /** One small thing left lying on a desk. */
  function drawItem({ kind, shade, dx, dy }, x, y) {
    x += dx;
    y += dy;
    if (kind === "note") {
      dot(NOTES[shade], x, y, 5, 4);
      dot("#8c6424", x + 1, y + 1, 3, 1);
    } else if (kind === "cup") {
      dot("#2e1d17", x, y - 1, 5, 6);
      dot("#e6d6b0", x + 1, y, 3, 4);
      dot("#a85c3c", x + 1, y + 2, 3, 1);
    } else if (kind === "wrapper") {
      dot("#8d8478", x + 1, y, 3, 4);
      dot("#e6d6b0", x, y + 1, 3, 2);
      dot("#a85c3c", x + 3, y + 1, 2, 2);
    } else if (kind === "folder") {
      dot("#2e1d17", x - 1, y - 1, 9, 7);
      dot(COVERS[shade], x, y, 7, 5);
      dot("#f3e9cd", x + 1, y, 4, 1);
    } else if (kind === "book") {
      dot("#2e1d17", x - 1, y - 1, 9, 6);
      dot(COVERS[shade], x, y, 7, 2);
      dot(COVERS[(shade + 1) % 3], x, y + 2, 7, 2);
    } else if (kind === "parcel") {
      dot("#2e1d17", x - 1, y - 2, 8, 7);
      dot("#d6a873", x, y - 1, 6, 5);
      dot("#cdb78e", x + 2, y - 1, 2, 5);
    }
  }

  function drawDesk({ seat, papers, tray, page, items, cup, spill }, owner) {
    const [[px, py], [cx, cy]] = deskSpots(seat);
    if (spill > 0) {
      ctx.fillStyle = `rgba(91, 43, 32, ${Math.min(0.75, spill / 8)})`;
      ctx.fillRect(cx - 4, cy + 4, 11, 3);
      ctx.fillRect(cx - 2, cy + 3, 8, 5);
    }
    for (const item of items) drawItem(item, ...itemSpots(seat)[item.spot]);
    if (seat.role !== "receptionist") drawPage(seat, page);
    tray.forEach((sheet, n) => {
      if (!sheet) return;
      const [x, y] = traySpots(seat)[n];
      drawPaper(x + sheet.dx, y + sheet.dy, sheet);
    });
    papers.forEach((sheet, n) => drawPaper(px + sheet.dx, py + sheet.dy - n, sheet));
    const sipping = owner?.seated === seat && owner.fidget?.kind === "sip";
    if (cup && !sipping) drawMug(cx + cup.dx, cy, cup.left === 0);
    const token = owner && run.tokens.on(owner.who);
    if (token) {
      const [x, y] = tokenSpot(seat);
      for (const [colour, dx, dy, w, h] of token.dots) dot(colour, x + dx, y + dy, w, h);
    }
  }

  /** A clear inch at the end of a desk, for something that isn't meant to be noticed: see tokens.js. */
  function tokenSpot({ pose, x, y, rank }) {
    if (pose === "right") return [x + 47, y + 32];
    if (pose === "left") return [x - 27, y + 32];
    return rank > 2 ? [x + 36, y + 31] : [x + 28, y + 27];
  }
  let peering = { at: null, for: 0 }; // whose desk the player is standing at, and how long
  const peered = new Set();
  /** Stand beside somebody's desk for a moment and you see what's on it. */
  function peer(dt) {
    const near = !player.moving && !you.using && !change && staff.desks.inRoom(roomId).map((desk) => ({ desk, gap: Math.hypot(...[0, 1].map((n) => tokenSpot(desk.seat)[n] - [player.x, player.y][n])) })).filter(({ gap }) => gap < 34).sort((a, b) => a.gap - b.gap)[0];
    const owner = near && staff.people.find((p) => p.home.seat === near.desk.seat);
    if (!owner || owner !== peering.at) return void (peering = { at: owner || null, for: 0 });
    peering.for += dt;
    const key = `${run.state.month}/${owner.who.id}`;
    const token = peering.for > 0.8 && !peered.has(key) && message.hidden && run.tokens.on(owner.who);
    if (!token) return;
    peered.add(key);
    say(token.look);
  }

  function deskParts() {
    return staff.desks.inRoom(roomId).map((desk) => ({
      y: desk.seat.z + (desk.seat.pose === "down" ? 1.4 : 17.4),
      draw: () => drawDesk(desk, staff.people.find((p) => p.home.seat === desk.seat)),
    }));
  }

  /** Where something can stand on the end of a desk. */
  const cornerOf = ({ pose, x, y, z }) => (pose === "right" ? { x: x + 27, y: y + 22, z: z + 17.6 } : pose === "left" ? { x: x - 18, y: y + 22, z: z + 17.6 } : { x: x + 24, y: y + 21, z: z + 1.6 });
  /** Somebody's birthday: balloons on their desk. */
  function balloonsIn(id) {
    const born = run.almanac.birthday();
    const home = born && staff.people.find((p) => p.who === born)?.home;
    if (!home?.seat || home.room !== id) return null;
    const { x, y, z } = cornerOf(home.seat);
    return { x: x + 3, y: y + 8, z: z + 0.1 };
  }

  let boxes = null; // by room: where somebody's things are in a cardboard box this month
  /** A box on each desk that has lately emptied: a newcomer's own, and those that nobody will fill. */
  function boxesIn(id) {
    if (!boxes) {
      boxes = {};
      const { cut, fresh } = run.almanac.empty();
      const put = (at, seat) => (boxes[at] ??= []).push(cornerOf(seat));
      for (const p of staff.people) if (fresh.includes(p.who.id) && p.home.seat.role !== "receptionist") put(p.home.room, p.home.seat);
      const taken = new Set(staff.people.map((p) => p.home.seat));
      const bare = Object.entries(rooms).flatMap(([at, { seats, uses }]) => seats.filter((seat) => !taken.has(seat) && !uses.some((use) => mine(use) && use.area[0] === seat.area[0] && use.area[1] === seat.area[1])).map((seat) => [at, seat]));
      for (const [at, seat] of createDice(createRandom(seedFrom(run.seed, "bare"))).shuffle(bare).slice(0, Math.ceil(cut / 3))) put(at, seat);
    }
    return boxes[id] ?? [];
  }

  /** Things on the floor and in the air, and the cake when there is one. */
  function looseParts() {
    const here = (thing) => (thing.room ?? thing.from.room) === roomId;
    const parts = staff.scraps.filter(here).map(({ x, y }) => ({
      y: y - 6, draw: () => drawPaper(Math.round(x) - 3, Math.round(y) - 6),
    }));
    for (const { x, y, kind, age } of staff.puffs.filter(here)) {
      const draw = () => {
        const colour = { gas: "148, 184, 118", smoke: "141, 132, 120", fish: "169, 195, 192" }[kind] ?? "243, 233, 205";
        ctx.fillStyle = `rgba(${colour}, ${0.6 * (1 - age / 2.5)})`;
        for (const [dx, dy, size] of [[-4, 0, 4], [1, -3, 5], [5, 1, 3]])
          ctx.fillRect(Math.round(x + dx * (1 + age / 2)), Math.round(y - 12 + dy - age * 5), size, size);
      };
      parts.push({ y: 9990, draw });
    }
    for (const { from, to, t } of staff.tosses.filter(here)) {
      const x = from.x + (to.x - from.x) * t;
      const y = from.y - 18 + (to.y - from.y) * t - Math.sin(t * Math.PI) * 26;
      parts.push({ y: 9991, draw: () => {
        dot("#2e1d17", Math.round(x) - 1, Math.round(y) - 1, 5, 5);
        dot("#f3e9cd", Math.round(x), Math.round(y), 3, 3);
      } });
    }
    for (const { papers } of staff.huddles().filter((h) => h.papers && here(h))) {
      const { front } = room().nook;
      const draw = () => papers.forEach((p) => drawPaper(Math.round(p.x), Math.round(p.y)));
      parts.push({ y: room().fronts[front].base + 0.2, draw });
    }
    const cake = roomId === "break" && staff.cake();
    if (cake) parts.push({ y: cake[1] + 32, draw: () => drawCake(...cake) });
    return parts;
  }

  function drawCake(x, y) {
    dot("#2e1d17", x, y - 1, 16, 11);
    dot("#f3e9cd", x + 1, y, 14, 5);
    dot("#a85c3c", x + 1, y + 5, 14, 4);
    dot("#f3e9cd", x + 1, y + 6, 14, 1);
    for (const n of [0, 1, 2]) {
      dot("#4f7150", x + 3 + n * 4, y - 4, 1, 4);
      dot("#f3b445", x + 3 + n * 4, y - 6 + (Math.floor(clock * 5 + n) % 2), 1, 1);
    }
  }

  function drawSnore(x, y) {
    const age = (clock * 0.6) % 1;
    const left = Math.round(x) + 6 + Math.round(age * 4);
    const top = Math.round(y - age * 8);
    ctx.fillStyle = `rgba(243, 233, 205, ${1 - age * 0.7})`;
    ctx.fillRect(left, top, 4, 1);
    ctx.fillRect(left + 2, top + 1, 1, 1);
    ctx.fillRect(left + 1, top + 2, 1, 1);
    ctx.fillRect(left, top + 3, 4, 1);
  }

  function drawBubble(x, y, kind) {
    const left = Math.round(x) - 7;
    const top = Math.round(y) - 11;
    ctx.fillStyle = "#2e1d17";
    ctx.fillRect(left + 1, top, 13, 10);
    ctx.fillRect(left, top + 1, 15, 8);
    ctx.fillRect(left + 5, top + 10, 4, 1);
    ctx.fillStyle = "#f3e9cd";
    ctx.fillRect(left + 1, top + 1, 13, 8);
    ctx.fillRect(left + 6, top + 9, 2, 1);
    if (kind === "hurry") {
      ctx.fillStyle = "#84402a";
      ctx.fillRect(left + 7, top + 2, 2, 4);
      ctx.fillRect(left + 7, top + 7, 2, 1);
      return;
    }
    if (kind === "wait") {
      dot("#2e1d17", left + 5, top + 2, 5, 5); // a clock, and they are watching it
      dot("#f3e9cd", left + 6, top + 3, 3, 3);
      dot("#84402a", left + 7, top + 3, 1, 2);
      if (Math.floor(clock * 2) % 2) dot("#84402a", left + 8, top + 4);
      return;
    }
    // Someone with something on their mind hesitates; everyone else rattles on.
    ctx.fillStyle = kind === "wants" ? "#84402a" : "#38543c";
    const dots = kind === "wants" ? Math.floor(clock * 1.2) % 4 : 1 + (Math.floor(clock * 4) % 3);
    for (let n = 0; n < dots; n++) ctx.fillRect(left + 3 + n * 4, top + 4, 2, 2);
  }

  /** A small gauge over the player while an appliance does its work. */
  function drawTask() {
    const x = Math.round(player.x) - 10;
    const y = Math.round(player.y) - 31;
    ctx.fillStyle = "#2e1d17";
    ctx.fillRect(x, y, 21, 6);
    ctx.fillStyle = "#f3e9cd";
    ctx.fillRect(x + 1, y + 1, 19, 4);
    ctx.fillStyle = "#4f7150";
    ctx.fillRect(x + 1, y + 1, Math.round((19 * task.done) / task.seconds), 4);
  }

  /** The little Enter key that floats over whatever you can use. */
  function drawKey(use) {
    const front = !use.sit && room().fronts[use.front];
    const x = Math.round(use.area[0] + use.area[2] / 2) - 6;
    const above = front ? front.y - 13 : use.area[1] - (use.sit ? 16 : 34);
    const y = Math.max(2, Math.round(above)) + (Math.floor(clock * 2) % 2);
    ctx.fillStyle = "#2e1d17";
    ctx.fillRect(x, y, 13, 12);
    ctx.fillStyle = "#8c6424";
    ctx.fillRect(x + 1, y + 1, 11, 10);
    ctx.fillStyle = "#eccf7c";
    ctx.fillRect(x + 1, y + 1, 11, 8);
    ctx.fillStyle = "#2e1d17"; // the bent arrow
    ctx.fillRect(x + 9, y + 2, 1, 4);
    ctx.fillRect(x + 4, y + 5, 6, 1);
    ctx.fillRect(x + 5, y + 4, 1, 3);
  }

  /** An E over somebody who is owed an apology, for as long as it would still do any good. */
  function drawLetter(x, y) {
    const left = Math.round(x) - 5;
    const top = Math.max(2, Math.round(y)) + (Math.floor(clock * 2) % 2);
    dot("#2e1d17", left, top, 11, 12);
    dot("#8c6424", left + 1, top + 1, 9, 10);
    dot("#eccf7c", left + 1, top + 1, 9, 8);
    dot("#2e1d17", left + 3, top + 2, 1, 6);
    for (const row of [2, 4, 7]) dot("#2e1d17", left + 4, top + row, row === 4 ? 2 : 3, 1);
  }

  // ---- furniture in use: a few quiet pixels, nothing that shakes

  const dot = (colour, x, y, w = 1, h = 1) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };
  const CREAM = "243, 233, 205";

  // Where each game's two moving pieces can stand, from the chess table's corner.
  const MOVES = {
    black: [[8, 6], [8, 9], [4, 9]],
    white: [[12, 8], [12, 5], [16, 8]],
  };

  const IN_USE = {
    coffee([x, y]) {
      const rise = Math.floor(clock * 2.5) % 5;
      dot(`rgba(${CREAM}, 0.55)`, x + 11 + (rise % 2), y - 8 - rise, 1, 2);
      dot("#94b876", x + 4, y - 19);
    },
    microwave([x, y]) {
      const glow = 0.22 + 0.08 * Math.sin(clock * 2);
      dot(`rgba(236, 207, 124, ${glow})`, x + 4, y - 14, 14, 11);
    },
    sink([x, y]) {
      for (let n = 0; n < 8; n++)
        if ((n + Math.floor(clock * 8)) % 4) dot("#a9c4c0", x + 20, y - 12 + n);
    },
    fridge([x, y]) {
      dot("rgba(255, 244, 200, 0.8)", x + 1, y - 2, 1, 14);
    },
    cabinet([x, y, w]) {
      dot("#2e1d17", x + 4, y + 8, w - 8, 3);
      dot("#f3e9cd", x + 6, y + 8, w - 12, 1);
    },
    books([x, y]) {
      dot("#2e1d17", x + 14, y - 14, 3, 7);
      dot("#84402a", x + 13, y - 12, 3, 7);
    },
    plant([x, y, w]) {
      const lean = Math.floor(clock * 0.8) % 2;
      dot("#76956a", x + w / 2 - 6 + lean, y - 14, 2, 1);
      dot("#76956a", x + w / 2 + 4 - lean, y - 11, 2, 1);
    },
  };

  function drawChess() {
    const use = room().uses.find((u) => u.kind === "chess");
    if (!use) return;
    const [x, y] = use.area;
    const turn = staff.chessTurn();
    Object.entries(MOVES).forEach(([side, spots], n) => {
      const [dx, dy] = spots[Math.floor((turn + 1 - n) / 2) % spots.length];
      dot(side === "black" ? "#2e1d17" : "#eccf7c", x + dx, y - 2 + dy, 2, 5);
    });
  }

  /** Overlays for whatever is being used, each just in front of its furniture. */
  function inUseParts() {
    const busy = new Set(staff.busy(roomId));
    if (task) busy.add(task.use);
    const depth = (use) => (room().fronts[use.front]?.base ?? 64) + 0.1;
    const parts = [...busy]
      .filter((use) => IN_USE[use.kind])
      .map((use) => ({ y: depth(use), draw: () => IN_USE[use.kind](use.area) }));
    const chess = room().uses.find((u) => u.kind === "chess");
    if (chess) parts.push({ y: depth(chess), draw: drawChess });
    return parts;
  }

  let headOfPartner = [0, 0]; // whoever the player is talking to
  /** Everything to draw for one colleague, each part with its depth. */
  function staffParts(who) {
    const parts = [];
    let head = [who.x, who.y - 24];
    const { fidget } = who;
    if (who.seated) {
      const sofa = who.seated.sofa;
      const [pose, x, y, z] = sofa ? sofa.sit : [null, 0, 0, 0];
      const seat = sofa ? { pose, x, y, z } : who.seated;
      parts.push({ y: seat.z, draw: () => drawSeated(who, seat.pose, seat.x, seat.y) });
      // Arms rest on top of the desk, which sits further forward than the chair.
      const onDesk = seat.z + (sofa ? 0.2 : seat.pose === "down" ? 1.5 : 17.5);
      if (fidget && seat.pose !== "up" && !who.nap) {
        const draw = () => drawSeatArt(who.look, gestureColumn(fidget, seat.pose), seat.x, seat.y);
        parts.push({ y: onDesk, draw });
      } else if (!sofa) {
        // Arms stay put while talking, so nobody is ever left without them.
        const resting = who.chatting > 0 || who.nap > 0;
        parts.push({ y: onDesk, draw: () => drawWork(who.look, seat, resting, who.busy > 0) });
      }
      head = sofa ? [x + 11, y - 1] : [seat.x + (seat.pose === "down" ? 8 : 11), seat.y - 1];
    } else {
      // While getting in or out of a chair they are behind the desk, not on top of it.
      const { seat } = who.home;
      const settling = who.room === who.home.room && gapTo(who.x, who.y, seat.area) < 1;
      const depth = settling ? seat.z : who.y;
      parts.push({ y: depth, draw: () => (who.carry ? drawCarrying(who) : drawPerson(who)) });
    }
    if (who.nap > 0) parts.push({ y: 9998, draw: () => drawSnore(...head) });
    if (who === chat.person()) headOfPartner = head;
    else if (who.bubble) parts.push({ y: 9999, draw: () => drawBubble(...head, who.bubble) });
    return parts;
  }

  function playerParts() {
    const seat = player.sitting && player.sitting.sit;
    const [pose, x, y, z] = seat || [];
    const atDesk = seat && mine(player.sitting);
    const parts = seat
      ? [{ y: z, draw: () => drawSeated(player, pose, x, y) }]
      : [{ y: seating ? seating.use.sit[3] : player.y, draw: () => drawPerson(player) }]; // behind the desk, on the way to the chair
    if (atDesk) parts.push({ y: z + (pose === "down" ? 1.5 : 17.5), draw: () => drawWork(player.look, { pose, x, y }, false, true) });
    const head = seat ? [x + 11, y - 1] : [player.x, player.y - 24];
    if (you.greeting) parts.push({ y: 9999, draw: () => drawBubble(...head, "talk") });
    return parts;
  }

  function draw() {
    aim();
    const scale = view.zoom * view.dpr;
    ctx.setTransform(scale, 0, 0, scale, Math.round(-view.x * scale), Math.round(-view.y * scale));
    ctx.imageSmoothingEnabled = false;
    drawSurround();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, room().w, room().h);
    ctx.clip();
    ctx.drawImage(images[roomId], 0, 0);
    // Back to front: people, then any furniture standing in front of them.
    const front = images[`${roomId}-front`];
    const things = [
      ...playerParts(),
      ...staff.inRoom(roomId).flatMap(staffParts),
      ...inUseParts(),
      ...deskParts(),
      ...looseParts(),
      ...sceneryParts(ctx, room(), clock, staff.printer(roomId), run.almanac.outside()),
      ...decorParts(ctx, { roomId, room: room(), clock, almanac: run.almanac, boxes: boxesIn(roomId), mine: { room: myRoom(), finance: Boolean(run.finance), depth: 309.4 } }),
      ...officeParts(ctx, { roomId, office: run.offices.at(roomId) }),
      ...festoonParts(ctx, { roomId, room: room(), clock, occasion: run.occasions.now(), dusk: run.occasions.dusk(), desk: balloonsIn(roomId) }),
      ...boardParts(ctx, room(), company),
      ...critterParts(ctx, { roomId, room: room(), clock, sight: run.happenings.sight(), damage: run.disaster.damage(), alarm: staff.drill() === "out", player, outside: run.almanac.outside() }),
      ...room().fronts.map((f, n) => {
        const x = f.x + (n === cover?.n ? Math.round(cover.open * 28) : 0);
        return { y: f.base, draw: () => ctx.drawImage(front, 0, f.sy, f.w, f.h, x, f.y, f.w, f.h) };
      }),
    ];
    things.sort((a, b) => a.y - b.y).forEach((t) => t.draw());
    if (target && start.hidden) drawKey(target);
    if (task) drawTask();
    const owed = !chat.person() && start.hidden && staff.owed(you);
    if (owed) drawLetter(owed.x, owed.y - 46);
    ctx.restore();
    if (change) {
      // Fade in four flat steps, to keep the 16-bit look.
      const dark = 1 - Math.abs(change.t - FADE) / FADE;
      ctx.fillStyle = `rgba(46, 29, 23, ${Math.ceil(dark * 4) / 4})`;
      ctx.fillRect(view.x - 1, view.y - 1, canvas.width / scale + 2, canvas.height / scale + 2);
    }
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!start.hidden) {
      titleScreen.update(dt);
      requestAnimationFrame(frame);
      return;
    }
    if (!run) return requestAnimationFrame(frame);
    if (fired.hidden && !scenes.isOpen() && !paused) update(dt);
    const leaning = player.sitting && (seating ? seating.way === "down" : desk.isOpen());
    lean = still.matches ? 0 : Math.max(0, Math.min(1, lean + ((leaning ? dt : -dt) / LEAN)));
    notebook.update();
    warroom.update();
    shrine.update();
    saves.update();
    draw();
    const [x, y] = headOfPartner;
    if (!paused) chat.update(dt, [(x - view.x) * view.zoom, (y - view.y) * view.zoom]);
    requestAnimationFrame(frame);
  }

  function resize() {
    view.dpr = devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * view.dpr);
    canvas.height = Math.round(canvas.clientHeight * view.dpr);
  }

  // The game was started by a click, which is when a browser lets the music begin.
  const titleScreen = createTitle({
    screen: start,
    onLeave: () => {
      sound.start();
      sound.overture(false);
    },
    onStart: (asked) => start.hidden || arrive(asked),
    onSaves: () => saves.open(),
  });
  /** A browser only lets music begin once something is pressed. A finger counts when it's lifted. */
  function musicLater() {
    for (const kind of ["pointerdown", "pointerup", "keydown"]) addEventListener(kind, () => sound.start(), { once: true, capture: true });
  }
  if (!onward) {
    // Some browsers let a page that's often visited play at once. The rest wait for the first click.
    sound.overture(true);
    sound.start();
    musicLater();
  }
  // Every button there answers, those in the list of saves too, and a saved game more than the rest.
  addEventListener("click", (e) => {
    const button = !start.hidden && e.target.closest?.("#start button, #saves button");
    if (!button) return;
    sound.press(button.matches(".games .on, .load, .go") ? "file" : button.matches(".back") ? "back" : button.matches("[aria-disabled=true]") ? "locked" : "choose");
  }, { capture: true });
  const loaded = store.load().then((record) => {
    if (record) career = record;
    Skim.load(career.read);
    offer();
  });
  /** Say on the title screen what there is to go on with. */
  function offer() {
    if (start.hidden || leaving || onward) return;
    if (saves.isOpen()) return saves.refresh(); // and the menu when it closes
    const all = store.all();
    titleScreen.offer(all.map((save) => ({ id: save.id, ...saveWords(save) })), all.length);
  }
  addEventListener("resize", titleScreen.resize);

  const names = Object.keys(rooms).flatMap((id) => [id, `${id}-front`]);
  const drawn = Promise.all([
    ...names.map((name) => load(name)),
    ...Object.entries(FIGURES).map(([name, src]) => load(name, src)),
  ]).then(
    () => {
      for (const name of Object.keys(FIGURES)) sheets[name] = images[name];
      addEventListener("resize", resize);
      resize();
      enter(roomId);
      requestAnimationFrame(frame);
    },
    (error) => {
      title.textContent = error.message;
    },
  );

  // Another save was picked in the office, and the page loaded again to open it.
  if (onward) {
    titleScreen.wait("Opening your game…");
    Promise.all([loaded, drawn]).then(() => {
      onward = false;
      musicLater();
      return arrive({ resume: true });
    });
  }

  // A new version of the game loads the page again, for whoever is playing at the time. What was
  // on the screen is handed across, and they're put back in their chair without being asked.
  globalThis.claude?.hot?.snapshot?.(() => {
    if (!start.hidden || !run?.state.month || leaving) return {};
    keep();
    return { seed: run.seed, month: run.state.month, desk: desk.where() };
  });
  globalThis.claude?.hot?.ready?.(async (was) => {
    if (!was?.seed) return;
    await Promise.all([loaded, drawn]);
    if (start.hidden) return; // they were quicker
    musicLater();
    await arrive({ resume: true });
    if (run?.seed !== was.seed || run.state.month !== was.month || run.state.phase !== "work") return;
    if (was.desk) {
      if (roomId === myRoom()) takeSeat(rooms[roomId].uses.find(mine));
      desk.back(was.desk);
    }
    say("The game was updated just now. You're where you left off.");
  });
}

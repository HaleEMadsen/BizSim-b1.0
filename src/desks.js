// What is lying about on each desk: coffee, a pile of papers, and whatever the job
// sheds. Papers only arrive when somebody brings them or work produces them, and they
// leave when somebody takes them away. Left alone, a desk slowly fills up. Every sheet
// keeps its looks as it goes from desk to desk, so a document can be followed about.
// The fixed things that hint at someone's job are part of the room art instead.
{
  // For each team: how high the papers can pile, what else collects, how many of those
  // fit, and about how many seconds of work it takes to add something.
  const JOBS = {
    Accounting: { papers: 9, items: ["folder", "note", "cup"], room: 4, pace: 120 },
    "Corporate Development": { papers: 7, items: ["folder", "note", "cup"], room: 4, pace: 150 },
    Engineering: { papers: 3, items: ["cup", "note", "wrapper", "cup"], room: 6, pace: 110 },
    Product: { papers: 4, items: ["note", "note", "cup", "wrapper"], room: 6, pace: 110 },
    "Customer Success": { papers: 4, items: ["note", "cup", "wrapper"], room: 5, pace: 130 },
    Sales: { papers: 5, items: ["note", "cup", "wrapper", "folder"], room: 5, pace: 120 },
    Marketing: { papers: 4, items: ["note", "book", "cup", "note"], room: 5, pace: 120 },
    People: { papers: 5, items: ["note", "folder", "wrapper"], room: 3, pace: 170 },
    Legal: { papers: 12, items: ["folder", "book", "folder", "note"], room: 5, pace: 90 },
    Office: { papers: 6, items: ["parcel", "note", "parcel", "folder"], room: 4, pace: 140 },
    "Front desk": { papers: 0, items: ["note"], room: 1, pace: 440 },
  };
  const DIRECTOR = { papers: 8, items: ["folder", "note"], room: 3, pace: 190 };
  const CHIEF = { papers: 5, items: ["note"], room: 1, pace: 440 }; // somebody tidies up after the CEO
  const FULL = 3; // sips in a cup
  const TRAY = 3; // sheets lying loose, waiting to be read
  // The kinds of page each team deals in. See drawPaper() in game.js for what they look like.
  const PAGES = {
    Accounting: ["table", "table", "receipt", "text"],
    "Corporate Development": ["chart", "table", "text"],
    Engineering: ["sketch", "text", "memo"],
    Product: ["sketch", "chart", "memo"],
    "Customer Success": ["form", "text", "memo"],
    Sales: ["chart", "form", "text"],
    Marketing: ["sketch", "chart", "memo"],
    People: ["form", "form", "memo", "text"],
    Legal: ["text", "text", "form"],
    Office: ["receipt", "form", "text"],
  };

  /**
   * `owners` lists the desks in use: { room, seat, care, load }. Care is conscientiousness
   * and load() is how busy they are now, both up to 100. A clear desk means someone tidy or
   * someone with nothing to do, and it takes a while to tell which.
   */
  function createDesks(owners, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const desks = new Map();
    const askew = () => ({ dx: Math.round(between(-1, 1)), dy: Math.round(between(-1, 1)) });
    /** A page of the sort this team works on. */
    const sheet = ({ team } = {}) => ({
      kind: pick(PAGES[team] || ["text", "chart", "table"]), shade: Math.floor(random() * 3), ...askew(),
    });
    const jobOf = ({ team, rank }) => JOBS[team] || (rank === 4 ? CHIEF : DIRECTOR);

    for (const { room, seat, care, load = () => 50 } of owners) {
      const job = jobOf(seat);
      const desk = {
        room, seat, job, papers: [], items: [], spill: 0,
        tray: Array(TRAY).fill(null), // what has just come in, by where it was put down
        page: sheet(seat), // what they are working on now
        cup: random() < 0.5 ? { left: Math.floor(between(0, FULL + 1)), dx: 0 } : null,
        mess: 1.6 - care / 100, // you can tell a good deal about someone from this
        work: () => 0.4 + (load() / 100) * 1.2,
        next: 0,
        turn: between(20, 120), // seconds of work before they get to the next page
      };
      desks.set(seat, desk);
      // A very untidy, very busy person would start past full, and there is no room for more than that.
      const started = Math.min(1, between(0.2, 0.45) * desk.mess ** 2 * desk.work());
      while (desk.papers.length < job.papers * started) desk.papers.push(sheet(seat));
      while (desk.items.length < Math.floor(job.room * started)) drop(desk);
      if (job.papers) desk.tray = desk.tray.map(() => (random() < 0.4 ? sheet(seat) : null));
      desk.next = between(0.3, 1) * job.pace;
    }

    const at = (seat) => desks.get(seat);

    /** Put one more of the things this job collects in a free spot. */
    function drop(desk) {
      const { items, job } = desk;
      const free = Array.from({ length: job.room }, (_, n) => n).filter(
        (n) => !items.some((item) => item.spot === n),
      );
      if (!free.length) return;
      items.push({ kind: pick(job.items), spot: pick(free), shade: Math.floor(random() * 3), ...askew() });
    }

    /** How full a desk is, from 0 to 1. */
    function fullness(seat) {
      const { papers, items, job } = at(seat);
      return (papers.length / (job.papers || 1) + items.length / job.room) / 2;
    }
    const congested = (seat) => fullness(seat) > 0.7;

    function addPaper(seat, page = sheet(seat)) {
      const { papers, job } = at(seat);
      if (papers.length < job.papers) papers.push({ ...page, ...askew() });
    }

    /** Something has been brought to this desk. It lies about until somebody reads it. */
    function receive(seat, page = sheet(seat)) {
      const { tray } = at(seat);
      const free = tray.indexOf(null);
      if (free < 0) addPaper(seat, page);
      else tray[free] = { ...page, ...askew() };
    }

    /** Read whatever came in first. It becomes the job in hand, and the last one is filed. */
    function read(seat) {
      const desk = at(seat);
      const n = desk.tray.findIndex(Boolean);
      if (n < 0) return;
      addPaper(seat, desk.page);
      desk.page = desk.tray[n];
      desk.tray[n] = null;
    }

    /** Take the top sheet to give to someone. Returns it, if there was one. */
    function takePaper(seat) {
      const { papers, tray } = at(seat);
      if (papers.length) return papers.pop();
      const n = tray.findIndex(Boolean);
      return n < 0 ? undefined : tray.splice(n, 1, null)[0];
    }

    /** Finished with one page and on to the next. Some are done with, others kept. */
    function turnOver(desk) {
      desk.turn = between(45, 150);
      if (desk.tray.some(Boolean)) read(desk.seat);
      else desk.page = sheet(desk.seat);
    }

    /**
     * A new day or a new quarter: `share` of what lies about is dealt with and replaced.
     * Nothing calls this yet. It is for when the game has periods.
     */
    function newPeriod(share = 0.5) {
      for (const desk of desks.values()) {
        const { seat, job } = desk;
        const change = (page) => (random() < share ? sheet(seat) : page);
        desk.papers = desk.papers.filter(() => random() > share * 0.5).map(change);
        desk.tray = desk.tray.map((page) => (random() < share && job.papers ? (random() < 0.6 ? sheet(seat) : null) : page));
        desk.items = desk.items.filter(() => random() > share * 0.6);
        if (random() < share) drop(desk);
        turnOver(desk);
      }
    }

    /** Clear most of the pile to be filed, and the worst of the rest with it. */
    function clearOut(seat) {
      const desk = at(seat);
      desk.papers.splice(Math.ceil(desk.papers.length * 0.25));
      desk.items = desk.items.filter(() => random() < 0.3);
    }

    /** Move things about a little: nudge the cup, square up, bin something. */
    function tidy(seat) {
      const desk = at(seat);
      if (desk.cup) desk.cup.dx = Math.round(between(-1, 1));
      desk.papers = desk.papers.map((page) => ({ ...page, ...askew() }));
      if (random() > 0.45 / desk.mess) return;
      if (random() < 0.5) desk.papers.pop();
      else desk.items.splice(Math.floor(random() * desk.items.length), 1);
    }

    const canSip = (seat) => at(seat)?.cup?.left > 0;
    const needsWashing = (seat) => at(seat)?.cup?.left === 0;

    function sip(seat) {
      at(seat).cup.left -= 1;
    }

    /** Pick the cup up off the desk, if there is one, and any others that have collected. */
    function takeCup(seat) {
      const desk = at(seat);
      const { cup } = desk;
      desk.cup = null;
      desk.items = desk.items.filter((item) => item.kind !== "cup");
      return cup;
    }

    function putCup(seat, cup) {
      at(seat).cup = { ...cup, dx: 0 };
    }

    function spill(seat) {
      Object.assign(at(seat), { spill: 25 });
      at(seat).cup.left = 0;
    }

    /** `working` says whether the owner of a seat is at it: only work makes a mess. */
    function update(dt, working) {
      for (const desk of desks.values()) {
        desk.spill = Math.max(0, desk.spill - dt);
        if (!working(desk.seat)) continue;
        if ((desk.turn -= dt) <= 0) turnOver(desk);
        if ((desk.next -= dt * desk.mess * desk.work()) > 0) continue;
        desk.next = between(0.6, 1.4) * desk.job.pace;
        if (random() < 0.55) addPaper(desk.seat);
        else drop(desk);
      }
    }

    return {
      at, sheet, addPaper, receive, read, takePaper, newPeriod, clearOut, fullness, congested, tidy, canSip, needsWashing, sip,
      takeCup, putCup, spill, update,
      freshCup: () => ({ left: FULL }),
      inRoom: (id) => [...desks.values()].filter((d) => d.room === id),
    };
  }

  globalThis.createDesks = createDesks;
}

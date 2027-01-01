// What a department's head does to the place: a side table by their desk and one or two things
// about it, an edge to the rug, and a shade of difference in the music (see motifs.js). It all
// comes from who has the job now, so a new face changes it. None of it is ever pointed out, and
// most of it depends: somebody unremarkable leaves next to no mark at all.
{
  /** Whose room is whose. The big office is the CEO's, whoever the player answers to. */
  const HEADED = ["executive", "cfo", "coo", "sales", "hr"];

  // Where the head's desk is drawn: its middle, its top, and half its width. See tools/art/rooms.py.
  const DESKS = { executive: [104, 104, 36], cfo: [88, 96, 32], coo: [88, 96, 32], sales: [408, 96, 32], hr: [408, 96, 32] };

  // The first thing of theirs that has something to say goes on the side table, and the next on the floor.
  const ON_TABLE = {
    "conscientiousness+": "tray", "conscientiousness-": "litter", "openness+": "globe", "openness-": "clock",
    "agreeableness+": "flowers", "agreeableness-": "nameplate", "extraversion+": "sweets", "extraversion-": "headphones",
    "neuroticism+": "mugs", "neuroticism-": "bonsai", "competence+": "trophy",
  };
  const ON_FLOOR = {
    "conscientiousness+": "coat", "conscientiousness-": "heap", "openness+": "books", "agreeableness+": "palm",
    "extraversion+": "putter", "neuroticism+": "bin", "neuroticism-": "cushion",
  };
  const TRIMS = ["#c79a3e", "#a9c3c0", "#9db587", "#d58a5c", "#c98f9b", "#8f86a8"];

  /** How long somebody new lives out of a box, in months. */
  const unpacking = (p) => (p.traits.conscientiousness > 62 ? 1 : p.traits.conscientiousness < 38 ? 4 : 2);
  const hash = (text) => [...text].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);

  /** What `p` would put round their desk, and how they'd have the band play. */
  function tasteOf(p) {
    const marks = globalThis.Nature.marks(p);
    const pick = (from, not) => marks.map((mark) => from[mark]).find((thing) => thing && thing !== not) ?? null;
    const table = pick(ON_TABLE);
    const first = marks.find((mark) => ON_TABLE[mark]);
    let floor = marks.filter((mark) => mark !== first).map((mark) => ON_FLOOR[mark]).find(Boolean) ?? null;
    // Somebody who is very much one thing has it on the floor as well as on the table.
    if (!floor && first && Math.abs(p.traits[first.slice(0, -1)] - 50) > 30) floor = ON_FLOOR[first] ?? null;
    if (!floor && p.age >= 55) floor = "golf";
    if (!floor && p.age <= 32) floor = "board";
    const way = (trait) => (marks.includes(`${trait}+`) ? 1 : marks.includes(`${trait}-`) ? -1 : 0);
    return {
      table, floor, trim: TRIMS[hash(p.name) % TRIMS.length],
      music: { lift: way("extraversion"), edge: way("neuroticism"), tight: way("conscientiousness"), pitch: 1 + ((hash(p.name) % 5) - 2) * 0.0015 },
    };
  }

  /**
   * `state` remembers who had each office and what they had in it, `holder` says who has it now,
   * and `month` what month it is.
   */
  function createOffices(state, { holder, month }) {
    /** The office as it stands: the head's taste, whether they're still unpacking, and anything left behind. */
    function at(room) {
      if (!HEADED.includes(room)) return null;
      const p = holder(room);
      if (!p) return null;
      const taste = tasteOf(p);
      let was = state[room];
      if (was?.name !== p.name) {
        // Somebody pleasant, with nothing of their own to put there, leaves the last one's where it was.
        const kept = was && !taste.floor && p.traits.agreeableness >= 50 ? was.floor : null;
        was = state[room] = { name: p.name, floor: taste.floor ?? kept, since: was ? month() : null };
      }
      const moving = was.since !== null && month() - was.since < unpacking(p);
      return { ...taste, floor: taste.floor ?? was.floor, moving };
    }
    const look = () => HEADED.forEach(at);

    return { at, look };
  }

  const INK = "#2e1d17";

  // Each is drawn with its foot at (x, y), from a list of [colour, dx, dy, width, height].
  const TABLE = [[INK, -1, -15, 18, 5], ["#a8713f", 0, -14, 16, 3], [INK, 1, -10, 3, 10], [INK, 12, -10, 3, 10], ["#7a4d33", 2, -10, 1, 9], ["#7a4d33", 13, -10, 1, 9]];
  // On the table: dy is from its top.
  const SMALL = {
    tray: [[INK, 2, -5, 12, 5], ["#456075", 3, -4, 10, 3], ["#f3e9cd", 3, -6, 10, 2], ["#f3e9cd", 3, -8, 10, 1]],
    litter: [["#f3e9cd", 0, -2, 7, 3], ["#eccf7c", 5, -4, 6, 3], ["#f3e9cd", 9, -1, 7, 2], ["#5b2b20", 13, -4, 3, 3]],
    globe: [[INK, 4, -12, 9, 9], ["#456075", 5, -11, 7, 7], ["#76956a", 6, -10, 3, 3], ["#76956a", 10, -7, 2, 2], ["#c79a3e", 8, -3, 1, 3], ["#c79a3e", 5, -1, 7, 1]],
    clock: [[INK, 4, -10, 9, 10], ["#c79a3e", 5, -9, 7, 8], ["#f3e9cd", 6, -8, 5, 5], [INK, 8, -7, 1, 3], [INK, 8, -5, 3, 1]],
    flowers: [[INK, 5, -6, 6, 6], ["#a9c3c0", 6, -5, 4, 4], ["#4f7150", 7, -10, 2, 5], ["#d9662b", 4, -12, 3, 3], ["#eccf7c", 9, -11, 3, 3], ["#c98f9b", 7, -14, 3, 3]],
    nameplate: [[INK, 2, -6, 13, 6], ["#c79a3e", 3, -5, 11, 4], [INK, 5, -3, 7, 1]],
    sweets: [[INK, 3, -4, 11, 4], ["#f3e9cd", 4, -3, 9, 2], ["#d9662b", 5, -6, 3, 3], ["#9db587", 8, -6, 3, 3], ["#c98f9b", 7, -8, 3, 2]],
    headphones: [[INK, 4, -8, 9, 2], [INK, 3, -7, 2, 6], [INK, 12, -7, 2, 6], ["#456075", 2, -4, 4, 4], ["#456075", 11, -4, 4, 4]],
    mugs: [[INK, 1, -5, 6, 5], ["#f3e9cd", 2, -4, 4, 3], [INK, 8, -6, 6, 6], ["#d58a5c", 9, -5, 4, 4], ["#f3e9cd", 13, -2, 3, 2]],
    bonsai: [[INK, 3, -3, 11, 3], ["#456075", 4, -2, 9, 2], ["#7a4d33", 8, -7, 2, 4], ["#4f7150", 3, -11, 9, 4], ["#76956a", 5, -12, 5, 2], ["#4f7150", 10, -8, 5, 3]],
    trophy: [[INK, 5, -3, 7, 3], ["#c79a3e", 7, -6, 3, 3], ["#eccf7c", 5, -12, 7, 6], ["#c79a3e", 3, -11, 2, 3], ["#c79a3e", 12, -11, 2, 3], ["#f3e9cd", 6, -11, 1, 3]],
  };
  const LARGE = {
    coat: [[INK, 6, -34, 3, 34], [INK, 1, -2, 13, 2], [INK, 3, -33, 9, 2], ["#456075", 2, -29, 11, 17], [INK, 7, -29, 1, 17], ["#2f4256", 2, -15, 11, 3]],
    heap: [[INK, 0, -9, 17, 9], ["#f3e9cd", 1, -8, 15, 2], ["#d6a873", 2, -5, 13, 4], [INK, 3, -14, 11, 5], ["#eccf7c", 4, -13, 9, 3], ["#f3e9cd", 14, -2, 6, 2], ["#f3e9cd", -4, -1, 5, 2]],
    books: [[INK, 1, -5, 15, 5], ["#a85c3c", 2, -4, 13, 3], [INK, 3, -9, 13, 4], ["#456075", 4, -8, 11, 2], [INK, 2, -13, 11, 4], ["#76956a", 3, -12, 9, 2], [INK, 5, -16, 10, 3], ["#eccf7c", 6, -15, 8, 1]],
    palm: [[INK, 3, -9, 11, 9], ["#a85c3c", 4, -8, 9, 7], ["#7a4d33", 8, -20, 2, 12], ["#4f7150", 0, -24, 8, 3], ["#76956a", 9, -26, 8, 3], ["#4f7150", 6, -29, 4, 7], ["#76956a", -1, -19, 7, 2], ["#4f7150", 11, -20, 7, 2]],
    putter: [["#4f7150", -2, -3, 22, 4], [INK, 15, -2, 3, 2], ["#f3e9cd", 4, -3, 3, 3], [INK, 8, -24, 1, 22], ["#c79a3e", 8, -3, 5, 2], [INK, 7, -25, 3, 4]],
    bin: [[INK, 2, -13, 13, 13], ["#8a8578", 3, -12, 11, 11], [INK, 6, -12, 1, 11], [INK, 10, -12, 1, 11], ["#f3e9cd", 4, -16, 5, 4], ["#f3e9cd", 9, -15, 4, 3], ["#f3e9cd", 16, -3, 4, 3], ["#f3e9cd", -3, -2, 3, 3]],
    cushion: [[INK, 0, -8, 19, 8], ["#8f86a8", 1, -7, 17, 6], ["#a79fc0", 4, -6, 11, 3]],
    golf: [[INK, 4, -22, 10, 22], ["#a85c3c", 5, -21, 8, 20], ["#d6a873", 5, -14, 8, 2], [INK, 6, -29, 1, 8], [INK, 9, -31, 1, 10], [INK, 11, -27, 1, 6], ["#a9c3c0", 5, -31, 3, 3], ["#a9c3c0", 9, -33, 3, 3], ["#c79a3e", 11, -29, 3, 3]],
    board: [[INK, 5, -27, 7, 27], ["#d9662b", 6, -26, 5, 25], ["#eccf7c", 6, -17, 5, 3], [INK, 12, -23, 3, 3], [INK, 12, -7, 3, 3]],
  };
  const BOX = [[INK, -1, -10, 17, 11], ["#d6a873", 0, -9, 15, 9], ["#bd8a5a", 0, -4, 15, 4], ["#f3e9cd", 2, -13, 5, 4], ["#456075", 3, -12, 3, 2], ["#4f7150", 9, -14, 1, 5], ["#76956a", 8, -14, 3, 2], ["#7a4d33", 5, -3, 4, 1]];

  /** The things in the office in `roomId`, for the game to sort among everything else. */
  function officeParts(ctx, { roomId, office }) {
    if (!office) return [];
    const [cx, top, half] = DESKS[roomId];
    const left = cx - half - 20;
    const draw = (dots, x, y) => {
      for (const [colour, dx, dy, w, h] of dots) {
        ctx.fillStyle = colour;
        ctx.fillRect(x + dx, y + dy, w, h);
      }
    };
    const parts = [];
    const add = (y, dots, x, foot = y) => parts.push({ y, draw: () => draw(dots, x, foot) });
    // The rug's edge, in a colour that somebody chose. It lies on the floor, under everybody.
    const [rx, ry, rw, rh] = roomId === "executive" ? [38, 86, 132, 84] : [cx - 62, 74, 124, 88];
    add(0.2, [[office.trim, 6, 6, rw - 12, 1], [office.trim, 6, rh - 7, rw - 12, 1]], rx, ry);
    if (office.floor) add(top - 4, LARGE[office.floor], left - 2);
    if (office.table) {
      add(top + 24, [...TABLE, ...SMALL[office.table].map(([colour, dx, dy, w, h]) => [colour, dx, dy - 14, w, h])], left);
    }
    if (office.moving) add(top + 46, BOX, left);
    return parts;
  }

  globalThis.createOffices = createOffices;
  globalThis.officeParts = officeParts;
}

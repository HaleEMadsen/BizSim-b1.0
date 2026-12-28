// What is lying about on each desk: coffee, a pile of papers, and whatever the job
// sheds. Papers only arrive when somebody brings them or work produces them, and they
// leave when somebody takes them away. Left alone, a desk slowly fills up.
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

  /** `owners` lists the desks in use: { room, seat, care }, care being conscientiousness. */
  function createDesks(owners, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const pick = (list) => list[Math.floor(random() * list.length)];
    const desks = new Map();
    const sheet = () => ({ dx: Math.round(between(-1, 1)), dy: Math.round(between(-1, 1)) });
    const jobOf = ({ team, rank }) => JOBS[team] || (rank === 4 ? CHIEF : DIRECTOR);

    for (const { room, seat, care } of owners) {
      const job = jobOf(seat);
      const desk = {
        room, seat, job, papers: [], items: [], spill: 0,
        cup: random() < 0.5 ? { left: Math.floor(between(0, FULL + 1)), dx: 0 } : null,
        mess: 1.6 - care / 100, // you can tell a good deal about someone from this
        next: 0,
      };
      desks.set(seat, desk);
      const started = between(0.15, 0.4) * desk.mess ** 2;
      while (desk.papers.length < job.papers * started) desk.papers.push(sheet());
      while (desk.items.length < Math.floor(job.room * started)) drop(desk);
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
      items.push({ kind: pick(job.items), spot: pick(free), shade: Math.floor(random() * 3), ...sheet() });
    }

    /** How full a desk is, from 0 to 1. */
    function fullness(seat) {
      const { papers, items, job } = at(seat);
      return (papers.length / (job.papers || 1) + items.length / job.room) / 2;
    }
    const congested = (seat) => fullness(seat) > 0.7;

    function addPaper(seat) {
      const { papers, job } = at(seat);
      if (papers.length < job.papers) papers.push(sheet());
    }

    /** Take the top sheet to give to someone. */
    const takePaper = (seat) => Boolean(at(seat).papers.pop());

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
      desk.papers = desk.papers.map(sheet);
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
        if (!working(desk.seat) || (desk.next -= dt * desk.mess) > 0) continue;
        desk.next = between(0.6, 1.4) * desk.job.pace;
        if (random() < 0.55) addPaper(desk.seat);
        else drop(desk);
      }
    }

    return {
      at, addPaper, takePaper, clearOut, fullness, congested, tidy, canSip, needsWashing, sip,
      takeCup, putCup, spill, update,
      freshCup: () => ({ left: FULL }),
      inRoom: (id) => [...desks.values()].filter((d) => d.room === id),
    };
  }

  globalThis.createDesks = createDesks;
}

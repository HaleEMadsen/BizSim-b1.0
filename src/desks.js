// What is lying about on each desk: a coffee cup that empties, and papers that pile up,
// get straightened and get filed. The fixed clutter that hints at someone's job is
// part of the room art instead.
{
  const MOST_PAPERS = { Legal: 6, Compliance: 4, Controller: 4, "Human Resources": 3 };
  const FULL = 3; // sips in a cup

  function createDesks(rooms, random = Math.random) {
    const between = (a, b) => a + random() * (b - a);
    const desks = new Map();
    const sheet = () => ({ dx: Math.round(between(-1, 1)), dy: Math.round(between(-1, 1)) });

    for (const [room, { seats }] of Object.entries(rooms))
      for (const seat of seats) {
        if (seat.person === null) continue;
        const most = seat.role === "receptionist" ? 0 : (MOST_PAPERS[seat.team] ?? 2);
        const papers = Array.from({ length: Math.round(random() * most * 0.8) }, sheet);
        const cup = random() < 0.5 ? { left: Math.floor(between(0, FULL + 1)), dx: 0 } : null;
        desks.set(seat, { room, seat, most, papers, cup, spill: 0 });
      }

    const at = (seat) => desks.get(seat);

    function addPaper(seat) {
      const desk = at(seat);
      if (desk.papers.length >= desk.most) desk.papers.shift();
      if (desk.most) desk.papers.push(sheet());
    }

    /** Move things about a little: nudge the cup, square up, add or file a sheet. */
    function tidy(seat) {
      const desk = at(seat);
      if (desk.cup) desk.cup.dx = Math.round(between(-1, 1));
      desk.papers = desk.papers.map(sheet);
      const roll = random();
      if (roll < 0.35) desk.papers.pop();
      else if (roll < 0.7 && desk.papers.length < desk.most) desk.papers.push(sheet());
    }

    const canSip = (seat) => at(seat)?.cup?.left > 0;
    const needsWashing = (seat) => at(seat)?.cup?.left === 0;

    function sip(seat) {
      at(seat).cup.left -= 1;
    }

    /** Pick the cup up off the desk, if there is one. */
    function takeCup(seat) {
      const { cup } = at(seat);
      at(seat).cup = null;
      return cup;
    }

    function putCup(seat, cup) {
      at(seat).cup = { ...cup, dx: 0 };
    }

    function spill(seat) {
      Object.assign(at(seat), { spill: 25 });
      at(seat).cup.left = 0;
    }

    function update(dt) {
      for (const desk of desks.values()) desk.spill = Math.max(0, desk.spill - dt);
    }

    return {
      at, addPaper, tidy, canSip, needsWashing, sip, takeCup, putCup, spill, update,
      freshCup: () => ({ left: FULL }),
      inRoom: (id) => [...desks.values()].filter((d) => d.room === id),
    };
  }

  globalThis.createDesks = createDesks;
}

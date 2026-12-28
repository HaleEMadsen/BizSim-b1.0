// The printers in Finance and in People & Legal. Everyone else has to walk over. One
// job runs at a time while the rest wait in line, and now and then the thing jams, runs
// out of paper or gets forty pages from somebody just before you.
{
  const PAGE = 1.7; // seconds to print one
  const GAP = 19; // pixels between people in line
  const PATIENCE = 28; // seconds in line before it shows
  const RELOAD = 60; // pages in a full drawer

  /** `office` is what staff.js lends us: its people and desks, and the ways to make them act. */
  function createPrinting({
    rooms, people, desks, random, between, pick, favour, off, atDesk, awayFrom, feel, lookAt, send, walkTo, towards,
    delivery, excused, most,
  }) {
    const printers = Object.entries(rooms).flatMap(([room, { uses }]) =>
      uses.filter((use) => use.kind === "printer").map((use) => newPrinter(room, use)),
    );
    let next = between(5, 15); // until somebody needs something printed
    let nextRush = between(200, 500); // until everybody does at once

    function newPrinter(room, use) {
      return {
        room, use, queue: [], spots: lineUp(room, use),
        printing: false, progress: 0, // of the page coming out
        sheets: 0, // in the tray
        paper: Math.round(between(10, RELOAD)),
        trouble: null, // "jam" or "empty"
        fixing: 0, // seconds until it is dealt with
        sound: null,
        takeSound() {
          const was = this.sound;
          this.sound = null;
          return was;
        },
      };
    }

    /** Where to stand: at the front, then in a line to whichever side has the room. */
    function lineUp(room, { at: [x, y] }) {
      const line = (side) => {
        const spots = [[x, y]];
        while (spots.length < 7) {
          const spot = [x + side * GAP * spots.length, y];
          if (!World.isFree(rooms[room], ...spot)) break;
          spots.push(spot);
        }
        return spots;
      };
      return [line(1), line(-1)].sort((a, b) => b.length - a.length)[0];
    }

    // ---- who prints what

    const heading = (printer) => people.filter((p) => p.plan.some((s) => s.print === printer)).length;

    /** Your own department's, if it has one that works. Otherwise the shorter line. */
    function choose(who) {
      const waiting = (printer) =>
        heading(printer) * 12 + (printer.trouble ? 30 : 0) + (printer.room === who.home.room ? 0 : 35) + between(0, 20);
      const cost = new Map(printers.map((printer) => [printer, waiting(printer)]));
      return [...printers].sort((a, b) => cost.get(a) - cost.get(b))[0];
    }

    const free = () => people.filter((p) => atDesk(p) && !p.talk && !p.nap && !p.chatting && !excused(p));

    function sendToPrinter(who) {
      const printer = choose(who);
      if (!printer || heading(printer) >= printer.spots.length) return false;
      // Mostly a page or two. Then there is always somebody with a report.
      const pages = random() < 0.12 ? Math.round(between(12, 24)) : Math.round(between(2, 6));
      send(who, { room: printer.room, print: printer, pages, thing: printer.use, stop: printer.use.at, waited: 0 });
      return true;
    }

    /** Accountants, lawyers and Human Resources get through the most paper. */
    const papery = (p) => ({ cfo: 2.2, hr: 2.2, sales: 1.1, coo: 0.8 })[p.home.room] ?? 0.5;

    function somebody() {
      const able = free().filter((p) => awayFrom(p.home.room) < most - 1);
      return able.length > 0 && sendToPrinter(favour(able, papery));
    }

    /** A deadline: several people want their copies now, though no department empties. */
    function rush() {
      let sent = 0;
      while (sent < 4) {
        const able = free().filter((p) => awayFrom(p.home.room) < most);
        if (!able.length) break;
        const who = favour(able, papery);
        who.hurry = random() < 0.4;
        if (!sendToPrinter(who)) break;
        sent++;
      }
      return sent > 1;
    }

    // ---- at the machine

    /** One person's turn at the printer, from joining the line to leaving with their pages. */
    function collect(who, step, dt, player) {
      const { print: printer } = step;
      if (!printer.queue.includes(who)) {
        // People join the line when they get near it, not when they set out.
        const [x, y] = printer.spots[Math.min(printer.queue.length, printer.spots.length - 1)];
        if (Math.hypot(who.x - x, who.y - y) > 45) {
          walkTo(who, step, [x, y], dt, player);
          return false;
        }
        printer.queue.push(who);
      }
      const place = printer.queue.indexOf(who);
      if (step.place !== place) Object.assign(step, { place, path: null, there: false });
      const spot = printer.spots[Math.min(place, printer.spots.length - 1)];
      if (!step.there) {
        step.there = walkTo(who, step, spot, dt, player);
        return false;
      }
      who.face = place ? towards(who, printer.use.area) : "up";
      if (place) wait(who, step, printer, dt);
      else if (run(printer, who, step, dt)) return leave(who, step, printer);
      return false;
    }

    function wait(who, step, printer, dt) {
      const before = step.waited;
      step.waited += dt;
      const limit = PATIENCE * (1 - off(who, "neuroticism") * 0.6);
      if (before < limit && step.waited >= limit) feel(who, "irritated");
      if (random() < dt * 0.12) lookAt(who, printer.queue[0], between(1, 2.5));
    }

    /** The front of the line. True once the whole job is out. */
    function run(printer, who, step, dt) {
      if (printer.trouble) {
        printer.printing = false;
        if ((printer.fixing -= dt) > 0) return false;
        if (printer.trouble === "empty") printer.paper = RELOAD;
        printer.trouble = null;
        feel(who, "happy", 3);
        return false;
      }
      if (!printer.printing) {
        printer.printing = true;
        printer.progress = 0;
        printer.sound = "print";
      }
      printer.progress += dt / PAGE;
      if (printer.progress < 1) return false;
      printer.printing = false;
      printer.sheets++;
      printer.paper--;
      step.pages--;
      if (step.pages <= 0) return true;
      if (printer.paper <= 0) goWrong(printer, who, "empty", between(8, 14));
      else if (random() < 0.008) goWrong(printer, who, "jam", between(14, 38));
      return false;
    }

    function goWrong(printer, who, trouble, seconds) {
      // Some people know which flap to open. Others press the button harder.
      Object.assign(printer, { trouble, fixing: seconds * (1 - off(who, "competence") * 0.4), sound: "jam" });
      feel(who, "irritated");
      who.hello = 1.4; // a word with the machine
      for (const p of printer.queue.slice(1)) lookAt(p, who, 2);
    }

    /** Pages in hand: back to the desk, or straight on to whoever they are for. */
    function leave(who, step, printer) {
      printer.queue.shift();
      const pages = Array.from({ length: Math.min(3, printer.sheets) }, () => desks.sheet(who.home.seat));
      printer.sheets = 0;
      who.pages = pages;
      who.carry = true;
      const errand = random() < 0.35 && delivery(who);
      if (!errand) return true;
      send(who, { ...errand, fresh: true });
      return false; // that is a new plan, not the end of this one
    }

    function update(dt) {
      for (const printer of printers) {
        // Anyone called away loses their place, and nobody mourns their pages.
        printer.queue = printer.queue.filter((p) => p.plan[0]?.print === printer);
        if (!printer.queue.length) printer.printing = false;
      }
      if ((next -= dt) <= 0) next = somebody() ? between(9, 22) : 3;
      if ((nextRush -= dt) <= 0) nextRush = rush() ? between(420, 800) : 10;
    }

    return { update, collect, at: (room) => printers.find((p) => p.room === room) ?? null, printers };
  }

  globalThis.createPrinting = createPrinting;
}

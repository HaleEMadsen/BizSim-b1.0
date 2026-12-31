// What the player overhears of the office: colleagues at the fridge, doors opening as people
// come and go, and the sound of a conversation across the room. It only watches the staff, and
// says what there is to hear; sound.js makes the noise.
{
  const FAR = 260; // beyond this many art pixels, nothing is heard
  const DOORS = 10; // seconds between doors, or a busy lobby never stops
  const APPLIANCES = ["coffee", "sink", "microwave", "fridge", "cabinet"];

  /** How something at `x`, `y` sounds from where the player is. */
  function from({ x, y }, player, loudest = 1) {
    const [dx, dy] = [x - player.x, y - player.y];
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / FAR);
    return { gain: loudest * near ** 1.5, pan: Math.max(-0.7, Math.min(0.7, dx / FAR)) };
  }

  /** Talk carries less than a door does: plain at the next desk, and a murmur across the room. */
  function nearby(at, player) {
    const { gain, pan } = from(at, player);
    return { gain: 1.05 * gain ** 1.25, pan };
  }

  /** `effect(name, place)` and `chatter(list)` are sound.js's. Call `update` every frame. */
  function createEarshot({ rooms, effect, chatter }) {
    let room = null;
    let quietFor = 0;
    let inside = new Set(); // who was in the room a moment ago
    let using = new Map(); // and the appliance that each of them was at

    function update(dt, player, staff) {
      const arrived = player.room !== room; // so everything here was going on already
      room = player.room;
      quietFor = arrived ? 3 : quietFor - dt; // the player has just come through a door too

      const here = staff.inRoom(room);
      const hear = (name, at, loudest) => {
        const place = from(at, player, loudest);
        if (place.gain > 0.02) effect(name, place);
        return place.gain > 0.02;
      };

      const now = new Set(here);
      if (!arrived && quietFor <= 0) {
        const came = here.find((p) => !inside.has(p));
        const left = came ? null : [...inside].find((p) => !now.has(p));
        // Those arriving stand at the door. Those who left are in the room it leads to.
        const exit = left && rooms[room].exits.find((e) => e.to === left.room);
        const door = came ?? (exit && { x: exit.arrive[0], y: exit.arrive[1] });
        if (door && hear("door", door, 0.4)) quietFor = DOORS;
      }
      inside = now;

      const at = new Map();
      for (const p of here) {
        const step = p.plan[0];
        const kind = step?.there && !p.moving && step.thing?.kind;
        if (!APPLIANCES.includes(kind)) continue;
        at.set(p, step.thing);
        if (!arrived && using.get(p) !== step.thing) hear(kind, p, 0.55);
      }
      using = at;

      chatter(here.filter((p) => p.bubble === "talk" && p !== player.partner)
        .map((p) => ({ id: p.who.id, low: p.who.sex === "man", ...nearby(p, player) }))
        .filter(({ gain }) => gain > 0.02));
    }

    return { update };
  }

  Object.assign(globalThis, { createEarshot });
}

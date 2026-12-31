// What the company makes of the player. Everyone has an opinion from -100 to 100, which
// nobody ever tells them, and a short memory of things seen, heard or said. Both travel:
// whoever gossips about colleagues gossips about the apprentice as well.
{
  // First impressions owe nothing to reason. Some people have one before you say a word.
  const HUNCHES = [
    ["you have the same walk as a cousin who still owes them money", -16],
    ["your star sign has never brought them any luck", -12],
    ["you started on a Monday, and nothing good starts on a Monday", -9],
    ["you look like someone who left them at a train station", -15],
    ["the lights flickered when you first came in", -11],
    ["they were promised your desk", -13],
    ["you look exactly like an old friend from school", 16],
    ["they found a coin on the day you arrived", 12],
    ["you have a trustworthy forehead", 10],
    ["you remind them of themselves, years ago", 15],
    ["the coffee machine was repaired in your first week", 9],
    ["you held a door for them on the first morning, and few people do", 14],
  ];
  const HAVE_ONE = 0.3; // how many people do
  const REMEMBERED = 10; // things about the player each person keeps in mind

  function createRepute(people, random, indiscretion) {
    const normal = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    const clamp = (value) => Math.max(-100, Math.min(100, value));
    const known = people.map(() => []); // what each has seen or heard: { text, from, hops }

    people.forEach(meet);
    function meet(p) {
      const [why, by] = random() < HAVE_ONE ? HUNCHES[Math.floor(random() * HUNCHES.length)] : [null, 0];
      p.hunch = why;
      // The CEO picked the apprentice, and would rather have been right.
      p.regard = Math.round(clamp(normal() * 5 + by + (p.job.rank === 4 ? 18 : 0)));
    }

    const think = (p, points) => (p.regard = clamp(p.regard + points));

    /** Someone learns something about the player, at first hand or `from` a colleague. Nobody forgets what is `grave`. `sting` is what it does to the opinion of whoever is told. */
    function learn(p, text, from = null, hops = 0, grave = false, sting = 0) {
      const mine = known[p.id];
      if (mine.some((fact) => fact.text === text)) return false;
      mine.push({ text, from, hops, grave, sting });
      if (mine.length > REMEMBERED) mine.splice(Math.max(0, mine.findIndex((fact) => !fact.grave)), 1);
      return true;
    }

    /** One colleague tells another something about the player. Returns what, or null. */
    function passOn(teller, listener) {
      // A newcomer is a safer subject than anyone who might hear of it.
      if (random() >= indiscretion(teller, listener) * 2) return null;
      const news = known[teller.id].filter(
        (fact) => fact.hops < 4 && !known[listener.id].some((heard) => heard.text === fact.text),
      );
      const fact = news.findLast((item) => item.grave) ?? news.at(-1);
      if (!fact) return null;
      learn(listener, fact.text, teller, fact.hops + 1, fact.grave, fact.sting);
      think(listener, fact.sting / (fact.hops + 1));
      // An opinion comes with it, though nobody takes on the whole of somebody else's.
      think(listener, (teller.regard - listener.regard) * (fact.grave ? 0.35 : 0.2));
      return fact;
    }

    /**
     * Complaints about things the player has said, which are kept for good:
     * { by, quote, gist, gravity, heard, status, buriedBy, outcome }. `heard` is everyone it
     * went up through, and `status` is "open", "buried" or "heard" by the CEO.
     */
    const cases = [];

    /** Somebody new has the desk. They know nothing of the player but what they are told. */
    function renew(p) {
      known[p.id].length = 0;
      meet(p);
    }

    return { renew, cases, learn, passOn, think, known: (p) => known[p.id] };
  }

  Object.assign(globalThis, { createRepute });
}

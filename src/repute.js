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

    for (const p of people) {
      const [why, by] = random() < HAVE_ONE ? HUNCHES[Math.floor(random() * HUNCHES.length)] : [null, 0];
      p.hunch = why;
      // The CEO picked the apprentice, and would rather have been right.
      p.regard = Math.round(clamp(normal() * 5 + by + (p.job.rank === 4 ? 18 : 0)));
    }

    const think = (p, points) => (p.regard = clamp(p.regard + points));

    /** Someone learns something about the player, at first hand or `from` a colleague. */
    function learn(p, text, from = null, hops = 0) {
      const mine = known[p.id];
      if (mine.some((fact) => fact.text === text)) return false;
      mine.push({ text, from, hops });
      if (mine.length > REMEMBERED) mine.shift();
      return true;
    }

    /** One colleague tells another something about the player. Returns what, or null. */
    function passOn(teller, listener) {
      // A newcomer is a safer subject than anyone who might hear of it.
      if (random() >= indiscretion(teller, listener) * 2) return null;
      const news = known[teller.id].filter(
        (fact) => fact.hops < 4 && !known[listener.id].some((heard) => heard.text === fact.text),
      );
      const fact = news.at(-1);
      if (!fact) return null;
      learn(listener, fact.text, teller, fact.hops + 1);
      // An opinion comes with it, though nobody takes on the whole of somebody else's.
      think(listener, (teller.regard - listener.regard) * 0.15);
      return fact;
    }

    return { learn, passOn, think, known: (p) => known[p.id] };
  }

  Object.assign(globalThis, { createRepute });
}

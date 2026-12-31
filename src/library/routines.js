// The things people do every day without noticing. `own` is how they'd say it, `seen` is how
// others would. `at` is the room (null for their own) and what they go to there, `every` is
// seconds between, and `stay` is how long. `weigh` says who's the type.
{
  const over = (value, from = 50) => Math.max(0.1, 1 + (value - from) / 35);
  globalThis.ROUTINES = [
    { id: "early", own: "you're first at the coffee machine, before anybody else is really here", seen: "is always first at the coffee machine", at: ["break", ["coffee"]], first: [1, 8], every: [260, 420], stay: [30, 60], weigh: ({ traits }) => over(traits.conscientiousness) * 1.3 },
    { id: "smoke", own: "you go and stand by the front door for a smoke", seen: "goes for a smoke by the front door", at: ["lobby", ["front-door"]], every: [170, 270], stay: [30, 50], puff: "smoke", weigh: ({ traits, age }) => over(100 - traits.conscientiousness) * (age === "young" ? 0.7 : 1.2) },
    { id: "fish", own: "you heat up last night's fish in the microwave, and people make faces, which you've never understood", seen: "microwaves fish", at: ["break", ["microwave"]], every: [280, 430], stay: [50, 80], puff: "gas", weigh: ({ traits }) => over(100 - traits.agreeableness) * 0.5 },
    { id: "plants", own: "you water the plants, because otherwise nobody would", seen: "waters the plants", at: [null, ["plant"]], every: [200, 320], stay: [15, 30], weigh: ({ traits }) => over(traits.agreeableness) },
    { id: "fridge", own: "you go and look in the fridge, as though something might have changed", seen: "goes to look in the fridge", at: ["break", ["fridge"]], every: [170, 260], stay: [10, 20], weigh: ({ traits }) => over(traits.neuroticism) },
    { id: "sofa", own: "you do the crossword on the sofa in the lobby", seen: "does the crossword on the lobby sofa", at: ["lobby", ["sofa"]], every: [280, 420], stay: [60, 110], weigh: ({ traits, age }) => over(traits.openness) * (age === "old" ? 1.8 : 0.7) },
    { id: "cups", own: "you wash everybody's cups, and mention it", seen: "washes everybody's cups", at: ["break", ["sink"]], every: [230, 340], stay: [25, 45], weigh: ({ traits }) => over(traits.conscientiousness) * 0.8 },
    { id: "calls", own: "you make your private calls in the storage closet", seen: "makes calls from the storage closet", at: ["storage", ["stores"]], every: [260, 400], stay: [30, 60], dept: "coo", weigh: ({ traits }) => over(traits.extraversion) },
    { id: "books", own: "you take the same book off the shelf, read a page and put it back", seen: "reads one page of the same book", at: [null, ["books"]], every: [210, 330], stay: [20, 40], weigh: ({ traits }) => over(traits.openness) * 0.9 },
  ];

  // Why a pattern breaks when it means nothing. `more` is for doing it twice as often.
  globalThis.BROKEN_ROUTINES = {
    skip: ["you're trying to give it up, for your health", "somebody made a joke about it, and it stung", "your back is bad and you'd rather sit", "you've got a cold and can't face it", "you're sleeping badly because of a neighbour's dog, and everything has slipped", "you simply got bored of it", "your dentist has forbidden you nearly everything"],
    more: ["you're putting off a dull job", "you're sleeping badly, that's all", "it's the only quiet minute of the day", "you've a bet on with somebody, and won't say what", "it has been a slow month"],
    real: "there's something on your mind that you don't care to talk about",
  };
}

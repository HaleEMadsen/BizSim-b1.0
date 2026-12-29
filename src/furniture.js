// What the player can use besides the pages in boards.js, and what happens. Only seats,
// a few curiosities and appliances that take a moment are listed; everything else is
// scenery (staff may still fiddle with it). `seconds` makes something take time before `say` runs.
{
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const SIT = ["Comfortable. Suspiciously so.", "You take a seat.", "Ah. Leather."];

  globalThis.FURNITURE = {
    sofa: { say: () => pick(SIT) },
    chair: { say: () => pick(SIT) },
    stool: { say: () => "The stool discourages long breaks. Clever." },
    "my-desk": { say: () => "Your desk. The inbox is empty. Savour it." },
    "spare-desk": { say: () => "Nobody works here. Yet, or any more?" },
    coffee: { seconds: 5, say: () => "Hot, black and free. The best benefit on offer.", mug: true },
    microwave: { seconds: 6, say: () => "Lunch is hot in the middle and frozen at the edges." },
    stores: { say: () => "Paper, toner and nine hundred branded stress balls." },
    archive: { say: () => "Every box says URGENT. The newest is from years ago." },
    gong: { seconds: 1, say: () => "It hums. Nobody looks up. You have not closed a deal." },
    portrait: { say: () => "The previous CEO. Nobody mentions the previous CEO." },
    printer: {
      seconds: 5,
      say: (printer) =>
        printer?.trouble
          ? pick(["PC LOAD LETTER. Nobody has ever known what it means.", "It has jammed. You step back and look innocent."])
          : pick(["Forty copies of somebody else\u2019s expense report.", "A test page. It passed. You didn\u2019t need one."]),
    },
    sink: { seconds: 4, say: () => "Clean hands. Useful before signing anything." },
  };

  const q = (text) => `\u201c${text}\u201d`;
  const lines = (...list) => list.map(q);
  const RUNNING = [
    lines("Careful, dear. The floors are polished.", "Goodness. Everything all right?"),
    lines("Walk, please. Nothing here is that urgent.", "Where\u2019s the fire? Other than the fireplace.", "This is an office, not a steeplechase."),
    lines("Slow down. I won\u2019t ask again.", "Do you mind? Some of us are concentrating."),
    lines("Stop RUNNING!", "Are you out of your mind? People are working!", "One more lap and I\u2019m calling HR."),
  ];
  // What "excuse me" gets you, by temper where it makes a difference.
  const FORGIVEN = lines("No harm done.", "Quite all right. I have another foot.", "Think nothing of it.", "My fault for existing in a corridor.");
  // For standing on top of somebody rather than walking into them.
  const FORGIVEN_CLOSE = lines("Thank you. I appreciate that.", "All right. Just mind how close you get.", "Apology accepted. From there, please.");
  const UNFORGIVEN_CLOSE = lines("Don\u2019t be sorry. Be further away.", "Sorry is a word. Distance is a distance.", "You can apologise from over there.");
  const UNFORGIVEN = [
    lines("It\u2019s all right. I expect."),
    lines("Mind where you\u2019re going.", "Hm. Do look up now and then."),
    lines("You have eyes. Use them.", "\u2018Excuse me\u2019 goes before, not after."),
    lines("Sorry doesn\u2019t un-spill my coffee!", "Do you walk into everyone, or am I special?"),
  ];
  const APPEASED = lines("Oh, well. Since you ask so nicely.", "Not at all, not at all. Take your time.", "Manners! I\u2019d forgotten what they sound like. Carry on.");
  const UNMOVED = [
    [],
    lines("You\u2019re excused. Off you go, then.", "Polite. But you\u2019re still here."),
    lines("I don\u2019t want manners, I want you elsewhere.", "Excuse you? From what, exactly?"),
    lines("NO. You are not excused.", "Oh, now it has manners! Move!"),
  ];
  const ATTENTION = [
    lines("Yes, dear? How can I help?", "Oh, hello. Do go on."),
    lines("Yes? What can I do for you?", "Mm? Go on.", "I have a minute. One."),
    lines("What is it? I\u2019m in the middle of something.", "Make it quick."),
    lines("WHAT?", "Every time I sit down. Every single time."),
  ];

  // What the player notices when they hold up a meeting.
  const INTERRUPTING = {
    entered: [
      "The talking stops. Every head turns to you.",
      "Silence. Somebody straightens their papers.",
      "This is not your meeting. Everyone here knows it.",
      "A sentence dies halfway through. You killed it.",
    ],
    stayed: [
      "You are still here. So is the silence.",
      "Somebody coughs, and looks at the door, and then at you.",
      "They have started spelling words out so that you won\u2019t follow.",
      "Nobody has offered you a chair. This is on purpose.",
    ],
    spoke: [
      "The whole room waits for you to finish.",
      "Whoever was speaking has lost their place.",
      "A dozen people now know the sound of your voice, and wish they didn\u2019t.",
      "Someone writes something down. It is probably your name.",
    ],
  };

  // What is said about standing around is in remarks.js.
  globalThis.LINES = {
    apology: ({ forgiven, temper, crowding }) =>
      crowding ? pick(forgiven ? FORGIVEN_CLOSE : UNFORGIVEN_CLOSE) : pick(forgiven ? FORGIVEN : UNFORGIVEN[temper]),
    appeased: () => pick(APPEASED),
    unmoved: ({ temper }) => pick(UNMOVED[temper]),
    attention: ({ temper }) => pick(ATTENTION[temper]),
    interrupting: (how) => pick(INTERRUPTING[how]),
    running: ({ temper }) => pick(RUNNING[temper]),
    hovering: () =>
      pick([
        "\u201cOh. Er. Never mind. Another time.\u201d",
        "\u201cYou didn\u2019t hear anything about... no? Forget I asked.\u201d",
        "\u201cI was going to say something. Not here, though.\u201d",
        "\u201cHave you got a minute? No, you look busy.\u201d",
      ]),
  };
}

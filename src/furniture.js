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
  // Someone has noticed you hanging about. First by temper, from kindly to furious, then
  // by how many times they have had to say it.
  const LOITERING = [
    [
      lines("Hello! Are you finding everything all right?", "Can I point you somewhere, dear?", "Lost? It took me a month."),
      lines("Still with us? Do shout if you need anything.", "No rush. Though you might try a chair."),
      lines("I don\u2019t mean to fuss, but you are rather in the way.", "Perhaps there\u2019s something you ought to be doing?"),
      lines("I\u2019m sorry, I really must ask you to move along.", "I do hate to be firm. Please."),
    ],
    [
      lines("Can I help you with something?", "Are you lost? People get lost.", "Waiting for somebody?"),
      lines("You\u2019re still here. Any particular reason?", "Some of us are paid to look busy. You could try it.", "You\u2019re making the interns nervous. We don\u2019t have interns."),
      lines("Sit, work or leave. Pick one.", "I have a job. I\u2019d like to go back to it.", "You are not furniture. Move."),
      lines("I can stand here all day too, you know.", "This will go further. Probably at length."),
    ],
    [
      lines("Do you need something, or is this it?", "You\u2019re hovering. I dislike hovering.", "Is this your desk? No? Well, then."),
      lines("I asked you a question. Twice, now.", "Honestly, have you nothing to do?", "You\u2019re putting me off my work."),
      lines("I am losing my patience, and there wasn\u2019t much.", "Move. I shan\u2019t say please again.", "What part of this looks like a waiting room?"),
      lines("Right. I know exactly who to tell about this.", "You are making this very unpleasant for both of us."),
    ],
    [
      lines("What are you doing? No, really. What is it that you do?", "You\u2019re breathing on my deadline.", "Can you stand somewhere else? Anywhere else?"),
      lines("Still here. Unbelievable.", "Do you have any idea how irritating this is?", "I can feel you looking at my screen. Stop it."),
      lines("Go. Away.", "I have had four coffees and no sleep. Do not test me.", "They pay you for this? They pay YOU for THIS?"),
      lines("That\u2019s it. I\u2019m writing this down. With the time.", "I will remember this at your review. Oh, I will remember it."),
    ],
  ];
  // Supervisors who have been fetched to deal with you, by rank: once civilly, once not.
  const SCOLDING = {
    2: [
      lines("My team tells me you\u2019ve taken root. Is there a reason?", "I was told there was a problem. You appear to be it.", "I\u2019d like my people working, not watching you stand there."),
      lines("I was in the middle of something. Now I\u2019m in the middle of this.", "You\u2019ve been asked nicely by someone nicer than me.", "Get out of my team\u2019s way. Now."),
    ],
    3: [
      lines("I run this department. I don\u2019t usually do this part.", "Two people have now stopped work over you. That is a cost.", "The CEO chose you. I am trying to see why."),
      lines("Do you know what my time costs? You\u2019re spending it.", "I came out of my chair for this. I do not come out of my chair.", "Leave my department before I find you a form to fill in."),
    ],
    4: [
      lines("I hired you to learn the business, not to block it.", "Three layers of management, and here I am. Impressive, in its way.", "Walk with purpose. If you have none, pretend. I did, for years."),
      lines("I left my office for this. Think about that.", "My apprentice. Standing. In the way. Of my company.", "Find something to do, or I\u2019ll find someone who can."),
    ],
  };
  const RUNNING = [
    lines("Careful, dear. The floors are polished.", "Goodness. Everything all right?"),
    lines("Walk, please. Nothing here is that urgent.", "Where\u2019s the fire? Other than the fireplace.", "This is an office, not a steeplechase."),
    lines("Slow down. I won\u2019t ask again.", "Do you mind? Some of us are concentrating."),
    lines("Stop RUNNING!", "Are you out of your mind? People are working!", "One more lap and I\u2019m calling HR."),
  ];
  const FETCHING = [
    (boss) => `I\u2019m terribly sorry, but I shall have to mention this to the ${boss}.`,
    (boss) => `Wait there. I\u2019m getting the ${boss}.`,
    (boss) => `Fine. You can explain it to the ${boss}.`,
    (boss) => `I am getting the ${boss}! Right now! Don\u2019t you move!`,
  ];

  // What "excuse me" gets you, by temper where it makes a difference.
  const FORGIVEN = lines("No harm done.", "Quite all right. I have another foot.", "Think nothing of it.", "My fault for existing in a corridor.");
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

  globalThis.LINES = {
    apology: ({ forgiven, temper }) => pick(forgiven ? FORGIVEN : UNFORGIVEN[temper]),
    appeased: () => pick(APPEASED),
    unmoved: ({ temper }) => pick(UNMOVED[temper]),
    attention: ({ temper }) => pick(ATTENTION[temper]),
    interrupting: () =>
      pick([
        "The talking stops. Every head turns to you.",
        "Silence. Somebody straightens their papers.",
        "This is not your meeting. Everyone here knows it.",
      ]),
    loitering: ({ tier, temper }) => pick(LOITERING[temper][tier]),
    scolding: ({ rank, temper, title }) => `${title}: ${pick(SCOLDING[rank][temper > 1 ? 1 : 0])}`,
    fetching: ({ temper, title }) => q(FETCHING[temper](title)),
    running: ({ temper }) => pick(RUNNING[temper]),
    satisfied: () =>
      pick(["\u201cThere. Was that so hard?\u201d", "\u201cMuch better. Carry on.\u201d", "\u201cSplendid. Good day.\u201d"]),
    hovering: () =>
      pick([
        "\u201cOh. Er. Never mind. Another time.\u201d",
        "\u201cYou didn\u2019t hear anything about... no? Forget I asked.\u201d",
        "\u201cI was going to say something. Not here, though.\u201d",
        "\u201cHave you got a minute? No, you look busy.\u201d",
      ]),
  };
}

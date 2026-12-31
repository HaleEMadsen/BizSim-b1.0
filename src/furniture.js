// What the player can use besides the pages in boards.js, and what happens. Only seats,
// a few jokes and appliances that take a moment are listed; the things that repay a closer look
// are in curios.js, and everything else is
// scenery (staff may still fiddle with it). `seconds` makes something take time before `say` runs.
{
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const SIT = ["Comfortable. Suspiciously so.", "You take a seat.", "Ah. Leather."];

  globalThis.FURNITURE = {
    sofa: { say: () => pick(SIT) },
    chair: { say: () => pick(SIT) },
    bench: { say: () => pick(["Fresh air. It's free, so nobody has put it in the budget.", "Slightly damp. You've committed now.", "From here the company looks like a building."]) },
    "front-door": { say: () => "The way out. It's open, and that's what makes staying a decision." },
    muster: { say: () => "FIRE ASSEMBLY POINT. Somebody has added, in pencil: \u201cand gossip\u201d." },
    stool: { say: () => "The stool discourages long breaks. Clever." },
    "first-frame": { say: ({ title }) => `Your first piece of work that anybody praised: "${title}". Framed at your own expense.` },
    "my-desk": { say: () => "Your desk. The inbox is empty. Savour it." },
    "spare-desk": { say: () => "Nobody works here. Yet, or any more?" },
    coffee: { seconds: 5, say: () => "Hot, black and free. The best benefit on offer.", mug: true },
    fridge: { seconds: 3, say: () => "Eleven yoghurts, all labelled. One label is a threat." },
    microwave: { seconds: 6, say: () => "Lunch is hot in the middle and frozen at the edges." },
    stores: { say: () => "Paper, toner and nine hundred branded stress balls." },
    archive: { say: () => "Every box says URGENT. The newest is from years ago." },
    gong: { seconds: 1, say: () => "It hums. Nobody looks up. You have not closed a deal." },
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
  // What an apology gets you, by temper where it makes a difference.
  const FORGIVEN = lines("No harm done.", "Quite all right. I have another foot.", "Think nothing of it.", "My fault for existing in a corridor.");
  // For breaking in on somebody, holding up a meeting, or keeping somebody waiting.
  const FORGIVEN_BY = {
    interrupted: lines("All right. Now, what was it?", "No harm done. Give me a moment and I\u2019m yours.", "Thank you. Most people don\u2019t bother to say it."),
    meeting: lines("Fine. Shut the door on your way out.", "Noted. We\u2019ll carry on, then.", "It happens. Once."),
    waiting: lines("It\u2019s fine. I had nothing to do but age.", "All right. I\u2019ll catch them later.", "Decent of you to notice."),
  };
  const UNFORGIVEN_BY = {
    interrupted: lines("You could see that I was talking.", "And yet here you still are.", "Say it before, not after."),
    meeting: lines("There are twelve people in this room. Were you sorry before you opened the door?", "Out, please.", "We\u2019d nearly got somewhere, too."),
    waiting: lines("I stood there like a hat stand.", "My time costs the same as yours. More, in fact.", "You saw me. I know that you saw me."),
  };
  const WORN_OUT = lines("You say that a great deal.", "Sorry again? You should have it printed.", "It was charming the first time.");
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
  // "Pardon me" to somebody who has nothing to forgive.
  const PARDON = {
    busy: [
      lines("Of course. What is it?", "Not at all. I can spare a moment."),
      lines("Thank you for asking. Quickly, then.", "You have manners. You also have one minute."),
      lines("Fine. But make it short.", "What? Yes. All right. Go."),
    ],
    idle: [
      lines("Whatever for, dear?", "You haven\u2019t done anything. Have you?"),
      lines("For what?", "Pardoned. For what, though?"),
      lines("What have you done?", "Why? What\u2019s happened?"),
    ],
    again: Array(3).fill(lines("Stop apologising. It\u2019s making me nervous.", "If you beg my pardon once more, I\u2019ll start to think I should withhold it.")),
  };
  const CUT_IN = {
    senior: ["Sorry, I have to take this. {name} doesn\u2019t wait.", "That\u2019s {name}. We\u2019ll finish this another time.", "Hold that thought. {name} needs me."],
    urgent: ["Something\u2019s come up. Excuse me.", "Sorry. {name} says that it can\u2019t wait."],
  };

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
    // What you said, and what came of it.
    apology: ({ forgiven, temper, by, worn }) => {
      const said = { crowding: "Sorry. I\u2019ll give you some room.", interrupted: "Pardon me. I didn\u2019t mean to barge in.", meeting: "Forgive me, everyone.", waiting: "I\u2019m sorry that I kept you standing there." }[by] ?? "Pardon me. That was my fault.";
      const kind = by === "crowding" ? (forgiven ? FORGIVEN_CLOSE : UNFORGIVEN_CLOSE) : (forgiven ? FORGIVEN_BY : UNFORGIVEN_BY)[by] ?? (forgiven ? FORGIVEN : UNFORGIVEN[temper]);
      return `You: ${q(said)}\n${pick(!forgiven && worn ? WORN_OUT : kind)}`;
    },
    pardon: ({ how, temper }) => `You: ${q("Pardon me.")}\n${pick(PARDON[how][temper])}${how === "busy" ? "\nThey\u2019re listening. Press C to talk." : ""}`,
    overture: ({ name, line }) => `${name}: ${q(line)}\nPress C to answer, or E to excuse yourself.`,
    declined: ({ name, line }) => `You: ${q("I\u2019d like to, but I\u2019m in the middle of something.")}\n${name}: ${q(line)}`,
    queueing: ({ who, friend }) => `${who.name} is waiting for a word with ${friend.first}, and has started looking at the clock.`,
    birthday: ({ who }) => pick([`There's cake in the break room. It's ${who.first}'s birthday.`, `Somebody is singing in the break room, badly. It's ${who.first}'s birthday.`, `A cake goes past, with ${who.first}'s name on it. It's nearly spelt right.`]),
    holiday: () => pick(["The holiday party has started in the break room. Somebody has brought a hat.", "There's music in the break room, and a bowl of something red. It's the holiday party."]),
    "gave-up": ({ who }) => `${who.name} gives up waiting and walks off.`,
    cutIn: ({ who, urgent }) => pick(CUT_IN[urgent ? "urgent" : "senior"]).replace("{name}", who.first),
    appeased: () => pick(APPEASED),
    unmoved: ({ temper }) => pick(UNMOVED[temper]),
    interrupting: (how) => pick(INTERRUPTING[how]),
    running: ({ temper }) => pick(RUNNING[temper]),
    // The fire alarm, and being counted on the grass.
    alarm: (outside) => (outside ? "The fire alarm. You\u2019re in the yard already, which is either luck or experience." : "The fire alarm! Leave everything. Go through the lobby and out by the front door, into the yard. Hold Shift to run."),
    alarmed: (phase) => (phase === "back" ? "Everybody\u2019s on the way back in. Give them a minute." : pick(["Not now. The bell\u2019s going.", "\u201cOutside! We can talk outside!\u201d", "\u201cIs it a drill? It\u2019s a drill. Is it a drill?\u201d"])),
    counted: (how, { who, seconds, all }) => ({
      quick: `${who.name} ticks you off the list first. \u201c${Math.round(seconds)} seconds. Remember this one, everybody.\u201d Everyone\u2019s out after ${all}.`,
      fine: `${who.name} counts twice and gets the same number both times. You took ${Math.round(seconds)} seconds, and everybody was out after ${all}.`,
      last: `${who.name}: \u201cAnd there\u2019s our last one.\u201d Everybody\u2019s looking at you. ${Math.round(seconds)} seconds.`,
      missing: `Through the window you can hear ${who.name} read out your name. Then again. Then a third time, more slowly, as one does for the relatives.`,
    })[how],
    sight: {
      pigeon: "There\u2019s a pigeon in here. It\u2019s walking about as if it had been asked to look into something.",
      dog: "There\u2019s a dog in the lobby. It looks up at you, decides that you aren\u2019t the one it\u2019s waiting for, and looks at the door again.",
      plants: "Plants. Everywhere. Somebody\u2019s voice comes from behind the third row: \u201cHello?\u201d",
      dark: "The lights go out. Somewhere, somebody says \u201cooh\u201d.",
    },
    hovering: () =>
      pick([
        "\u201cOh. Er. Never mind. Another time.\u201d",
        "\u201cYou didn\u2019t hear anything about... no? Forget I asked.\u201d",
        "\u201cI was going to say something. Not here, though.\u201d",
        "\u201cHave you got a minute? No, you look busy.\u201d",
      ]),
  };
}

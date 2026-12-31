// Trouble. Four kinds of it:
// MOMENTS   something odd that happens to the player, and what may be said about it later
// SIDES     two people, two stories, and somebody who knows
// PRESSURE  a senior who would like a number tidied
// AFTER     what to do when a chair is suddenly empty
// In the words, `p` is the person concerned, `o` the other one and `w` somebody nearby.
{
  const low = (value, from) => Math.max(0.05, (from - value) / 50);
  const high = (value, from) => Math.max(0.05, (value - from) / 50);
  const touchy = (p) => high(p.traits.neuroticism, 45) * low(p.traits.agreeableness, 75) * (0.4 + low(p.traits.integrity, 80));
  const slippery = (p) => low(p.traits.integrity, 72) ** 1.8;

  /**
   * `lines` are what they say to you, and `seen` is what happened. `quiet` is said when nothing
   * comes of it. `charge` is what counsel reads out, months later. `point` is counsel's awkward
   * question. All of it is false or twisted, and the player was there.
   */
  globalThis.MOMENTS = [
    { id: "behind-me", title: "What you've been saying", place: "the corridor", who: touchy,
      seen: ({ p }) => `${p.first} stepped in front of you on the way to the printer, and kept their voice low.`,
      lines: () => ["I know what you've been saying about me upstairs.", "Don't look surprised. People tell me things. I'd be very careful, if I were you."],
      quiet: ({ p }) => `${p.first} never mentioned it again.`,
      charge: ({ p }) => `${p.name} says that for some months you've been running them down to the CEO, so as to get them moved. They call it a campaign. They say that they confronted you about it, and that you laughed.`,
      point: () => "They say that you laughed. Did you? And have you ever discussed them with the CEO at all?" },
    { id: "milk", title: "The fridge door", place: "the break room", who: touchy,
      seen: ({ p }) => `You reached past ${p.first} for the milk. Your sleeve touched theirs. The room went quiet.`,
      lines: () => ["Don't touch me.", "I said, don't touch me. Everybody saw that."],
      quiet: ({ p }) => `Nobody spoke of it again, and ${p.first} now keeps their own milk.`,
      charge: ({ p }) => `${p.name} says that you put a hand on them in the break room, that it wasn't the first time, and that they told you to stop.`,
      point: () => "They say it wasn't the first time. Is there any other occasion that you think they could mean?" },
    { id: "my-idea", title: "Whose idea it was", place: "the kitchen end of the corridor", who: (p) => touchy(p) * (p.job.rank < 3 ? 1 : 0.3),
      seen: ({ p }) => `${p.first} had a printout of something you'd written for the CEO. You've no idea how they got it.`,
      lines: () => ["Page two. That's mine. I said that to you in October.", "I'll be keeping this, by the way."],
      quiet: ({ p }) => `It turned out that ${p.first} had been thinking of somebody else. They didn't say sorry.`,
      charge: ({ p }) => `${p.name} says that you've been passing off their work as your own in papers to the CEO. They've got a printout, and they've underlined it.`,
      point: () => "Did you ever talk to them about that subject before you wrote it? Even in passing?" },
    { id: "late-calls", title: "A favour, out of hours", place: "the stairs", who: (p) => touchy(p) * (p.age === "young" ? 0.7 : 1),
      seen: ({ p }) => `${p.first} asked you to put in a good word about their pay, and stood rather close while they did. You said that it wasn't yours to do.`,
      lines: () => ["So that's a no. After everything I've done for you.", "Fine. I'll remember it."],
      quiet: ({ p }) => `${p.first} got the pay rise anyway, by asking the right person.`,
      charge: ({ p }) => `${p.name} says that you offered to help with their pay in return for favours, and turned on them when they said no. That's their word, "favours". I've asked them what they mean by it.`,
      point: () => "Who raised the subject of their pay? You or them? And why would they tell it the other way round?" },
    { id: "square-it", title: "I'll square it with Legal", place: "the door of the sales floor", scandal: true, who: (p) => (p.job.dept === "sales" && p.job.rank >= 2 ? 3 : 0) * (0.3 + slippery(p)),
      seen: ({ p }) => `${p.first} asked you to tell a customer that they could leave with thirty days' notice. The contract says ninety.`,
      lines: () => ["Just tell them yes. I'll square it with Legal this afternoon.", "Don't write it up, it only slows things down. We're all on the same side."],
      quiet: ({ p }) => `${p.first} did square it with Legal. For once.`,
      charge: ({ p }) => `A customer has left on thirty days' notice and refuses to pay for the other sixty. They say that you told them they could. ${p.name} says that nobody ever gave you leave to.`,
      point: ({ p }) => `Did ${p.first} tell you to say it? In those words? And what did you do when they told you not to write it down?` },
    { id: "backups", title: "No need to bother anyone", place: "the server room door", scandal: true, who: (p) => (p.job.dept === "coo" ? 1 : 0) * (0.2 + slippery(p)) * (p.job.rank >= 2 ? 2 : 1),
      seen: ({ p }) => `${p.first} was coming out of the server room, looking as if they hadn't slept.`,
      lines: () => ["The backups haven't run since the ninth. I'm on it.", "No need to bother the CEO. It'll be fixed by Friday, and then it never happened."],
      quiet: () => "It was fixed by Friday, and then it never happened.",
      charge: ({ p }) => `We lost four days of customer data last week, because there were no backups. ${p.name} says that you knew a month ago and told nobody.`,
      point: () => "You did know, then. What did you do with it? Whom did you tell, and when?" },
    { id: "the-list", title: "My laptop's died", place: "your desk", scandal: true, who: (p) => (["sales", "cfo"].includes(p.job.dept) && p.job.rank < 3 ? 1 : 0) * (0.2 + slippery(p)),
      seen: ({ p }) => `${p.first} wanted the customer list sent to a private address, because their laptop had died. You told them to ask Engineering instead.`,
      lines: () => ["It's one spreadsheet. It isn't the crown jewels.", "Forget it. I'll get it another way."],
      quiet: ({ p }) => `${p.first}'s laptop really had died. Engineering held a small funeral.`,
      charge: ({ p }) => `Our customer list has turned up at a competitor. ${p.name} says that the only other person who handled it was you, and that you'd offered to send it out.`,
      point: () => "When they asked you for that list, did you tell anybody? It looks odd that you didn't. Or did you?" },
    { id: "sign-here", title: "Just an initial", place: "the lobby", scandal: true, who: (p) => (p.job.rank < 4 && ["lobby", "cfo", "hr"].includes(p.job.dept) ? 1 : 0) * (0.2 + slippery(p)),
      seen: ({ p }) => `${p.first} held out an invoice for a consultant you'd never heard of, and a pen. You didn't sign it.`,
      lines: () => ["The CEO's fine with it. It just needs an initial, and they're travelling.", "Somebody will sign it. You're not being asked to think."],
      quiet: () => "The consultant existed, and had even done some consulting.",
      charge: ({ p }) => `The auditors have found an invoice from a consultant who doesn't exist. ${p.name} says that you approved it out loud, and that they paid it on your word.`,
      point: () => "So you saw the invoice, and you thought it was wrong. Did you say so to anybody who could have stopped it?" },
  ];

  // What a good account sounds like, when counsel is asking.
  globalThis.COUNSEL_LOOKS = ["what happened, in order|first|then|after|before|when", "what was actually said|said|told|asked|answered|words", "what they did next|I (told|wrote|asked|left|said|went|declined|refused)", "what they don't know|don't know|can't remember|not sure|I didn't see|couldn't say", "no insults and no guesses at motives|only|what I saw|I can't speak for"];

  /**
   * Two people and two stories. `truths` are [who was right, how likely, what had really
   * happened]: "a" for the one who complained, "b" for the other, "both" or "neither".
   */
  const OPEN = "Tell both that it can't be settled, set the same written rules for each, and keep them apart for now";
  globalThis.SIDES = [
    { id: "meeting-room", title: "What was said in the small meeting room", a: (p) => 0.3 + high(p.traits.neuroticism, 40), b: (p) => 0.3 + low(p.traits.agreeableness, 65),
      brief: ({ a, b }) => `${a.name} says that ${b.name} shouted at them in the small meeting room, with the door shut, and called them a word that I won't put in an email. ${b.name} says that there was no shouting and no word. It was, I'm told, "a robust conversation about deadlines".\n\nOne of them is lying to me, or both are telling me the truth. Go and talk to them, and to whoever was nearby. Then tell me what to do. I'd rather have a fair answer than a quick one.`,
      saysA: "They leaned over the table. I could see their teeth. And then the word. I haven't slept properly since.", saysB: "I said that the work was late, because it was late. If that's shouting, I don't know what I'm paid for.",
      nearby: "I heard voices. Raised, yes. I couldn't tell you whose. There's a wall.",
      truths: [["a", 0.4, "It happened as they said, word and all. I was in the next room, and I ought to have told you."], ["b", 0.25, "There wasn't any word. I had the door open a crack. They were told off for being late, and they couldn't bear it."], ["both", 0.35, "They both shouted. The word was said, but it was said about the printer."]] },
    { id: "petty-cash", title: "Two hundred dollars", a: (p) => (["cfo", "hr", "lobby"].includes(p.job.dept) ? 1 : 0.1), b: (p) => (p.job.rank === 1 ? 1 : 0.2) * (0.4 + low(p.traits.conscientiousness, 65)),
      brief: ({ a, b }) => `Two hundred dollars has gone from the petty cash. ${a.name} says that ${b.name} was the last to have the key, and "has been short lately". ${b.name} says that the key hangs on a hook where a child could reach it, and that ${a.name} has never liked them.\n\nIt's not the two hundred dollars. It's that by Friday everybody will have decided. Find out what you can, and tell me what I do.`,
      saysA: "I don't accuse anyone. I only say who had the key. And who asked me for an advance in the spring.", saysB: "I had the key for five minutes, for stamps. Ask them who else has had it. Go on. They won't like that question.",
      nearby: "The key? I've used it. Everybody's used it. I thought that was the system.",
      truths: [["b", 0.45, "It was never stolen. It went on a leaving present, and the receipt was in the wrong folder. I found it, and I was told not to make a fuss."], ["a", 0.3, "They took it. They put it back in August, in twenties, when nobody was looking. I was looking."], ["neither", 0.25, "It was somebody else altogether. They've left. I promised that I wouldn't say until they had."]] },
    { id: "deleted-file", title: "The file that deleted itself", a: (p) => 0.3 + high(p.traits.conscientiousness, 45), b: (p) => 0.3 + low(p.traits.integrity, 65),
      brief: ({ a, b }) => `Three weeks of ${a.name}'s work vanished on the night before it was due. ${a.name} says that ${b.name} deleted it. ${b.name} says that they opened the folder to look for something else, and that ${a.name} never backs anything up and needed somebody to blame.\n\nThe log says that ${b.first}'s account opened the folder. It doesn't say what they did there. What would you have me do?`,
      saysA: "They were in that folder at nine at night. Who looks for something else at nine at night?", saysB: "Yes, I opened it. I'd do it again. I never pressed delete. Look at how that folder's kept, it's a landfill.",
      nearby: "The clean-up script runs at night. It isn't supposed to touch that folder. It isn't supposed to do a lot of things.",
      truths: [["b", 0.45, "It was the clean-up script. I wrote it. I worked it out two days later, and by then everybody was so angry that I said nothing."], ["a", 0.35, "They did it. They told me so at the bar, as if it were funny."], ["neither", 0.2, "They'd saved it under another name themselves. It's still there. They found it in the autumn, and told nobody but me."]] },
    { id: "friday-drinks", title: "A remark at the Friday drinks", serious: true, a: (p) => (p.age === "old" ? 0.2 : 1), b: (p) => (p.job.rank >= 2 ? 1 : 0.4) * (0.3 + low(p.traits.conscientiousness, 65)),
      brief: ({ a, b }) => `${a.name} has made a formal complaint. At the Friday drinks ${b.name} is supposed to have told them that their career would go faster "if they were friendlier". ${b.name} says that they were giving advice about networking, that they'd had two beers, and that they're horrified.\n\n${b.first} is ${b.job.title}, and people will be watching what I do. Speak to both of them, and to whoever was standing there. Carefully. Then advise me.`,
      saysA: "It wasn't the words so much as the hand on the back of my chair. I know what advice sounds like. That wasn't it.", saysB: "I said that people should know their name. That's what I tell everyone. I've gone over it a hundred times, and I feel sick.",
      nearby: "I was there. I heard \u201cfriendlier\u201d. I didn't see a hand, but I wasn't looking for one.",
      truths: [["a", 0.5, "It was meant as it sounded. I've had the same speech, two years ago. I didn't report it, and I should have."], ["b", 0.2, "I was closer than I admitted. It was about networking. It was clumsy, and it was nothing else."], ["both", 0.3, "I don't think that either of them is lying. They'd had more than two, both of them, and it came out worse than it was meant and landed worse than it came out."]] },
    { id: "references", title: "The degree that nobody can find", a: (p) => 0.2 + high(p.traits.gossip, 40), b: (p) => (p.job.rank < 4 ? 1 : 0) * (0.3 + low(p.traits.integrity, 70)),
      brief: ({ a, b }) => `${a.name} tells me that ${b.name} never got the degree on their application. ${b.name} says that the college merged, the records were lost, and ${a.name} wants their job.\n\nBoth of those things can be true, which is what I dislike about it. The work itself has been good. Ask around. What do I do?`,
      saysA: "I rang the college. As a concerned colleague. They've never heard of them.", saysB: "It merged with another one in 2003. I've got the letter somewhere. Ask yourself why anybody would ring up about it.",
      nearby: "The college did merge. I looked it up. That doesn't mean that they were at it.",
      truths: [["a", 0.45, "There's no degree. They left in the second year, when their father was ill. They told me at Christmas, and they've been waiting to be found out ever since."], ["b", 0.55, "The letter exists. I've seen it. It fell behind a cabinet, and they were too proud to ask for a copy."]] },
    { id: "favourites", title: "Who gets the good accounts", a: (p) => (p.job.rank === 1 ? 1 : 0.2), b: (p) => (p.job.rank === 2 ? 1 : 0.05),
      brief: ({ a, b }) => `${a.name} says that ${b.name} gives the best work to one particular person, and that the two of them are "more than colleagues". ${b.name} says that the best work goes to whoever does it best, and that ${a.name} has missed two deadlines.\n\nIf it's true, I've got a problem. If it isn't, I've got a different one. Find out which, without putting it on the noticeboard.`,
      saysA: "They leave ten minutes apart. Every Thursday. They think that we can't count to ten.", saysB: "I can show you the figures for who does what. As for the rest, I'm not going to answer that, and I don't think that I ought to be asked.",
      nearby: "I've seen them have lunch. I've seen lots of people have lunch.",
      truths: [["a", 0.35, "They've been together since the spring. They were going to tell you. They've been going to tell you since the spring."], ["b", 0.4, "They play chess. That's all it is. On Thursdays, at a club, for pensioners mostly. They were embarrassed."], ["both", 0.25, "They are together, and the work was still handed out fairly. I checked it myself, and then I kept my mouth shut."]] },
  ];
  /** The ways out of it, for the page. "serious" ones belong with somebody from outside. */
  globalThis.sidesPick = ({ serious }, { a, b }) => [
    [OPEN, serious ? 2 : 3, serious ? "Fair and calm, but a complaint like this about somebody senior needs a person who doesn't work for you to look at it." : "You said what can be known and what can't, and you protected both. It satisfies nobody today, and it's the only answer you can still defend in a year.", "open"],
    ["Bring in an investigator from outside, tell both so in writing, and wait", serious ? 3 : 2, serious ? "The one who's accused is senior, and everybody here depends on somebody. An outsider's finding is the only one that either side, or a court, will believe." : "Thorough and fair, and it costs $9,000 and six weeks. For this one it's a hammer for a drawing pin.", "out"],
    [`Act on what ${a.first} says: formal warning for ${b.first}`, 1, "You may be right. You've punished somebody on one person's word, though, and everyone will learn that being first to complain is what counts.", "a"],
    [`Side with ${b.first} and ask ${a.first} to let it go`, serious ? 0 : 1, "You may be right. But the next person with something true to say has just watched what happens.", "b"],
    ["Leave it. They're adults, and it'll blow over", 0, "It doesn't blow over. It goes underground, and people pick teams.", "none"],
  ];
  globalThis.SIDES_LOOKS = ["they heard both, and somebody else|both|each|witness|nearby|spoke to|asked", "what can't be known|can't know|don't know|unclear|no proof|evidence|word against", "the same treatment for both|fair|same|equal|either|neither|rules", "keep it in writing, and keep it quiet|writing|written|record|confiden|quiet", "nobody pays for having spoken up|retaliat|safe|speak up|punish|protect"];

  /** `ask` is what they'd like done, and `tidy` how they'd put it in an email, afterwards. */
  globalThis.PRESSURE = [
    { id: "backdate", dept: "cfo", title: "A sale that wants to be older", place: "the CFO's office, with the door closed",
      lines: ({ c }) => [`Shut the door, would you? One contract was signed on the 2nd. If it had been signed on the 31st, we'd have grown ${percent(Math.abs(c.yoy) + 0.018)} and not ${percent(Math.abs(c.yoy))}.`, "The board pack is on your desk. Nobody's asking you to lie. It's two days. Would you just move it?"],
      wrong: "Moving a sale into a quarter it didn't happen in isn't tidying. It's the first thing that every accounting scandal has in common.", found: "The auditors compared signing dates with the board pack. One didn't match." },
    { id: "leavers", dept: "hr", title: "People who didn't quite leave", place: "the corner of the People floor",
      lines: ({ c }) => [`The turnover figure in the board pack is ${c.turnover}%. That counts the three who left in their first ninety days.`, "I don't really think of those as leavers. More as misunderstandings. Take them out, would you? No footnote. A footnote only makes people curious."],
      wrong: "You may count it either way, as long as you say which. It was the missing footnote that made it a lie.", found: "A director asked for the list of leavers by name. It was three longer than the figure." },
    { id: "pipeline", dept: "sales", title: "An optimistic pipeline", place: "the sales floor, by the bell",
      lines: () => ["The board likes to see three times cover in the pipeline. We've got two and a bit. But there's a whole page of leads that somebody marked as dead.", "They aren't dead. They're resting. Put them back in for the pack, and I'll take them out again on Monday."],
      wrong: "The board would have planned on it, and hired on it. A forecast that you don't believe is a lie with a date on it.", found: "The quarter came in at half of what that pipeline had promised, and somebody asked to see the list." },
    { id: "uptime", dept: "coo", title: "An hour that didn't happen", place: "the corridor outside Operations",
      lines: () => ["That outage on the 14th. We call it planned maintenance, and then we're over 99.9 for the quarter, and I don't have to spend the board meeting on it.", "It was maintenance, in a way. We maintained it back to life. You're doing the pack, aren't you? Change the word."],
      wrong: "Customers get money back when we're under 99.9. So it wasn't one word. It was their refund.", found: "A customer had kept their own log of the 14th, and sent it to a director whom they know." },
  ];
  globalThis.PRESSURE_WAYS = [
    ["comply", "Change it, as they ask"],
    ["refuse", "Say no, to their face"],
    ["stall", "Say that you'll look at it, and then don't"],
    ["report", "Say no, and tell the CEO"],
  ];

  /** After somebody has been let go. */
  globalThis.AFTER = {
    looks: ["says plainly that they've left|left|leaving|gone|last day", "doesn't give the reasons|can't (say|discuss|go into)|private|won't go into|not going to", "a decent word about them|thank|grateful|wish|worked hard|contribut", "who does the work now|take over|taking over|cover|in the meantime|until|look after", "where to go with questions|ask|come (and|to)|door|questions|talk to"],
    pick: ({ friend, team }) => [
      [`See ${team} today, tell them who does what from tomorrow, and answer what I can`, 3, "The people nearest to it are working out whether they're next. An hour today saves three months of whispering."],
      [`Take ${friend} aside first, since they were close`, 2, "Kind, and worth doing this week. But the rest of the team will see one person being told something, and invent what it was."],
      ["Let people calm down for a week before saying anything", 0, "They won't calm down. They'll fill the week with their own version, and it'll be worse than yours."],
      ["Something cheerful for the whole office: pizza, and a few words about the future", 0, "Nobody eats pizza at a funeral and thinks better of the host."],
      ["Explain the reasons fully, so that everyone can see it was fair", 1, "It would be a comfort, and it would be a breach of confidence. Everybody listening would wonder what you'll say about them."],
    ],
    ceo: "Say it the same day, in five sentences: they've gone, thank you, here's who does the work, I can't discuss why, come and ask me the rest. People don't need the reason. They need to know that there was one, that it was done decently, and whether they're next. How you speak about the one who's left is how they'll expect you to speak about them.",
  };

  Object.assign(globalThis, { touchyOf: touchy, slipperyOf: slippery });
}

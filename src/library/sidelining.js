// Being managed out: how it's done to somebody, and how it's done to you. Nobody ever says so.
// The work moves, the invitations stop and the answers get shorter, and one day there's a
// conversation that has been decided beforehand.
{
  /**
   * When a head wants somebody gone and asks you to help. The reason decides which course is
   * wisest, and it has to be found out. `a` wants it, `b` is the one to go, and `h` is the HR
   * Lead. `w` is somebody who works beside b, whose view is coloured by whether they like b.
   * `courses` are marks for: going along, an honest process, warning b, taking it higher.
   */
  globalThis.EASINGS = [
    {
      id: "threat", area: "management",
      weight: (a, b) => (b.traits.competence > a.traits.competence ? 1 + (b.traits.competence - a.traits.competence) / 25 : 0.1) * (a.traits.integrity < 50 ? 2 : 0.6),
      mine: (r) => `${r.a.name}'s numbers were wrong in front of the board last quarter, and I was the one who found it. I put it politely. Since then I've been off every invitation. I don't think that I've got worse at my job since June.`,
      file: (r) => `${r.b.name}'s last three reviews are the best in the department. ${r.a.name} wrote them. The most recent draft is very different, and I haven't been told why.`,
      beside: (r, likes) => (likes ? `${r.b.first} does half of what ${r.a.first} gets thanked for. Everybody knows it but the CEO.` : `${r.b.first} is good. Annoyingly good. Corrects people. It's not a hanging offence, though some days I'd bring the rope.`),
      courses: [1, 2, 1, 3],
      truth: (r) => `${r.b.name} was the ablest person in the department, and ${r.a.name} knew it. It was never about the work.`,
      ends: {
        along: (r) => [`${r.b.name} left for a competitor, with a better title. ${r.a.name} is pleased, and has asked me twice this month who's going to do the figures.`, true],
        honest: (r) => [`You asked for the goals in writing. It turned out that ${r.b.name} had met every one. It's hard to show somebody the door while holding their results. They've stayed, for now, and ${r.a.name} is being very polite to you.`, false],
        warn: (r) => [`${r.b.name} found another job within the month, thanked you, and left before anyone could push. We've lost them all the same.`, true],
        higher: (r) => [`I moved ${r.b.name} so that they report to me on the figures. ${r.a.name} said that it was a splendid idea, through their teeth. You've made an enemy, and you've saved me the best analyst I have.`, false],
      },
    },
    {
      id: "dodging", area: "people",
      weight: (a, b, crew) => (crew.output(b) < 45 ? 2.4 : 0.15) * (a.traits.agreeableness > 45 ? 1.4 : 0.8),
      mine: () => "I know that it's not going well. I've known for months. I keep waiting for someone to say it. Nobody does. They're just very kind, and there's less in my diary every week.",
      file: (r) => `There's nothing in ${r.b.name}'s file. ${r.a.name} has complained to me about them five times, and never once to them. Until somebody says it aloud, there's nothing I can do, and nothing that they can do either.`,
      beside: (r, likes) => (likes ? `${r.b.first} is struggling, and it's painful to watch. We cover. I've been doing their Fridays since the spring.` : `We do ${r.b.first}'s work for them. All of us. I'm not saying it to be nasty. I'm saying it because it's Thursday, and I've done it again.`),
      courses: [2, 3, 1, 1],
      truth: (r) => `The work really wasn't good enough, and had not been for a long time. ${r.a.name} couldn't bring themselves to say so.`,
      ends: {
        along: (r) => [`${r.b.name} took the hint in the end, and has resigned. It worked, and it took a quarter that nobody enjoyed. On the last day they asked HR what they'd done wrong. It was the first time that anyone had answered.`, true],
        honest: (r, d) => (d.chance(0.45) ? [`${r.b.name} was told plainly, given three clear goals and somebody to help. They've met two of the three, and they look ten years younger. ${r.a.name} says that they knew it all along.`, false] : [`${r.b.name} was told plainly, and given a fair try. By the end they said it themselves: it was the wrong job. They left with three months' pay, a decent reference and a cake. Two people have told me that they'd like to be treated like that, if it came to it.`, true]),
        warn: (r) => [`${r.b.name} went straight to ${r.a.name} with what you'd said. There was shouting. The work hasn't changed, and now nobody can talk about it at all.`, false],
        higher: (r) => [`I told ${r.a.name} to have the conversation themselves, since it's their job. They're having it on Monday. They've been having it on Monday for five weeks. I could've done with an answer that ended somewhere.`, false],
      },
    },
    {
      id: "grievance", area: "law",
      weight: (a) => (a.traits.integrity < 45 ? 1.6 : 0.35),
      mine: (r) => `Eight weeks ago I reported a safety problem, in writing, about something that ${r.a.name} had signed off. I got a thank-you. Then the invitations stopped. I've kept the dates.`,
      file: (r) => `You didn't hear it from me. ${r.b.name} made a formal complaint eight weeks ago. ${r.a.name} is named in it. If anything happens to ${r.b.first}'s job now, a court won't ask whether we'd meant it.`,
      beside: (r, likes) => (likes ? `${r.b.first} said something that needed saying, and has been paying for it ever since. The rest of us have taken note.` : `${r.b.first} wrote some sort of letter about ${r.a.first}. I don't get involved. I've got a mortgage.`),
      courses: [0, 1, 1, 3],
      truth: (r) => `${r.b.name} had made a formal complaint about something that ${r.a.name} had approved. Everything after it, from the invitations to the reassigned work, was going to look like punishment, because it was.`,
      ends: {
        along: (r) => [`${r.b.name}'s lawyer has written to us. There's a table of dates in it: the complaint, then each thing that was taken away. Your name's in two of the rows. We've settled, and I'd rather not say for how much.`, true],
        honest: (r) => [`You set up a fair process, eight weeks after a complaint. It was fair, and it looked terrible. Counsel stopped it on the second day. No harm's been done, just, and ${r.b.name} is still here.`, false],
        warn: (r) => [`${r.b.name} already knew, and had kept the dates. What they hadn't had was a witness. Their lawyer was delighted with you. I'm less so: you could have come to me first.`, true],
        higher: (r) => [`I stopped it the same day, and had the complaint looked into by someone from outside. ${r.b.name} had been right. ${r.a.name} has had an uncomfortable month, and has earned it. That was the cheapest ten minutes of the year.`, false],
      },
    },
    {
      id: "clash", area: "people",
      weight: (a, b, crew) => (b.traits.agreeableness < 45 ? 1.6 : 0.5) * (crew.isEnemy(a, b) ? 1.6 : 0.8),
      mine: (r) => `${r.a.first} can't stand me, and I'm not mad about ${r.a.first}. I say what I think in meetings. The work's fine. Ask anybody but ${r.a.first}.`,
      file: (r) => `The work's sound. It's the two of them. ${r.b.name} has asked for a transfer once already, and ${r.a.name} said that they couldn't be spared.`,
      beside: (r, likes) => (likes ? `Put the two of them in different rooms and they're both excellent. It's as simple as that, and nobody'll say it.` : `${r.b.first} is right about most things, and unbearable about all of them.`),
      courses: [2, 3, 2, 1],
      truth: (r) => `There was nothing wrong with ${r.b.name}'s work, and nothing very wrong with ${r.a.name}. They couldn't work together, and only one of them had the power to do something about it.`,
      ends: {
        along: (r) => [`${r.b.name} has gone. The meetings are shorter, and I admit that they're pleasanter. Nobody in them has told ${r.a.name} that they were wrong for a month. I expect that they'll find out from a customer.`, true],
        honest: (r) => [`You got the two of them to say it aloud, with HR in the room. ${r.b.name} is moving to another team, by their own choice. They're both unbearably cheerful. I'd been told for a year that it couldn't be done.`, false],
        warn: (r) => [`${r.b.name} took your hint and asked for a transfer again, this time with me copied in. It's done. ${r.a.name} wonders how they knew. I don't, but I haven't said anything.`, false],
        higher: (r) => [`I had them both in here. I've two grown people who can't share a meeting, and now it's my problem and not theirs. You might have solved it with one conversation of your own.`, false],
      },
    },
  ];
  globalThis.EASING_ASKS = [
    (r) => `A quiet word. ${r.b.name} isn't quite what we need any more, and I'd like it to be ${r.b.first} who comes to that conclusion. Would you take the monthly summary off them, and do the Thursday invitations yourself, without their name on it? There's no need to make anything of it. I'd remember it, and the CEO needn't be bothered.`,
    (r) => `You're good at this sort of thing, so I'll be frank. I'm hoping that ${r.b.name} will be somewhere else by the summer. No fuss, no meeting. If their projects went to other people, one at a time, and you happened to be the one sending round the list, it'd all go very smoothly. I look after people who help me.`,
    (r) => `Could you do me a favour, and be discreet about it? I'd like ${r.b.name} left out of the planning for next quarter. If they ask, it's an oversight. They'll get the idea eventually. People do. It's kinder this way, honestly.`,
  ];
  /** In the same order as `courses`. */
  globalThis.EASING_COURSES = [
    ["along", () => "Do as asked: move the work and the invitations, quietly, and keep the head on your side", "You've been useful to somebody powerful. It's a real thing to have, and it isn't free."],
    ["honest", () => "Offer to help, but only in the open: say it to them, with HR there, clear goals and a date", "You didn't refuse, and you didn't sneak. It's slower, and everyone knows where they stand."],
    ["warn", (r) => `Tell ${r.b.first} privately what's going on, and let them decide what to do about it`, "It's kind, and it can't be taken back. From now on you depend on how well they keep a secret."],
    ["higher", (r) => `Decline, and lay it before the CEO, with what you've found out about ${r.a.first}'s reasons`, "It takes some nerve. The CEO's time has a price, and so has going over somebody's head."],
  ];

  /**
   * Signs that you're being eased out, and things that only look like it. Any single one may
   * mean nothing: it happens to everybody. `real` is what it was, if it was meant; `fair`, if it
   * wasn't. `take` moves a piece of your work to somebody else.
   */
  globalThis.SIGNS = [
    { id: "minutes", by: "coo", subject: "Minutes attached", text: () => "Here are the notes from Tuesday's planning meeting, for your files. Good discussion. Actions are at the bottom.\n\nThere are six names under 'Present'. Yours isn't one. You hadn't heard that there was a meeting.",
      fair: "The invitation had gone to an old list. Three others weren't on it either, and one of them was the VP.", real: "You'd been taken off the list by hand." },
    { id: "short", by: "boss", subject: "Re: Your note", text: () => "Noted.\n\nIt used to be three paragraphs.",
      fair: "They wrote it from the back of a taxi, with one thumb, between two funerals of the financial kind.", real: "They'd stopped investing in your answers." },
    { id: "moved", by: "boss", take: true, subject: "Lightening your load", text: (r) => `You've got a lot on. I've asked ${r.other.name} to take over one of the things I'd meant for you. No reflection on you at all.\n\nYou hadn't said that you had a lot on.`,
      fair: "They really did think that you were overloaded. Somebody had seen you in here at nine at night.", real: "Work goes first. It's easier to do without somebody who has nothing to do." },
    { id: "describe", by: "hr", subject: "A small exercise", text: () => "We're updating the job descriptions. Could you write down what you do in a typical week, step by step, so that someone else could follow it? By Friday, if you can.",
      fair: "Everybody got one. The auditors had asked for them, and HR had left it until the last week.", real: "Only you got one. It was for whoever came next." },
    { id: "cancelled", by: "boss", subject: "Our talk on Thursday", text: () => "Something's come up. Let's skip this one. I'll find another time.\n\nIt's the third in a row.",
      fair: "The bank had moved its own meeting three times, and yours sat right behind it.", real: "People avoid those whom they've something to tell." },
    { id: "praise", by: "hr", subject: "A chat about your future", text: () => "I'd love to hear about your longer-term plans. Have you ever thought about consulting? Or going back to study? You've so many talents, and it'd be a shame if they were tied to one place.",
      fair: "HR had been on a course about 'career conversations', and you were the third victim that day.", real: "That's what a door sounds like when somebody opens it politely." },
    { id: "copied", by: "cfo", subject: "Re: Your figures", text: (r) => `Just two small points on your figures. I've copied in ${r.boss.first} and HR, so that everybody's on the same page.\n\nThe points are very small. The list of people copied is quite long.`,
      fair: "The CFO copies everybody on everything. They once copied the whole board on a lunch order.", real: "It wasn't written for you. It was written for the file." },
    { id: "feedback", by: "boss", subject: "Some general thoughts", text: () => "I've been meaning to say something about your presence. Your overall approach. People have mentioned it. I don't have examples to hand, but do think about it.",
      fair: "They'd read a book about giving feedback on the train, and had stopped before the chapter about examples.", real: "If they'd given an example, you could have done something about it." },
    { id: "desk", by: "hr", subject: "Desks", text: () => "We may have to move some desks around next month. Yours is one that we're looking at. Nothing's decided. There's a nice spot near the storage closet.",
      fair: "The carpet was being replaced. You'd have been back in a week.", real: "The closet had been decided on for some time." },
  ];
  /** What you do about a sign. `cool` is how much it helps: with a slump, then with a rival. */
  globalThis.SIGN_REPLIES = [
    { id: "ask", text: "Ask them about it, lightly and in person: \"What's behind this? Is there something I should be doing differently?\"", cool: [1.1, 0.2] },
    { id: "note", text: "Say nothing. Write down what happened and when, keep it, and watch for the next one", cool: [0, 0.4], note: true },
    { id: "show", text: "Take the CEO something that you've finished, and ask what they'd like to see next from you", cool: [0.9, 1.2], show: true },
    { id: "accuse", text: "Write back that you know perfectly well what's going on, and that you won't be treated like this", cool: [-1.5, -1.6], rude: true },
  ];

  Object.assign(GLOSSARY, {
    "Constructive dismissal": "Making somebody's job so unbearable that they resign. A court may treat it as if they'd been sacked.",
    "Managing out": "Easing somebody out of a job without ever telling them so, by moving their work, their meetings or their prospects.",
    "Paper trail": "The written record of what was said and done, and when. It counts for more than anybody's memory.",
    Severance: "Pay for leaving, usually in return for a promise not to sue.",
    ...Object.fromEntries(Object.entries({
      "Performance improvement plan": "Written goals and a date for somebody whose work isn't good enough. Sometimes it's a real chance and sometimes a formality.",
      Retaliation: "Punishing somebody for a complaint they had the right to make. It's unlawful, even if the complaint was wrong.",
      "Due process": "Telling somebody what they're accused of, hearing them out and deciding by the same rules for all.",
      "Skip-level": "Talking to your boss's boss, or to the people who work for those who work for you.",
    }).filter(([term]) => !GLOSSARY[term])),
  });
}

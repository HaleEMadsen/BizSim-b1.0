// What is said when the player's own boss leaves, and by whoever comes next. `fit` is how well
// a reason suits the company's position (see facts() in ledger.js) and the person. `bye` is the
// old boss's last email, `talk` what the office makes of it. x: o is the old boss, firm the
// company, job "CEO" or "CFO".
{
  globalThis.FAREWELLS = [
    {
      id: "poached", fit: (c, p) => (c.yoy > 0.15 ? 1.6 : 0.8) * (p.age === "old" ? 0.4 : 1),
      bye: (x) => `I've been offered a larger company with worse coffee, and I've said yes. You're hearing it from me an hour before everybody else, which is what an apprentice gets instead of a bonus.\n\nIt has nothing to do with you. I'd half hoped to finish what we'd started. I've left a file on you for whoever comes next. It's fair. I read it twice to make sure.\n\nKeep asking the second question. Most people stop after the first.`,
      talk: (x) => `${x.o} has gone to a bigger company. Somebody has already asked for the good chair.`,
    },
    {
      id: "retired", fit: (c, p) => (p.age === "old" ? 2.4 : p.age === "young" ? 0 : 0.5),
      bye: (x) => `My doctor and my family have finally compared notes. I'm stopping. I'm told that there's a garden.\n\nI've had a good many people through this office, and you're one of those I'll wonder about. Whoever follows me will do things differently. Let them. Then, after three months, tell them which of my habits were worth keeping. There were two.`,
      talk: (x) => `${x.o} has retired. There was a clock. It was already wrong.`,
    },
    {
      id: "pushed", fit: (c) => (c.yoy < 0.05 ? 2 : 0.3) * (c.burning ? 1.4 : 1),
      bye: (x) => `The announcement will say that I'm leaving to spend more time with my family. My family has read it, and has asked whether it gets a say.\n\nThe truth is simpler. The board wanted a different ${x.job}, and it's their right. Nobody was unkind. They were so far from unkind that I knew before I'd sat down.\n\nTwo things. When they ask what I was like, tell the truth. And when it happens to you, and it will, leave the plants watered.`,
      talk: (x) => `The board has let ${x.o} go. The email says \u201cto pursue other interests\u201d. Nobody can name one.`,
    },
    {
      id: "founder", fit: (c, p) => (p.age === "old" ? 0.4 : 1),
      bye: (x) => `I'm going to start something of my own. It's either brave or a midlife crisis, and I'll know which when the money runs out.\n\nI can't take you with me. There's a clause. I read it hoping that there wasn't.\n\nBe patient with the next one. For the first month they won't know where anything is, and they'll be too proud to ask. You might leave them a map.`,
      talk: (x) => `${x.o} has left to start a company. It has a name and a logo, and as yet no idea.`,
    },
    {
      id: "home", fit: () => 0.6,
      bye: (x) => `Somebody at home is ill, and needs me more than ${x.firm} does. It wasn't a hard decision. I was surprised by how easy it was.\n\nI'm sorry to leave you in the middle. You were coming on. If anybody ever tells you that the work can't spare you, thank them, and then go home.`,
      talk: (x) => `${x.o} has left, for family reasons. Real ones. There was a card, and people wrote more than their names.`,
    },
    {
      id: "disagreed", fit: (c) => (c.cutting || c.yoy < 0.12 ? 1.2 : 0.7),
      bye: (x) => `The board and I have disagreed about something that matters, and I've run out of ways of saying it politely. One of us had to go, and there are more of them.\n\nI won't tell you who was right. Watch what happens, and decide for yourself. It'll be the best lesson I've given you, and I shan't be there to mark it.`,
      talk: (x) => `${x.o} has resigned over something with the board. The heads all know what it was, and they're all terribly busy.`,
    },
  ];

  // The first email from whoever comes next, by what sort of person they are.
  globalThis.ARRIVALS = {
    mentor: (x) => `I'm ${x.first}. I've inherited a desk, a dead plant and you, and I'm told that you're the best of the three.\n\n${x.was} left me a file on your work. I've read it, and then put it in a drawer, because people deserve one new beginning per boss. What you've earned counts. What you're afraid of doesn't.\n\nCarry on as you were. If I ask why we do something, I'm not objecting. I'd like to know.`,
    coach: (x) => `Hi! ${x.first}, your new boss. I've got ${x.was}'s notes on you, and there's plenty to work with.\n\nHere's the deal. You tell me what you're good at, I'll find out whether it's true, and we'll go from there. Nothing on your desk changes. Send me something soon. I learn people by reading what they hand in.`,
    professor: (x) => `Permit me to introduce myself: ${x.first} ${x.last}, as of this morning.\n\n${x.was}'s notes on you run to four pages, with one crossing-out that I've been trying to read. I'll form my own view. It takes me about a quarter, and I'm told that it's visible on my face.\n\nI define my terms and I'd be grateful if you'd define yours. Your open work stands as it was set.`,
    operator: (x) => `${x.first}. New ${x.job}. Started today.\n\nYour work stays the same. Deadlines too. I've seen ${x.was}'s file. I'll make my own.\n\nShort emails, please.`,
    showman: (x) => `Well! ${x.first} here, your new ${x.job}, and I can't wait. I've told everybody that I inherited a secret weapon, and I mean you, so do try to look like one.\n\n${x.was} was a hard act to follow, so I shan't. We'll do something new. For the present, everything on your desk stays on your desk. I haven't the least idea what most of it is.`,
    hawk: (x) => `I'm ${x.first} ${x.last}. You worked for ${x.was}. Now you work for me, and those aren't the same.\n\nI've read the file. It's kind. I don't mark on kindness. You've got one quarter to show me what in it is true.\n\nEverything that was due is still due.`,
  };

  globalThis.INTERIMS = [
    (x) => `I'm ${x.first}, and I'm the interim ${x.job}. It means that I've got the chair, the headaches and a contract that ends as soon as they find somebody.\n\nI do this for a living. I've minded eleven of these, and three of them were on fire. My rule is that I don't move the furniture. ${x.was}'s way of doing things stands until somebody permanent changes it, and your work goes on.\n\nDon't learn my coffee order.`,
    (x) => `Good morning. I'm ${x.first}, here until the board finds a ${x.job} that it can agree on. Going by the board, you and I may grow old together.\n\nI'll read what you send me and mark it honestly. I won't start anything that I can't finish. If something can wait for the real one, tell me, and we'll both enjoy the silence.`,
  ];
  globalThis.INTERIM_BYE = [
    (x) => `They've found one. My work here is done, and I'm told that it could be told apart from nothing by an expert.\n\nYou were easy to look after. I've added a page to your file, and it's a good page. Off to number twelve.`,
    (x) => `My replacement starts today, so I've returned the pass, the parking space and the opinions.\n\nIn my line of work one meets a good many apprentices. I remember the ones who told me what nobody else would. I'll remember you, though I won't say for which reason.`,
  ];
}

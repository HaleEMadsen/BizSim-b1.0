// The rare times when somebody forgets how to behave: a temper in the middle of the office, or a
// manager whose compliments go where they shouldn't. Nothing here is a joke at the expense of
// the person it's done to, and nothing in it is ever a reward. How often, is in odds.js, and
// who and what comes of it in lapses.js.
//
// In the words, {a} is whoever did it and {b} whoever it was done to, by first name. {A} and {B}
// are full names, {job} is what a does, and {h} is who deals with complaints.
{
  // ---- tempers. `fits` is how likely somebody's traits make it: they're 0 to 100.
  // `ways` are [what you'd do, worth 0 to 3, what comes of it, how a takes it].
  const STAY = "Carry on with my own work and say nothing to anybody";
  globalThis.TEMPERS_LOST = [
    {
      id: "slam", title: "The phone goes down hard", fits: (t) => (t.neuroticism - 45) / 20 + (55 - t.agreeableness) / 18,
      text: "{A} puts the phone down. Then picks it up and puts it down again, so that it knows. \u201cFINE,\u201d says {a}, to nobody. \u201cNo, it's FINE. I'll do it MYSELF. I'll do it all MYSELF.\u201d A drawer shuts that has done nothing wrong.\n\nEverybody has found something fascinating on their screens. {a} looks up, straight at you. \u201cWHAT?\u201d",
      ways: [
        ["Give {a} some room now, and come back in half an hour to ask what happened", 3, "Half an hour later {a} was on the second cup of tea and the first regret. A customer had been promised something that nobody could do, and it was {a} who'd had to say so. \u201cThank you for not asking me then,\u201d you were told. \u201cI'd have bitten you.\u201d", 6],
        ["Ask calmly, there and then, if there's anything I can do to help", 2, "\u201cNo!\u201d said {a}. Then, more quietly: \u201cNo. Thanks.\u201d It wasn't the moment, but it was noticed that you were the only one who spoke.", 3],
        ["Tell {a} to calm down", 0, "In the whole history of calming down, nobody has ever calmed down because they were told to. {a} explained this to you at length. It carried as far as the lobby.", -7],
        [STAY, 1, "You typed something. It was mostly the letter J. After a while {a} walked out, and came back with a face that nobody mentioned.", 0],
      ],
      later: ["About the phone", "I was loud the other day, and you were in the way of it. It wasn't about you. I'd had a bad call on top of a bad week, and I let the whole room pay for it.\n\nThe phone's fine. I asked."],
      lesson: "Anger at its height can't hear a question, however kind. Wait for it to pass, and then do go back. Most people manage the first half.",
    },
    {
      id: "frost", title: "\u201cI'm not angry\u201d", fits: (t) => (52 - t.extraversion) / 16 + (t.neuroticism - 45) / 25,
      text: "{A} isn't angry. {a} has said so twice, without being asked, in a voice that could keep fish. The typing can be heard two desks away. Somebody asks if there are any envelopes left, and {a} says, \u201cI wouldn't know. Nobody tells me anything,\u201d and goes on looking at the screen.\n\nYou need something from {a} this afternoon. Naturally.",
      ways: [
        ["Find a quiet moment alone, say that something seems wrong, and ask about it once, without pushing", 3, "There was a long silence. Then it came out: a piece of work had been given to somebody else, and {a} had learned of it from the calendar. \u201cIt's stupid,\u201d said {a}. It wasn't stupid at all. You got what you needed by four.", 7],
        ["Say, in front of the others, that {a} is obviously annoyed, and ask why", 0, "\u201cI'm not ANNOYED,\u201d said {a}, and six people looked at the carpet. You'll get what you need from {a} as soon as it's the last day that it can possibly be got.", -6],
        ["Take \u201cI'm not angry\u201d at its word, and ask for what I need", 1, "You got it. It was complete, correct and sent without a greeting. You've taken {a} at their word, and {a} will remember that you believed it.", -1],
        [STAY, 1, "It lasted until Thursday. On Thursday {a} said good morning to somebody, and the whole floor breathed out.", -1],
      ],
      later: ["The other day", "You may have noticed that I wasn't myself. I'd found out something from the calendar that somebody ought to have told me to my face.\n\nIt's been put right, more or less. I don't say these things easily, so here it is in writing."],
      lesson: "Silence is a temper too, with better manners. It answers to one honest question, asked alone. Asked in front of others, it only gets colder.",
    },
    {
      id: "theatre", title: "A scene, with an audience", fits: (t) => (48 - t.integrity) / 14 + (t.extraversion - 50) / 16,
      text: "\u201cThis is OUTRAGEOUS!\u201d {A} is on both feet in the middle of the floor, holding a sheet of paper as if it had been found at a crime. \u201cI have NEVER in my LIFE been treated like this! Who signed this? WHO?\u201d\n\nIt's very good. The paper is waved to the left, and then to the right, where there are more people. And just before the next sentence {a} glances round, quickly, to see who's watching.",
      ways: [
        ["Don't react to the performance. Ask {a} plainly, and in private, what it is they want", 3, "With the door shut, the outrage went out like a light. It was about a deadline. {a} wanted two more weeks, and had found that shouting gets them faster than asking does. \u201cYou're no fun,\u201d said {a}, quite cheerfully.", -1],
        ["Say nothing, notice who it's meant for, and carry on with my work", 2, "You kept your eyes on your work and your ears open. Without an audience it lasted about a minute and a half. Ten minutes later {a} was whistling.", 0],
        ["Rush over, take {a}'s side, and help to find out who signed it", 0, "You spent the afternoon finding out who'd signed it. It was {a}, in March. By then the deadline had been moved by two weeks, and nobody but you still cared about the paper.", 3],
        ["Tell {a}, in front of everybody, that it's an act", 1, "You were right, and it did you no good at all. The room had been enjoying it. Now {a} had something real to be angry about, and it was you.", -9],
      ],
      later: ["No hard feelings", "You'll have noticed a bit of weather from my corner the other day. All sorted now! I got my two weeks.\n\nBetween ourselves, a raised voice is a tool like any other. Just don't use it more than twice a year. They start to check."],
      lesson: "Some anger is real, and some is a negotiating position. Watch the eyes: somebody who's truly furious doesn't check who's looking. Don't reward it, and don't unmask it in public either.",
    },
    {
      id: "last-straw", title: "The nicest person here", fits: (t) => (t.agreeableness - 58) / 11,
      text: "Somebody asks {A} for one more little thing. It's a very small thing. {a}, who has never been heard to refuse anything to anybody, looks at the sticky note, tears it in half, tears the halves in half, and says in a perfectly level voice: \u201cI have said 'no problem' four hundred times this year. It was a problem. It was a problem EVERY TIME.\u201d\n\nThe pieces go into the bin one by one. Nobody moves. {a} seems more shocked than anybody.",
      ways: [
        ["Go over quietly, ask what's on their list, and help to take something off it", 3, "There were nineteen things on it, and eleven belonged to other people. You took one, and gave two back to their owners with a smile. {a} cried a little, then laughed, and then wrote down the word 'no' and stuck it to the screen.", 9],
        ["Say that everybody gets like that, and make light of it", 1, "{a} laughed, because {a} always does. \u201cYes. Silly me.\u201d And said sorry to the person with the sticky note. The list is still as long as it was.", -2],
        ["Ask {a} if this is a bad time, since I have a small thing too", 0, "There was a silence of a kind that you'll tell people about one day. {a} did the small thing. It was done beautifully. You wish that it hadn't been.", -8],
        [STAY, 1, "Nobody said anything. By three o'clock {a} was saying 'no problem' again, and everybody was so relieved that they believed it.", -2],
      ],
      later: ["Sorry about the sticky note", "I don't know what came over me. Well, I do. It was eleven other people's jobs.\n\nI've started to say 'let me look at what I've got on' instead of yes. It's going badly, but I'm sticking with it."],
      lesson: "When a kind person snaps, it's seldom about the last thing that was asked. Look at the pile, and take something off it. And listen for 'no problem' said a little too often.",
    },
    {
      id: "plant", title: "A word with the plant", fits: (t) => (t.neuroticism - 58) / 16 + (t.openness - 50) / 30,
      text: "{A} is standing by the window, telling the office plant about the last three weeks. It isn't a whisper. \u201cAnd do you know what they said then? They said, 'Can you just.' JUST!\u201d The plant takes it well.\n\n\u201cYou,\u201d says {a} to the plant, \u201care the only one here who LISTENS.\u201d Then {a} sees you. Nobody has any idea what the next sentence is going to be, least of all {a}.",
      ways: [
        ["Say that I'm not as good a listener as the plant, but I have ten minutes, and mean it", 3, "It took twenty. There was a project that had changed direction three times in three weeks, and each time {a} had been told last. At the end {a} looked a good deal better. \u201cThe plant never asks anything back,\u201d you were told. \u201cThat's its weakness.\u201d", 8],
        ["Smile, pretend that I saw nothing, and leave {a} some dignity", 2, "You became very interested in the fire notice. {a} watered the plant, as if that had been the idea from the start, and nodded to you on the way past. It was a grateful sort of nod.", 2],
        ["Tell the others about it. It's too good not to", 0, "By four o'clock somebody had put a name badge on the plant that said 'Counselor'. {a} laughed along with everybody, and has eaten lunch in the car ever since.", -10],
        ["Say that they ought to see somebody about that", 1, "You meant it kindly, and it may even have been right. It was said across a room, though, and it landed like a stapler.", -5],
      ],
      later: ["The plant and I", "Thank you for not making a thing of it, if you didn't. I hear everything now. The plant tells me.\n\nIt was a bad three weeks. I've asked to be told about changes first instead of last. The plant thinks it's a good start."],
      lesson: "Odd behaviour is often just strain that has run out of places to go. Ten minutes of real attention costs little. A funny story at somebody's expense costs them a lot, and it always gets back.",
    },
  ];

  // ---- a manager who pays the wrong sort of attention

  const SCENES = [
    { id: "compliment", title: "A compliment",
      away: "You open the door of {place} and find {A}, {job}, in there with {b}, between her and the way out, though there's plenty of room. \u201cThat color does something for you,\u201d he is saying. \u201cI may have to book us a few more one-to-ones.\u201d He laughs. It's a laugh for one.\n\nHe's the one who writes her reviews.",
      text: "{A}, {job}, is leaning on the edge of {b}'s desk, though there's a chair. \u201cThat color does something for you,\u201d he says. \u201cI may have to book us a few more one-to-ones.\u201d He laughs. It's a laugh for one.\n\nHe's the one who writes her reviews." },
    { id: "dinner", title: "A little Italian place",
      away: "\u201cWe ought to go through your review,\u201d {A} is saying to {b}. He has shut the door of {place} behind them, or thought that he had. \u201cNot in front of people, though. There's a little Italian place. Candles, no spreadsheets. It wouldn't do your career any harm to be seen with me.\u201d\n\nHe's {job}. She isn't in any position to find that funny, and he knows it.",
      text: "\u201cWe ought to go through your review,\u201d {A} is saying to {b}. He has lowered his voice, but not enough. \u201cNot here, though. There's a little Italian place. Candles, no spreadsheets. It wouldn't do your career any harm to be seen with me.\u201d\n\nHe's {job}. She isn't in any position to find that funny, and he knows it." },
    { id: "message", title: "Twenty to midnight",
      away: "You walk into {place} and stop. {A}, {job}, has {b} to himself, and hasn't seen you. \u201cDid you get my note?\u201d he is asking, close enough that she has stepped back twice. He quotes the note with some pride. He sent it at twenty to midnight: \u201cStill up? I keep thinking about your presentation. And not only about the presentation.\u201d",
      text: "You've come to ask {b} about something, and there's a message open on her screen. It's from {A}, {job}, and it was sent at twenty to midnight. \u201cStill up? I keep thinking about your presentation. And not only about the presentation.\u201d\n\nAs you read it, he goes by, taps twice on her desk, and winks. \u201cDid you get my note?\u201d" },
  ];
  // How she takes it, by what she's like.
  const TAKES = {
    uneasy: "{b} laughs half a beat late, and moves her chair back by about the width of a ruler. She's looking at the keyboard. Then, for a second, at you.",
    sharp: "\u201cI'm busy, {a},\u201d says {b}, without turning her head. \u201cIf it's work, put it in an email. If it isn't, don't.\u201d He holds up both hands, grinning, and stays where he is. She writes something down, with the time beside it.",
    flattered: "{b} goes pink and touches her hair, and for a moment she sits up a little straighter. She has told half the office that she's no good at this job. It must be some time since anybody said otherwise. Then the smile slips a bit, as if she'd heard it again and wasn't so sure.",
  };

  // Where it happens when it isn't out on the floor, by room, and how she takes it there.
  const PLACES = { storage: "the storage closet", servers: "the server room", conference: "the empty conference room" };
  const AWAY_TAKES = {
    uneasy: "{b} laughs half a beat late, and moves back by about the width of a ruler, which is all the room that she's left herself. She looks for the door. Then she sees you in it.",
    sharp: "\u201cIf it's work, {a}, we can do it at a desk,\u201d says {b}. \u201cIf it isn't, move.\u201d He holds up both hands, grinning, and stays where he is. She's typing the time into her phone.",
    flattered: "{b} goes pink and touches her hair. She has told half the office that she's no good at this job, and it must be some time since anybody said otherwise. Then she sees you, and looks as if she'd been caught at something, though she isn't the one who should.",
  };
  // Added when he has done it before. `{C}` is who it was then.
  const PATTERN = {
    same: "You've seen this before. The same two people, and him no more careful than last time.",
    other: "You've seen him do this before. Last time it was {C}.",
  };

  // The first time. `back` is what comes of it, by how she took it, or `all` of them.
  // `b` and `a` are what each then thinks of the player.
  const FIRST = [
    { id: "ask", worth: 3, text: "Ask {b} quietly afterwards, on her own, if she's all right", a: 0, b: { uneasy: 7, sharp: 4, flattered: 3 }, back: {
      uneasy: "You found her at the coffee machine and asked. \u201cIt's fine,\u201d she said. Then: \u201cIt's the third time.\u201d And then: \u201cThanks for seeing it. I'd begun to think that I was making it up.\u201d",
      sharp: "\u201cI'm all right,\u201d said {b}. \u201cHe's the one who won't be. I've got dates.\u201d She looked at you for a moment. \u201cDid you hear it too? Good. Remember that you did.\u201d",
      flattered: "\u201cOh, that's only {a},\u201d she said, rather fast. \u201cHe's nice to me. Not everybody is.\u201d You said that you'd only wanted to ask. She nodded, and stirred a coffee that had no sugar in it." } },
    { id: "break", worth: 2, text: "Walk over and interrupt them with an ordinary question about work for {b}", a: -2, b: { uneasy: 6, sharp: 1, flattered: -1 }, back: {
      uneasy: "You asked {b} about a file that doesn't exist. \u201cYes!\u201d she said at once. \u201cI'll show you. It's over here.\u201d It was as far from {a} as the building allows. He's stopped for today. That isn't the same as stopped.",
      sharp: "You asked about a file. \u201cNice try,\u201d {b} said, when he'd gone. \u201cI had it. But nice try.\u201d",
      flattered: "You asked about a file, and {a} strolled off. {b} looked after him, and then at you, as if you'd switched off the radio in the middle of a song that she wasn't sure she liked." } },
    { id: "report", worth: 2, text: "Go to HR and report what I saw", a: 0, b: { uneasy: -1, sharp: 0, flattered: -7 }, back: {
      all: "{h} shut the door, wrote down the day, the time and the words, and thanked you. \u201cI have to look into it now, whether anybody wants me to or not,\u201d you were told. \u201cDoes {b} know that you're here?\u201d She didn't. {h} wrote that down as well." } },
    { id: "speak", worth: 2, text: "Tell {a} there and then, in front of everybody, that it isn't all right", a: -11, b: { uneasy: -1, sharp: 3, flattered: -6 }, away: { text: "Tell {a} there and then that it isn't all right", back: {
      uneasy: "\u201cIt was a JOKE,\u201d said {a}, and left without waiting to hear whether it was. {b} stayed where she was for a minute. Later she told you that you were right, and that she hadn't known what she'd have done.",
      sharp: "\u201cIt was a joke,\u201d said {a}. \u201cThen tell it out there,\u201d said {b}, and held the door for him. He didn't.",
      flattered: "\u201cIt was a JOKE,\u201d said {a}. \u201cWasn't it?\u201d \u201cOf course it was,\u201d she said, scarlet, and wouldn't look at you for the rest of the day." } }, back: {
      uneasy: "The room went quiet. \u201cIt was a JOKE,\u201d said {a}. Everybody looked at {b}, which was the last thing she wanted. She told you later that you were right, and that she'd have liked to be asked.",
      sharp: "\u201cIt was a joke,\u201d said {a}. \u201cThen tell it again,\u201d said {b}, \u201cso that we can all write it down.\u201d He didn't tell it again.",
      flattered: "\u201cIt was a JOKE,\u201d said {a}, and smiled at {b}. \u201cWasn't it?\u201d \u201cOf course it was,\u201d she said, scarlet, and wouldn't look at you for the rest of the day." } },
    { id: "leave", worth: 1, text: "Look away. It's none of my business", a: 0, b: { uneasy: -4, sharp: -2, flattered: 0 }, back: {
      uneasy: "You looked at your shoes. They were the same as this morning. When you looked up, {b} was looking at you, and then she wasn't.",
      sharp: "You looked away. {b} saw you do it. She seemed to write that down too.",
      flattered: "You went on your way. Behind you {a} said something else, and {b} laughed. It went on a little too long." } },
    { id: "laugh", worth: 0, text: "Laugh along with {a}, or make a joke of it", a: 3, b: { uneasy: -9, sharp: -10, flattered: -2 }, back: {
      uneasy: "You laughed. {a} gave you a friendly nod: one of the boys, whatever you are. {b} laughed too, a little later than the rest of you, and that was when you heard what it sounded like.",
      sharp: "You made a joke. {a} liked it. \u201cThat's two of you,\u201d said {b}, and turned over a page.",
      flattered: "Everybody laughed, {b} too. It's astonishing how much can be said out loud in an office, as long as somebody laughs." } },
  ];

  // Weeks later it has happened again, and she comes to the player.
  const AGAIN = {
    title: "Have you got a minute?",
    opening: {
      near: "{B} has shut the door behind her, and she's still holding the handle. You noticed, last time. That's why she's here.",
      far: "{B} has shut the door behind her, and she's still holding the handle. \u201cYou were there,\u201d she says. \u201cThe last time. You saw it. So I'm asking you, and not somebody nicer.\u201d",
    },
    text: {
      uneasy: "\u201cHe's done it again. Three times this month. I've moved my desk lamp so that he can't lean there, and now he leans on the other side.\u201d She tries a smile. \u201cHe does my review. I don't want to make a fuss. I don't want it to go ON, either. What would you do?\u201d",
      sharp: "\u201cHe's done it again. I've told him to his face, twice, and he thinks that it's a game.\u201d She puts a sheet of paper on the table: dates, times, words. \u201cIt's all there. What it hasn't got is anybody but me. They'll say that I'm difficult. I AM difficult. That's not the point.\u201d",
      flattered: "\u201cI don't know why I'm telling you this. I LIKED it. That's the awful thing. He said that I was the best one on the team, and I went home happy.\u201d She looks at the door. \u201cThen my review came, and there was nothing in it. Not a word. And he said that we could talk about it over dinner. So was I ever any good? Or was it only that?\u201d",
    },
    ways: [
      { id: "with", worth: 3, text: "Tell her that it isn't her fault, write down what I saw and when, offer to go to HR with her, and leave it to her to decide", a: 0, b: { uneasy: 12, sharp: 10, flattered: 12 }, back: {
        uneasy: "She let go of the door handle. \u201cWould you? Come with me?\u201d You wrote it down together: the day, the words, who was there. She decided on Tuesday. On Tuesday you both went.",
        sharp: "\u201cThat'll do,\u201d said {b}, and read what you'd written. She changed one date. \u201cYou had it a day out. They'd have hung us both with that.\u201d You went to HR together before lunch.",
        flattered: "You told her that the work was good, and told her which piece, and why. That was what she'd needed to hear from somebody who didn't want anything for it. Then you wrote down what you'd seen. She took two days over it. Then she knocked on HR's door herself, and you were beside her." } },
      { id: "hr", worth: 2, text: "Go to HR about it myself, whatever she'd rather do", a: 0, b: { uneasy: -1, sharp: -2, flattered: -3 }, back: {
        all: "You went that afternoon. HR has to act on what it knows, and now it knows. {b} found out when she was asked to come in. \u201cI asked what you'd do,\u201d she said. \u201cI didn't ask you to do it.\u201d She may thank you one day. It wasn't that day." } },
      { id: "out", worth: 1, text: "Say that I'm sorry, but I'd rather stay out of it", a: 0, b: { uneasy: -8, sharp: -6, flattered: -7 }, back: {
        all: "\u201cRight,\u201d said {b}. \u201cNo. Of course.\u201d She opened the door very quietly, so as not to trouble anybody." } },
      { id: "bear", worth: 0, text: "Tell her that he's like that with everybody, and she should think of her career", a: 0, b: { uneasy: -13, sharp: -14, flattered: -12 }, back: {
        all: "\u201cI AM thinking of my career,\u201d said {b}. \u201cThat's why I came.\u201d She looked at you for a while, as if she were putting you on a list. You probably know which one." } },
    ],
    lesson: "What he meant by it isn't the question, and neither is whether she smiled. He has power over her pay, so she can't freely say no, and even the pleasant version costs her something. Believe her, write down what you saw, tell her what HR can do, and let her choose where you can. And say something the first time. The second time was avoidable.",
  };

  // What came of it, in the end. Who writes is h (who deals with complaints) or b.
  const ENDINGS = {
    acted: [
      ["h", "What we talked about", "I can't tell you what was decided about somebody else, so here's what I can say. It was looked into, what you told us mattered, and something has been done that you'll be able to see for yourself. {b}'s reviews will be written by somebody else from now on.\n\nIf anybody gives either of you a hard time over this, come to me the same day. That would be a second offense, and a worse one."],
      ["b", "Thank you", { uneasy: "He keeps to the corridor now, and he calls me by my surname. I didn't know how tired I was until it stopped.\n\nYou don't need to say anything. I only wanted you to know that it worked.", sharp: "He's got a letter in his file and I've got a new manager. I've put my sheet of paper away. I haven't thrown it out.\n\nI owe you one. Don't get used to it.", flattered: "It turns out that he'd told two others that they were the best one on the team. The same words. I laughed, and then I didn't.\n\nMy new manager has read my work. She says it's good, and she's said which parts. It's strange how different that feels." }],
    ],
    shelved: [
      ["h", "What we talked about", "I've spoken to everybody. He says that it was friendliness, and there isn't enough on paper to show otherwise. He's been reminded of the policy, and I've kept a note, which means that the next one won't be the first.\n\nI know that it isn't what you hoped for. It isn't what I hoped for either. Write things down when they happen, please. It's the only thing that helps me."],
      ["b", "Well, that's that", { uneasy: "He's been 'reminded of the policy'. He's very polite now, and I'm not in the Monday meeting any more. Nobody can tell me why.\n\nI've written that down, with the date. I've learned that much.", sharp: "'Reminded of the policy.' I'll have it embroidered.\n\nHe's left me out of two meetings since. That's called retaliation, and it has its own page in my notes. I'm not finished.", flattered: "They were kind about it. They asked if I'd ever 'encouraged' him. I said that I'd smiled. They wrote that down.\n\nI keep thinking that it was my fault for liking it. It wasn't, was it? Somebody ought to say so more often." }],
    ],
    nothing: [
      ["b", "Moving on", { uneasy: "I've asked for a transfer. There's a waiting list, so you'll still see me about for a while. I put 'looking for a new challenge' on the form. It has a box for the reason, and it's a very small box.\n\nTake care of yourself.", sharp: "I've asked to be moved. Nobody asked me why, so I've told them anyway, in writing, with dates. Somebody will have to open that envelope one day.\n\nYou were there. I did notice.", flattered: "I've asked to be moved. He says that I've 'changed', and that I used to be fun. My review still has nothing in it.\n\nI don't know why I'm writing to you. I suppose because you saw it, and I keep wondering what it looked like from outside." }],
    ],
    gone: [
      ["b", "He's left", "{A} has gone, in case you hadn't heard. No speech, no cake. Nobody has said why, and I haven't asked.\n\nI sat at my desk this morning and noticed that I wasn't listening for the door."],
    ],
  };
  const TALK = {
    acted: "{A} isn't allowed to write {B}'s reviews any more. HR won't say why, and everybody thinks that they know.",
    shelved: "HR had {A} in for a talk about something, and it came to nothing. Nobody knows what it was. Opinions differ loudly.",
    nothing: "{B} has asked to be moved to another team, and there's some talk about {A}. Nobody has said it out loud.",
  };

  globalThis.ADVANCES = { SCENES, TAKES, PLACES, AWAY_TAKES, PATTERN, FIRST, AGAIN, ENDINGS, TALK };
}

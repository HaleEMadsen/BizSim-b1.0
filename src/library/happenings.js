// Things that nobody planned: a bird in the office, forty plants, a password said aloud in the
// lift. All of them have happened somewhere. They change nothing that matters, except what
// people talk about, and now and then what one of them thinks of the player.
//
// `mails` arrive while the month goes on, `wait` seconds after the one before (12 to 40 if it
// isn't said). `who` is a job title, or "o" for the boss. `buzz` is what gets about: [heat, words].
// `sight` is something to be seen: `what` (see critters.js), in which `room`, for how many
// seconds. `ask` puts the player on the spot at the start of the month: `ways` are [what you do,
// what comes of it, { whom: how much more or less they think of you }]. `weight` is how common
// it is beside the others (1 if it isn't said), `q` the quarters it fits, `fit` the position of the
// company. x: o is the boss, firm the company, and d the dice.
{
  const OM = "Office Manager", OC = "Office Coordinator", IT = "IT Support", HR = "HR Lead", REC = "Receptionist", COO = "Chief Operating Officer", CFO = "Chief Financial Officer";
  const VPS = "VP of Sales & Marketing", ENG = "Engineering Lead", DEV = "Developer", ACC = "Accountant", CTL = "Controller", LAW = "Legal Counsel", PAR = "Paralegal", CMP = "Compliance Analyst";
  const CS = "Customer Success Lead", SUP = "Support Representative", SM = "Sales Manager", AE = "Account Executive", MKT = "Marketing Lead", WRI = "Content Writer", PM = "Product Manager", RCR = "Recruiter", BIL = "Billing & Payroll Specialist";

  globalThis.HAPPENINGS = [
    // ---- things with legs, wings or leaves
    { id: "pigeon", sight: { what: "pigeon", room: "coo", for: 420 }, buzz: [1, "There was a pigeon in Operations. It got further round the building than most of the interns."],
      mails: [
        { who: OM, subject: "There is a pigeon in Operations", text: () => "There is a pigeon in Operations.\n\nPlease don't chase it. Please don't name it. Somebody is coming with a net at three." },
        { who: DEV, subject: "Re: There is a pigeon in Operations", text: () => "Its name is Kevin." },
        { who: ENG, subject: "Re: Re: There is a pigeon in Operations", text: () => "For the record, Kevin has been in the building for two hours and hasn't broken anything. I've had worse contractors." },
        { who: OM, subject: "Kevin has left", text: () => "The gentleman with the net arrived at three. Kevin left by the window at two minutes to.\n\nThe window is now shut. We've been billed for the net.", wait: 150 },
      ] },
    { id: "dog", sight: { what: "dog", room: "lobby", for: 600 }, buzz: [1, "A dog walked into the lobby and sat down as if it had an appointment. It was the calmest visitor we've had all year."],
      mails: [
        { who: REC, subject: "Is this anybody's dog?", text: () => "A brown dog has come in by the front door and sat down in the lobby. It has no collar and excellent manners.\n\nI've asked whom it's here to see. It's waiting." },
        { who: SM, subject: "Re: Is this anybody's dog?", text: () => "Has it signed in?" },
        { who: REC, subject: "Re: Re: Is this anybody's dog?", text: () => "It has now. There's a paw in the visitors' book, between two people from the bank." },
        { who: CMP, subject: "Visitor's badge", text: () => "Could whoever gave the dog a visitor's badge please collect it at the end of the day? They're numbered.", wait: 90 },
        { who: REC, subject: "The dog", text: () => "Its owner came. It's called Margaret, and it does this about once a year. It has been to better offices than ours, apparently.", wait: 160 },
      ] },
    { id: "plants", sight: { what: "plants", room: "cfo", for: 900 }, buzz: [1, "Somebody ordered four plants and got forty. Finance looks like the inside of a salad."],
      mails: [
        { who: OC, subject: "The plants have come", text: () => "Good news: the plants have come.\n\nI ordered four. The form has one box for the number and another for the size of the pot, and I'd like it to be known that they look exactly alike." },
        { who: CTL, subject: "Re: The plants have come", text: () => "There are thirty-one plants in Finance. I've lost an accountant." },
        { who: ACC, subject: "Re: Re: The plants have come", text: () => "I'm by the fern. The big one. The other big one." },
        { who: OC, subject: "Free to a good home", text: () => "They won't take them back, since they're \u201cliving goods\u201d. Take one home. Take two. If you have a garden, take off your coat, and we'll talk.", wait: 120 },
      ] },
    { id: "geese", q: [1, 20], buzz: [1, "Two geese have moved into the car park. They've chased a man from the bank back into his car."],
      mails: [
        { who: OM, subject: "Geese", text: () => "Two geese have nested beside the visitors' parking. They're protected by federal law. You are not.\n\nPlease walk round. They're here until the eggs aren't." },
        { who: AE, subject: "Re: Geese", text: () => "One of them followed me to my car. It didn't run. It walked, and it kept eye contact." },
        { who: LAW, subject: "Re: Re: Geese", text: () => "I've been asked, and so: yes, they really are protected. No, there's no exception for \u201cit started it\u201d." },
      ] },

    // ---- things that went out to everybody
    { id: "all-staff", weight: 1.2, buzz: [2, "Somebody in Sales meant to write to one person and wrote to the whole company. It ended with \u201clove you, bunny\u201d."],
      mails: [
        { who: AE, subject: "Tonight", text: () => "Running late, there's another meeting about the meeting. Pasta's in the freezer. If your mother rings, I'm dead.\n\nLove you, bunny" },
        { who: AE, subject: "RECALL: Tonight", text: () => "The sender would like to recall the message \u201cTonight\u201d.", wait: 9 },
        { who: IT, subject: "Re: RECALL: Tonight", text: () => "A word on recalling messages. It doesn't unsend them. It sends everybody a second message, so that anyone who'd missed the first goes and looks.", wait: 30 },
        { who: COO, subject: "Re: Tonight", text: () => "Which meeting about the meeting?", wait: 35 },
      ] },
    { id: "salary", weight: 0.4, q: [2, 20], buzz: [3, "A spreadsheet of what everybody's paid was open to the whole company for eleven minutes. Everyone says that they didn't look. Everyone knows the figures."],
      mails: [
        { who: BIL, subject: "Please don't open the attachment", text: () => "I've just shared a file called \u201cQ-end FINAL final 2\u201d with everybody. It was meant for one person. Please don't open it.\n\nPlease." },
        { who: HR, subject: "About this morning's file", text: () => "The file has been closed. It was open for eleven minutes, and it was viewed 214 times. There are fewer than 214 of us.\n\nIf you've seen something that troubles you, come and talk to me about your own pay. I can't talk about anybody else's. I've been asked four times already, and it's ten o'clock.", wait: 60 },
        { who: DEV, subject: "Re: About this morning's file", text: () => "Asking for a friend: is column F a mistake?", wait: 30 },
      ] },
    { id: "poll", mails: [
        { who: OC, subject: "What should we call the new meeting room?", text: () => "The small room by the stairs needs a name. There's a poll. Please be sensible." },
        { who: OC, subject: "The poll", text: () => "The leading name is \u201cRoomy McRoomface\u201d, with 41 votes. In second place is \u201cThe room where it could have been an email\u201d. I did say sensible.", wait: 60 },
        { who: OM, subject: "The room has a name", text: () => "It's called Room 4.\n\nThank you for taking part in democracy.", wait: 70 },
      ] },
    { id: "autocorrect", mails: [
        { who: WRI, subject: "The newsletter has gone out", text: () => "This month's newsletter has gone to every customer we have. Open rate looks very good!" },
        { who: MKT, subject: "Re: The newsletter has gone out", text: () => "The open rate is good because the subject line says \u201cAn important massage from our CEO\u201d." },
        { who: CS, subject: "Re: Re: The newsletter has gone out", text: () => "Nine customers have written in. Six are laughing. Three want to know what it costs.", wait: 45 },
      ], buzz: [1, "The newsletter offered every customer \u201can important massage from our CEO\u201d. Three of them asked for the price."] },
    { id: "unmuted", weight: 1.3, buzz: [2, "Somebody forgot to mute on the big call, and ninety people heard an opinion of the new logo. It wasn't a kind one. The logo is being looked at again."],
      mails: [
        { who: IT, subject: "The button with the microphone", text: () => "Following this morning's call, a reminder. When the microphone is red, we can't hear you. When it's green, we can. This morning it was green.\n\nSo was the person who designed the logo." },
        { who: MKT, subject: "Re: The button with the microphone", text: () => "I'd like to thank whoever it was. It's the only honest feedback that we've had since March.", wait: 40 },
      ] },
    { id: "cat", mails: [
        { who: SM, subject: "This morning's demonstration", text: () => "The client in Ohio would like to thank us for the demonstration, and especially for the four minutes in which it was given by a cat.\n\nThey've asked if the cat can come to the next one. They've signed. I'm not asking questions." },
        { who: AE, subject: "Re: This morning's demonstration", text: () => "In my defence, he knows the product." },
      ], buzz: [1, "A cat gave four minutes of a demonstration to a client in Ohio. The client signed. Sales is looking into getting more cats."] },

    // ---- the building has opinions
    { id: "power", sight: { what: "dark", room: null, for: 75 }, buzz: [1, "The lights went out all over the building. For a minute, people talked to each other. Then they came back on, and it stopped."],
      mails: [
        { who: OM, subject: "The lights", text: () => "The power went off. It's back. The electricity company blames a squirrel, and says so as if it were the squirrel's first.\n\nPlease check your work. Please check the freezer. Don't stand near the freezer.", wait: 80 },
        { who: IT, subject: "Re: The lights", text: () => "Whoever told me last month that we didn't need a backup battery \u201cbecause when does that ever happen\u201d: I've got your name on a note. It's laminated.", wait: 40 },
      ] },
    { id: "heating", mails: [
        { who: OM, subject: "The heating", text: () => "The heating is stuck at twenty-seven degrees in Sales and eleven in Legal. The engineer comes on Thursday. Until then you may think of it as travel." },
        { who: PAR, subject: "Re: The heating", text: () => "I'm typing this in gloves. If there are mistakes in the contract, I'd like the court to know why." },
        { who: SM, subject: "Re: Re: The heating", text: () => "We've got a man in shorts. He's meeting a bank." },
      ] },
    { id: "lift", weight: 0.7, buzz: [2, "Two of the heads were stuck in the lift together for fifty minutes. They hadn't spoken for a month. They came out with a plan, and won't say what was said."],
      mails: [
        { who: OM, subject: "The lift", text: () => "The lift has stopped between the first and second floors, with two heads of department in it. They're safe. They've got a packet of mints.\n\nThe engineer says forty minutes. Please don't stand by the doors to listen. There's no more room." },
        { who: OM, subject: "Re: The lift", text: () => "They're out. They've asked for a meeting room, together, voluntarily. I'm thinking of leaving the lift as it is.", wait: 130 },
      ] },
    { id: "sign", mails: [
        { who: REC, subject: "Our sign", text: (x) => `One of the letters has fallen off the sign outside. I shan't say which. If you work for ${x.firm}, you can work it out, and so can the school across the road.\n\nA man is coming with a ladder.` },
        { who: MKT, subject: "Re: Our sign", text: () => "Before he comes: we've had more people take pictures of it this morning than in the whole of last year. I'm only mentioning it." },
      ] },
    { id: "coffee-machine", weight: 1.2, buzz: [1, "The new coffee machine wants an account, an email address and your date of birth. Somebody has brought a kettle, and is now the most popular person on the floor."],
      mails: [
        { who: OC, subject: "The new coffee machine is here!", text: () => "It does fourteen kinds of coffee! It has a screen! To begin, please make an account." },
        { who: DEV, subject: "Re: The new coffee machine is here!", text: () => "It's asked me to agree to its privacy policy. It's nineteen pages. I only wanted a flat white." },
        { who: LAW, subject: "Re: Re: The new coffee machine is here!", text: () => "I've read them. Please don't agree to page eleven.", wait: 45 },
        { who: CMP, subject: "Re: Re: Re: The new coffee machine is here!", text: () => "I've brought a kettle. It has one button and it wants nothing from me.", wait: 30 },
      ] },

    // ---- people
    { id: "interview", mails: [
        { who: RCR, subject: "A small mix-up", text: () => "The gentleman whom three of you interviewed this morning for the engineering job had come about the photocopier.\n\nAll three of you scored him above eight. He says that the questions were odd, but that everyone was very welcoming.\n\nHe'd like to know when he starts." },
        { who: ENG, subject: "Re: A small mix-up", text: () => "His answer about working under pressure was the best I've heard. I now realise that he meant steam.", wait: 40 },
      ], buzz: [1, "Three people interviewed the photocopier man for an engineering job by mistake. He got eight out of ten."] },
    { id: "consultant", weight: 0.8, q: [3, 20], mails: [
        { who: COO, subject: "The gentleman in the grey suit", text: () => "Does anybody know who the man in the grey suit is? He's been at the end desk for a fortnight. He's very nice. He's been to four of my meetings." },
        { who: VPS, subject: "Re: The gentleman in the grey suit", text: () => "I thought he was yours." },
        { who: CFO, subject: "Re: Re: The gentleman in the grey suit", text: () => "I thought he was an auditor. I've been giving him biscuits.", wait: 25 },
        { who: REC, subject: "Re: Re: Re: The gentleman in the grey suit", text: () => "He's from the firm on the third floor. He says that he pressed the wrong button on his first day, and that nobody said anything, and that ours is the better coffee.", wait: 70 },
      ], buzz: [2, "A man worked here for two weeks before anybody noticed that he belongs to the firm upstairs. Three heads thought he was somebody else's. He had good ideas, too."] },
    { id: "wrong-funeral", weight: 0.6, mails: [
        { who: OC, subject: "The flowers", text: () => "The flowers for the new client's opening day have gone to a funeral, and the flowers for the funeral have gone to the client.\n\nThe client's card says \u201cRest now. You have earned it.\u201d I've rung. They thought it was about the negotiations." },
      ], buzz: [1, "We sent a new client a wreath. The card said \u201cRest now\u201d. They liked it."] },
    { id: "retired-twice", weight: 0.6, mails: [
        { who: HR, subject: "The farewell on Friday", text: () => "Many of you have signed the card for Friday's farewell. It's a lovely card.\n\nNobody is leaving on Friday. I've been through every file. We don't know who started the card. It's had $140 put in it." },
        { who: ACC, subject: "Re: The farewell on Friday", text: () => "I wrote \u201cWe'll never replace you\u201d. I stand by it." },
      ] },
    { id: "marathon", mails: [
        { who: HR, subject: "Wellness week", text: () => "It's wellness week! On Monday there's yoga in the big meeting room. On Tuesday there's a talk on sleep, at seven in the morning." },
        { who: DEV, subject: "Re: Wellness week", text: () => "Could the talk on sleep be later, on account of sleep?" },
        { who: HR, subject: "Wellness week: a correction", text: () => "Yoga is cancelled. The teacher has hurt her back.", wait: 100 },
      ] },
    { id: "prince", weight: 0.7, q: [2, 20], mails: [
        { who: BIL, subject: "An urgent request from our CEO?", text: () => "I've had an email from our CEO, who's in a meeting and can't talk, and urgently needs eight gift cards.\n\nI walked over and asked. Our CEO was eating a sandwich, and needs no gift cards." },
        { who: IT, subject: "Re: An urgent request from our CEO?", text: () => "THIS. This is what I've been trying to say for two years. Everybody do what they did. Walk over. Look for the sandwich." },
      ], buzz: [1, "Somebody pretending to be the CEO asked Payroll for eight gift cards. Payroll went and looked. IT has had it framed."] },

    // ---- somebody turns to the player
    { id: "fish", weight: 1.2, buzz: [1, "Somebody warmed up fish in the break room again. There's talk of a committee."],
      ask: { title: "The fish", who: OM, text: (x) => `Somebody has warmed up fish in the break room, again. ${x.w} has shut the door, opened both windows, and is standing in the corridor with a list. Your name is on it, near the top, because you walked past.\n\n\u201cWas it you?\u201d`,
        ways: [
          ["Say that it wasn't, and that you didn't see who it was", (x) => `${x.w} looks at you for some time, and then writes something small beside your name. \u201cThank you. That's what they all say. One of you is lying, and smells of haddock.\u201d`, {}],
          ["Say that it was you, to end it", (x) => `It wasn't. ${x.w} knows that it wasn't, because it's the third time this month, and you were in a meeting for two of them. \u201cThat was kind, and stupid,\u201d says ${x.w}. \u201cSit down. Have a biscuit.\u201d`, { [OM]: 5 }],
          ["Say that you saw the CFO go in with a box", (x) => `You did see it. ${x.w} thanks you, and goes upstairs. For the rest of the day you hear nothing at all from Finance, and it isn't a restful silence.`, { [OM]: 3, [CFO]: -6 }],
        ] } },
    { id: "collection", ask: { title: "The envelope", who: OC, text: (x) => `${x.w} is standing at your desk with a large envelope and a card. It's for somebody in Billing whom you've never met. Everybody has written something. The card says that they were \u201clike a second mother\u201d.\n\n\u201cPeople are mostly giving ten.\u201d`,
        ways: [
          ["Give ten dollars and write \u201cAll the best\u201d", (x) => `${x.w} thanks you. You're the eleventh person to write \u201cAll the best\u201d. From a distance, it looks like a pattern.`, { [OC]: 2 }],
          ["Say that you don't know them, but that you'd like to, and go and say hello", (x) => `You go up and say hello. They're delighted. They're having a hip done, and they'll be back in three weeks. Nobody had asked. ${x.w} tells the story in the break room, and in it you come out rather well.`, { [OC]: 5, [BIL]: 7 }],
          ["Take the envelope for a moment, and pass it on with nothing in it", (x) => `You pass it on with an expression of having given. ${x.w} has carried a good many envelopes and knows what ten dollars weighs.`, { [OC]: -5 }],
        ] } },
    { id: "karaoke", weight: 0.8, ask: { title: "One more for the song", who: SM, text: (x) => `It's the evening after work, and there's a machine, and a microphone. ${x.w} has sung already and is sweating. There's a second microphone. It's being held out to you.\n\n\u201cCome on. Nobody's any good. That's the point of it.\u201d`,
        ways: [
          ["Take it, and sing badly and with conviction", (x) => `You sing badly and with conviction. There's a video. In it, ${x.w} is crying with laughter, and somebody from Legal is doing the hand movements. On Monday, four people say good morning to you who never had before.`, { [SM]: 7, [PAR]: 4, [AE]: 3 }],
          ["Say no, but hold the coats", (x) => `You hold eleven coats. It's a useful place to be. Everybody comes by, and everybody says something that they wouldn't have at a desk. ${x.w} calls you a coward, warmly.`, { [SM]: 1, [OC]: 3 }],
          ["Say that you've got work to finish, and go", (x) => `It's true, and nobody believes it. The door closes on the second verse.`, { [SM]: -3 }],
        ] } },
    { id: "desk-swap", weight: 0.8, ask: { title: "A question of a chair", who: ACC, text: (x) => `Your chair isn't your chair. Yours didn't squeak. This one squeaks, and leans to the left like somebody with an opinion. Over in Finance, ${x.w} is sitting very still, and very comfortably, and isn't looking at you.`,
        ways: [
          ["Go over and ask, pleasantly, whether there's been a mistake", (x) => `\u201cIs it yours? I thought\u2026 I've had such trouble with my back.\u201d A pause. \u201cYou may have it on Fridays.\u201d You find that you've agreed. You're not sure how it happened, but ${x.w} now saves you a seat at lunch.`, { [ACC]: 6 }],
          ["Wait until they go to lunch, and swap them back", (x) => `You swap them back. The next morning it squeaks again. This goes on for nine days. Neither of you ever says a word about it. It's the closest thing to a friendship that you've got in Finance.`, { [ACC]: 2 }],
          ["Write to the Office Manager, with a photograph", (x) => `The Office Manager writes to everybody, with your photograph attached. Chairs are now to be labelled. ${x.w} labels theirs, in a very clear hand, while looking at you.`, { [ACC]: -6, [OM]: 2 }],
        ] } },
    { id: "wrong-car", weight: 0.6, ask: { title: "You're blocking me in", who: VPS, text: (x) => `${x.w} is at your desk with car keys and a red face. Somebody has parked across the back of the good spaces, and there's a client at the airport. \u201cIt's a grey one. It's you, isn't it?\u201d\n\nYou came by bus.`,
        ways: [
          ["Say that it isn't yours, and go round the office asking whose it is", (x) => `It takes four minutes. It's a cousin of somebody in Support. The client is met on time. ${x.w} says \u201cthank you\u201d, and then, after a moment, your name.`, { [VPS]: 6 }],
          ["Say that you came by bus", (x) => `\u201cThen why are you sitting there?\u201d says ${x.w}, and it's a fair description of the next ten minutes. A taxi is called.`, { [VPS]: -2 }],
          ["Offer to ring the client and say that the car's on its way", (x) => `You ring. The client is having a coffee, and says that it's the first time anybody from a supplier has rung to say they'd be late before they were. ${x.w} tells the story for a week as if it had been the plan.`, { [VPS]: 5 }],
        ] } },
  ];

  // The alarm. `real` is what had been smoking, when something had.
  globalThis.DRILLS = {
    causes: [
      { id: "toast", text: "It was toast. It was one slice, on six, left by somebody who \u201conly went to answer the phone\u201d. The toaster has been spoken to." },
      { id: "popcorn", text: "It was popcorn, in the microwave, on the setting for a chicken. The fire brigade came all the same. They were very nice about it, and took some." },
      { id: "vape", text: "Somebody was smoking in the server room, \u201cbecause it's well ventilated\u201d. It is. That's how the smoke reached all four detectors at once." },
      { id: "candles", text: "It was a birthday cake, under a detector, with one candle for each year. We've all learned something about the detector, and about somebody's age." },
    ],
    // [subject, words], from the office manager when everybody's back. x: secs is how long the last took.
    drill: [
      ["The fire drill", (x) => `Thank you, everybody. That was a drill. We were all out in ${x.secs} seconds.\n\nThree of you finished an email first. One of you brought a laptop, a coat, a bag and a sandwich, and forgot a colleague. The assembly point is the yard, and not the caf\u00e9 beyond the yard.`],
      ["Everybody out: how we did", (x) => `${x.secs} seconds. The aim is ninety. The building would've been gone, but we'd have been very well dressed.\n\nThe man who held the door for everyone was charming, and in a real fire would now be a plaque.`],
      ["The drill", (x) => `It took us ${x.secs} seconds, and it would have been less if the front door had been pulled and not pushed, by eleven people in turn.\n\nIt says PULL. It has always said PULL.`],
    ],
    after: [
      [DEV, "Did we really have to go out? It was very clearly a drill. Real fires don't send a calendar invitation."],
      [SUP, "A customer was on the line when it went. I told her that I had to go because of a fire alarm, and she said that it was the best excuse she'd ever had from us."],
      [VPS, "Two people closed a deal on the grass. Could we have one of these every quarter?"],
      [LAW, "I'd like it noted that I was the only one who walked."],
      [PM, "While we were out there, four of us sorted out in five minutes what we'd been meeting about since spring. It's rather upsetting."],
    ],
  };
}

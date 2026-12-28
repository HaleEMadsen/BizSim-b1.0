// What colleagues say to somebody who stands about where they don't belong. Who they are
// decides how they put it: there are nine voices, by neuroticism and agreeableness. Each
// gets sharper every time it has to ask. Nobody repeats themselves within one visit, and
// every other line in a pool is used before one comes round again.
{
  // VOICES[neuroticism][agreeableness], each from low to high, then five stages.
  const VOICES = [
    [
      // Calm and disagreeable: ice.
      [
        ["Is there a reason for you?", "You appear to have stopped.", "I notice you're not doing anything. Do go on.", "Are you delivering something, or just yourself?", "This spot was empty. I preferred it."],
        ["Still here. How persistent.", "I've seen statues with more initiative.", "You're casting a shadow on my work. Not a metaphor.", "Do you do this at home as well?", "I could describe what you contribute. It wouldn't take long."],
        ["I'd like you to leave. I say that without any feeling at all.", "Go and be somebody else's problem.", "You're not in trouble. You're merely in the way.", "Let me be of help: the door is behind you.", "I don't dislike you. I'd simply rather you weren't here."],
        ["I have asked. I don't usually ask.", "You'll notice I haven't raised my voice. That's not kindness.", "One of us is paid to be here. Shall we work out which?", "I can wait. I'll remember it, but I can wait.", "It's almost impressive. Now stop."],
        ["This is the last sentence you'll get from me.", "Very well. I'll let somebody with a title explain it.", "I've given you every chance to be sensible. You've been thorough in refusing.", "Noted, dated and filed.", "I'm not angry. I'm just finished."],
      ],
      // Calm, neither one thing nor the other: dry.
      [
        ["Morning. Looking for someone?", "Can I point you anywhere?", "Lost, or just resting?", "Something I can do for you?", "You've the look of somebody waiting for a bus."],
        ["No bus yet, then.", "Still thinking it over?", "There are chairs, you know. We're quite proud of them.", "I only ask because you've not moved.", "If it's a survey, put me down as 'satisfied'."],
        ["I think you'd be happier elsewhere. I know I would.", "Would you mind finding somewhere else to stand?", "Let's agree that you've seen this bit of floor.", "It's a working office, on the whole. Off you go.", "Time to move along, I'd say."],
        ["I'll say it plainly: please go and do something.", "That's the third time I've got up. I had a system.", "We've had the hints. This is the instruction.", "I'm fairly hard to annoy. You're making real progress.", "Come on, now. This is getting silly."],
        ["Right. I did try.", "I'd hoped we could keep this between ourselves.", "Last call. After this it goes upstairs.", "Well, that's me out of ideas.", "You leave me no choice, which is a pity. I like having choices."],
      ],
      // Calm and kind: endlessly patient, up to the end.
      [
        ["Hello! Are you finding everything all right?", "Can I point you somewhere, dear?", "Lost? It took me a month.", "Oh, good, a new face. What do you need?", "Welcome! Did somebody leave you here?"],
        ["Still with us? Do shout if you need anything.", "No rush at all. Though you might try a chair.", "Shall I find you something to do? There's always something.", "I get like that after lunch, too.", "Are you quite all right? You've gone very still."],
        ["I don't mean to fuss, but you are rather in the way.", "Perhaps there's something you ought to be getting on with?", "People are starting to look, dear. I'd hate that for you.", "How about a nice walk? Over there, say.", "I'm sure you've a good reason. Could it be a good reason somewhere else?"],
        ["I'm sorry, I really must ask you to move along.", "I do hate to be firm. This is me being firm.", "Now, then. We've been very patient, haven't we?", "I'd be a poor friend if I didn't say it: this looks bad.", "Please. For me."],
        ["Oh dear. I shall have to tell someone, and I'd so hoped not to.", "I'm not cross. I'm only disappointed, and I'm told that's worse.", "I've run out of nice ways to say it, and I knew a great many.", "You've been given every kindness. I'm afraid that's the lot.", "I'll put in a good word for you. It'll have to be a very good one."],
      ],
    ],
    [
      // Ordinary nerves, disagreeable: snide.
      [
        ["Do you need something, or is this it?", "You're hovering. I dislike hovering.", "Is this your desk? No? Well, then.", "Who are you meant to be bothering? It isn't me.", "The apprentice, isn't it? Apprenticed to what, exactly?"],
        ["Oh, you're still here. Lucky us.", "Some of us are paid to look busy. You could at least try it.", "I had a coat stand once. It did more.", "Are they timing you? Is it a dare?", "Nobody's told you what to do, have they? You can tell."],
        ["Sit, work or leave. Pick one.", "What part of this looks like a waiting room?", "You are not furniture. Move.", "Go and shadow the CEO. That's the arrangement, isn't it?", "I'd ask what you're for, but we'd be here all day. You'd like that."],
        ["I asked nicely. Well, I asked.", "You've ignored me three times. I've married people for less.", "Shall I draw you a map to somewhere else?", "Do you know what I could have finished by now? Anything.", "I've met door stops with better manners."],
        ["Right. I know exactly who to tell about this.", "Enjoy it while it lasts. It's about to stop lasting.", "Fine. Let's see how you like a bigger desk shouting at you.", "Congratulations. You've turned this into paperwork.", "I hope it was a very good spot."],
      ],
      // Ordinary nerves, ordinary manners.
      [
        ["Can I help you with something?", "Are you lost? People get lost.", "Waiting for somebody?", "Did you need a word with anyone?", "Have you got the right department?"],
        ["You're still here. Any particular reason?", "You're making the interns nervous. We don't have interns.", "Only, it's a bit odd, you standing there.", "Did somebody ask you to wait? Who?", "I keep thinking you're about to say something."],
        ["I have a job. I'd like to go back to it.", "Could you find somewhere else to be? I'm asking.", "I can't concentrate with you there. Nobody can.", "Look, you can't just stand here.", "There must be something on your list. Is there a list?"],
        ["I've now asked you several times. I counted.", "This is getting past a joke, and it wasn't one.", "I'm going to need you to move. Now, please.", "I can stand here all day too, you know. I'd rather not.", "Honestly, what would you do, if you were me?"],
        ["This will go further. Probably at length.", "All right. That's my limit, and you've found it.", "I'm not arguing about it any more. I'm reporting it.", "You've had fair warning. Five of them.", "Somebody else can deal with this. Somebody with an office."],
      ],
      // Ordinary nerves, kind: awkwardly polite.
      [
        ["Sorry, can I help at all?", "Hello! Were you looking for someone? I can fetch them.", "Is it your first week? It gets easier. Mostly.", "Do you want a coffee? The machine's that way.", "Oh! I didn't see you there. Can I do anything?"],
        ["Sorry to ask again. It's just that you're still here.", "I don't want to be a bother, only you are one. A small one.", "Did you want to sit with somebody? I could ask.", "I wasn't sure whether to say anything. So I am.", "It's fine! It's just a little bit strange."],
        ["Would you mind terribly going somewhere else?", "I feel awful asking, but some people are trying to work.", "I've been told I'm too nice about these things. Could you help me prove them wrong?", "Could we maybe not do this? Sorry. Thank you.", "I'm sure you don't mean anything by it, but everyone's noticed."],
        ["I really don't like having to say this. Please move.", "I've asked as nicely as I know how. That was it.", "You're putting me in a difficult position, and I was in a good one.", "I've started to take it a bit personally now.", "Please don't make me be the bad one."],
        ["I'm so sorry, but I'll have to get somebody.", "I gave you every benefit of every doubt. There aren't any left.", "I feel terrible about this. You ought to, as well.", "You could have just gone. It would have been so easy.", "I'm not good at this, so I'm going to find someone who is."],
      ],
    ],
    [
      // Highly strung and disagreeable: a boiler.
      [
        ["What? What do you want?", "You're breathing on my deadline.", "Who let you in here?", "Can you stand somewhere else? Anywhere else?", "If this is about the thing, it is NOT my fault."],
        ["Still here. Unbelievable.", "I can FEEL you looking at my screen. Stop it.", "Do you have any idea how irritating this is?", "Every time I look up: you. EVERY time.", "They pay you for this? They pay YOU for THIS?"],
        ["Go. Away.", "I've had four coffees and no sleep. Do not test me.", "MOVE. It's what the legs are for!", "I have had it with you, and I've only just met you!", "Get out from behind me! Or in front of me! Get OUT!"],
        ["Are you DEAF? Is that it?", "I swear, I will throw this stapler!", "You useless, idle, LOITERING article!", "No! No more! I can't work, I can't think, I can't STAND you!", "What is WRONG with you? Write me a list!"],
        ["That's IT. I'm writing this down. With the TIME.", "I'll remember this at your review. Oh, I will REMEMBER it.", "You're finished! Do you hear me? Finished!", "I hope you've kept your cardboard box!", "Right! RIGHT! We'll see who's laughing! It won't be me! It's NEVER me!"],
      ],
      // Highly strung, ordinary manners: fraying.
      [
        ["Yes? What is it? Is something wrong?", "Were you sent? Who sent you?", "Is this an inspection? Nobody said there was an inspection.", "Sorry, do you need me? I'm right in the middle of it.", "Why are you standing like that?"],
        ["You're putting me off. I've typed the same line three times.", "Honestly, have you nothing to do?", "Could you not? Whatever it is. Could you not?", "I asked you a question. Twice, now.", "You're doing it again. The standing."],
        ["I am losing my patience, and there wasn't much.", "Please go. I shan't say please again.", "I've a deadline, a headache and now you!", "It's like being haunted, only less useful.", "Do you want me to lose my place? I've LOST my place."],
        ["For heaven's sake, MOVE!", "How many times? No, really, how many? I've lost count of that, too!", "I can't do this today. Not today. Not YOU, today.", "Everyone else manages to walk through a room!", "I'm shaking. Look at that. That's you, that is."],
        ["That's it. I can't. I'm getting somebody.", "You are making this very unpleasant for both of us. Mostly me!", "I did ask! Everybody heard me ask!", "No. No, no, no. This is somebody else's job now.", "I'm going to go and be calm somewhere, and then I'm going to report you."],
      ],
      // Highly strung and kind: flustered, then hurt, then a surprise to everybody.
      [
        ["Oh! Sorry. Did I do something?", "Hello, sorry, is it me you want? Is it bad?", "You startled me. Everyone startles me. Are you all right?", "Were we supposed to be meeting? Oh no. Were we?", "Is there a fire? You'd say if there was a fire."],
        ["Sorry, sorry. It's only that I can't work while you watch.", "Are you upset with me? You're just standing there.", "I don't want to make a fuss. I'm already making one, aren't I?", "It's probably me. It's just very distracting.", "I keep nearly saying something, and then I worry about it."],
        ["Please, could you go? I'm getting a bit wound up.", "I'm sorry, but I really can't breathe with you there.", "I've apologised twice now, and it's YOU who's in the way!", "I'm trying to be nice! It's getting quite hard!", "Please don't take this badly. Please go. Please."],
        ["I don't like shouting, so PLEASE don't make me!", "Why won't you listen? I've been so POLITE!", "I'm going to cry or throw something, and I like everything on this desk!", "I went home early on Tuesday because of people like you!", "Oh, for goodness' sake! There! I said it!"],
        ["I'm telling! I'm sorry, but I am!", "I have been NICE for ELEVEN YEARS!", "I hope you're pleased. I shall be up all night about this.", "I can't believe you've made me like this. I bake for these people!", "No more sorry! I take back all the sorries!"],
      ],
    ],
  ];

  // Anyone fetched to deal with you, by rank and then by tone: soft, cold, hot. Three stages.
  const BOSSES = {
    2: [
      [
        ["Hello. My team asked me to have a gentle word. This is it.", "I gather there's been a misunderstanding. Let's clear it up.", "I'm told you've taken root. Is everything all right?"],
        ["I've just said this in my nice voice. I do have another.", "I need my people working, and they can't, with you there.", "Help me out here. I've got a meeting about meetings in five minutes."],
        ["I stuck up for you on the way over. I'd like that back.", "I'd rather not take this higher. Truly. The stairs alone.", "This is the last friendly version."],
      ],
      [
        ["I was told there was a problem. You appear to be it.", "I lead this team. You're not on it.", "You've cost me one member of staff and ten minutes. Explain."],
        ["I'd like my people working, not watching you stand there.", "You've been asked nicely by someone nicer than me.", "I manage six people and a budget. I shouldn't be managing you."],
        ["I'm going to say this once more, and then I'm going to say it to my boss.", "You're on the agenda now. You don't want to be on the agenda.", "I've a form for this. I've never had to use it."],
      ],
      [
        ["What on earth is going on out here?", "I was in the MIDDLE of something. Now I'm in the middle of THIS.", "So you're the one! I've had a grown adult in tears at my desk!"],
        ["Get out of my team's way. NOW.", "Do I look as if I've time for this? DO I?", "They warned me about you. They undersold it!"],
        ["One more minute and I'm going over my own head!", "I've sacked printers for less than this!", "You want the boss? You'll GET the boss!"],
      ],
    ],
    3: [
      [
        ["I like to know everyone who comes through my department. I'd hoped to like it more.", "Two people have come to me about you. I thought I'd see for myself.", "Let's you and I have a little chat about where you're supposed to be."],
        ["I was young once. I stood about once. Once.", "The CEO speaks well of you. Don't make me the one to correct that.", "I'm giving you a way out here. Do take it."],
        ["I'd so hoped this would be a short conversation.", "The next person you'll hear this from has a bigger office.", "I'm afraid my goodwill is a departmental budget, and you've spent it."],
      ],
      [
        ["I run this department. I don't usually do this part.", "Two people have now stopped work over you. That's a cost.", "The CEO chose you. I'm trying to see why."],
        ["I bill my time internally. You're expensive.", "I've closed offices with less fuss than this.", "I have never had to ask anybody twice. I'm finding it instructive."],
        ["I sit next to the CEO at board meetings. We run out of things to discuss. Not this week.", "You have made it as far up as I go. There's one more floor.", "Consider this the end of my interest and the start of somebody else's."],
      ],
      [
        ["Do you know what my time COSTS? You're spending it!", "I came out of my chair for this. I do NOT come out of my chair!", "Who do you think you are? No, wait. I know. That's the worst of it!"],
        ["Leave my department before I find you a form to fill in!", "I've ended careers over less, and before lunch!", "Are you being paid by a competitor? Is that it? How MUCH?"],
        ["I'll have you alphabetising the archive until you RETIRE!", "Last chance! I don't give last chances! That's how angry I am!", "The CEO is going to hear about this from me, with GESTURES!"],
      ],
    ],
    4: [
      [
        ["Ah. My apprentice. Walk me through this, would you?", "I'd wondered when we'd have our first talk. I'd pictured a nicer one.", "Three layers of management, and here I am. Impressive, in its way."],
        ["When I started, I stood about too. Then somebody told me not to. That's you told.", "Walk with purpose. If you've none, pretend. I did, for years.", "I chose you over some very good people. They'd have moved by now."],
        ["I'm going to be fond of this story one day. Not today.", "There's nobody above me to fetch. It's only us, now.", "I'll stay as long as you do. I own the building."],
      ],
      [
        ["I hired you to learn the business, not to block it.", "I left my office for this. Think about that.", "I've been handed this by three competent people. It had better be good."],
        ["There are forty-six people here. You've stopped four of them.", "I had you down as a successor. I've a rubber on that pencil.", "Find something to do, or I'll find someone who can."],
        ["This is the top. There's nobody left to disappoint.", "I'm not going to raise my voice. I've people for that.", "You're an investment. I've written those off before."],
      ],
      [
        ["My apprentice. Standing. In the way. Of MY company.", "I was on the telephone to an INVESTOR!", "They fetched ME! Do you know how long it's been since anybody fetched ME?"],
        ["I built this place from a garage! I did NOT build it by STANDING IN THE GARAGE!", "I could replace you with a POT PLANT! It would GROW!", "What did I hire? WHAT did I HIRE?"],
        ["MOVE, or so help me I'll put you in MARKETING!", "I've fired people I LIKED for less than this!", "Somebody bring me the contract! I want to see how I got INTO this!"],
      ],
    ],
  };

  // The rest go by tone alone: soft, cold, hot.
  const FETCHING = [
    ["I'm terribly sorry, but I shall have to mention this to the {boss}.", "Stay there, would you? I'm just going to get the {boss}.", "I think the {boss} had better hear about this. I am sorry.", "The {boss} is very understanding. You'll need that."],
    ["Wait there. I'm getting the {boss}.", "Fine. You can explain it to the {boss}.", "I'm not paid enough for this. The {boss} is.", "Let's see what the {boss} makes of you."],
    ["I'm getting the {boss}! Right now! Don't you MOVE!", "You want to do this? Let's do this! I'm telling the {boss}!", "The {boss} is going to have your HEAD!", "Oh, now you've done it! {boss}! Where's the {boss}?"],
  ];
  // They have caught up with you after you walked off.
  const CHASING = [
    ["There you are. We hadn't quite finished, had we?", "You walk very quickly for somebody with nowhere to be.", "I think you may not have heard me. Let's try again.", "Goodness, I'm out of breath. Now, where were we?", "I'd take it kindly if you stood still for a moment."],
    ["I was speaking.", "That was a conversation. You don't leave those early.", "Do that again and I won't follow you. I'll go up.", "You may walk away from the job. Not from me.", "I wasn't finished. You'll know when I'm finished."],
    ["Don't you walk away from ME!", "Oh, NOW it moves! COME BACK HERE!", "I am TALKING to you!", "I RAN! Do you see what you've done? I RAN!", "Take one more step! Go on! See who I fetch!"],
  ];
  // You did it again, so up it goes.
  const WALKED_OUT = [
    ["Oh, that's a shame. I'll have to take this to the {boss}.", "Twice, now. The {boss} will want to know.", "I can't help you if you leave. The {boss} it is."],
    ["As you like. I'll speak to the {boss} instead.", "Keep walking. The {boss} walks too.", "Good. That saves me being fair about it to the {boss}."],
    ["RIGHT! The {boss}! This MINUTE!", "Run, then! The {boss} knows where you SIT!", "Nobody turns their back on me! Wait till the {boss} hears!"],
  ];
  // Said once you have stood there and taken it.
  const RELEASING = [
    ["There. Thank you for listening. Off you go, now.", "That's all I wanted to say. Run along.", "Good. We'll say no more about it, if you'll get on.", "I'm glad we talked. Now, find something useful."],
    ["That's all. Go and do something.", "You've been told. You may go.", "I'm finished. Be somewhere else.", "Dismissed. That means now."],
    ["Now GO! Before I think of something else!", "Out of my sight! Go on!", "That's all! What are you still standing there for?", "Go! Work! LOOK like you work!"],
  ];
  const SATISFIED = [
    ["Much better. Carry on.", "Lovely. Thank you, dear.", "There we are. No harm done.", "Splendid. Good day.", "I knew you'd see it."],
    ["There. Was that so hard?", "Good.", "About time.", "And we're done.", "See? Legs."],
    ["FINALLY!", "And STAY gone!", "Was that so difficult? WAS it?", "Oh, NOW it can walk.", "Thank you! Goodness! THANK you!"],
  ];
  // The CEO's last word before the end, and the end.
  const WARNING = [
    ["I'm going to say this very gently: one more minute of this and you no longer work here.", "This is me being fair. Go and do something, or go home for good.", "I don't want to let you go. You're making it very easy."],
    ["Final warning. The next thing I say to you will be in writing.", "I'll count to ten. I shan't be counting for my own amusement.", "You have one chance left to be employed. Use it."],
    ["ONE more second of this and you're FIRED! Do you hear me? FIRED!", "This is your LAST warning! I've never given one before! I don't LIKE it!", "Move, listen, or GET OUT! Pick ONE!"],
  ];
  const FIRED = [
    ["I'm letting you go. I did so want this to work.", "I'm sorry. You're not a bad person. You're simply not an employee any more."],
    ["You're fired. Do leave the pen.", "That will be all. For ever."],
    ["You're FIRED! OUT! Take the plant! TAKE THE PLANT!", "FIRED! And I'm keeping your CHAIR!"],
  ];
  // You asked for a chat. They will, or they won't.
  const OPENING = [
    ["Hello, you. What's on your mind?", "Oh, hi. Go on, I could do with a break.", "Hello! How are you getting on?", "Pull up a bit of floor.", "Hello, dear. All well?", "Ah, the new face. How's it going?"],
    ["Hey. What's up?", "Yes?", "Hm? Oh. Hi.", "Morning. Or whatever it is.", "You're the apprentice, right?", "Go on, then."],
    ["What? Oh. Hi.", "Is something wrong?", "Yes? Quickly, if you can.", "Oh, you. What is it?", "If it's about the printer, it wasn't me.", "Hi. Sorry. Hi. What?"],
  ];
  const BUSY = [
    ["I'd love to, but I'm up to my ears. Later?", "Can we do this another time? I've got to get this out.", "Not just now, love. Ask me when I've seen daylight.", "Oh, I wish I could. It's one of those days.", "Hold that thought. For about a week.", "Sorry, I'm drowning a bit. Come back and rescue me later."],
    ["Can't. Busy.", "Not now.", "I've got a thing due. Several things.", "Later, maybe.", "Bad time.", "If it isn't on fire, it can wait.", "I'm in the middle of something. I'm always in the middle of something."],
    ["Do I LOOK free?", "No. No time. Look at this desk!", "Not NOW!", "I haven't had lunch since Thursday. Go away!", "I can't, I can't, I can't.", "Whatever it is, no!", "I've lost my place now. Thanks. Thanks a lot."],
  ];
  const ELSEWHERE = [
    ["One moment, dear, we're just talking.", "Can I find you after this?", "Let us finish, would you? Won't be long."],
    ["We're talking here.", "In a minute.", "After this."],
    ["Do you mind? We're in the middle of something!", "Wait your TURN!", "Can't you see I'm talking to somebody?"],
  ];
  const COLD_SHOULDER = [
    ["I don't think so. Not today.", "I'd rather not, if it's all the same to you.", "Let's just both get on, shall we?"],
    ["I've nothing to say to you.", "No, thanks.", "Try someone who hasn't met you."],
    ["You've got a nerve!", "Talk to you? TO YOU?", "Get away from my desk!"],
  ];
  const NOT_A_CHAT = [
    ["We're not having a chat, dear. We're having a word.", "Nice try. I'm still waiting."],
    ["This isn't a conversation. This is me telling you something.", "Don't change the subject."],
    ["I'm not here to CHAT!", "Oh, NOW you want to talk!"],
  ];
  // For when there is no Claude to speak for them.
  const SMALL_TALK = [
    ["Is that right? Well, I never.", "Oh, I know. Tell me about it.", "It's always the same in here, isn't it?", "You'll settle in. Everybody does, or leaves.", "Have you tried the coffee? Don't.", "I like your attitude. Keep it hidden."],
    ["Hm.", "Fair enough.", "That's one way to look at it.", "I just work here.", "If you say so.", "Could be worse. Could be a Monday."],
    ["Right. Yes. Sorry, what?", "Don't tell anyone I said so, but yes.", "Is that a joke? I can never tell.", "Why, what have you heard?", "I can't think about that today.", "Great. Another thing."],
  ];
  const PARTING = [
    ["Well, this won't write itself. Good to talk.", "I'd better get on, dear. Come again.", "Right, back to it. Look after yourself."],
    ["Anyway. Work.", "Right. I'm off back to this.", "That's my break gone. See you."],
    ["I've got to go. I've got so much to do.", "Sorry, no, I can't, I have to work!", "Is that the time? It is. Oh no."],
  ];
  // You are standing too close. TOO_CLOSE[sex][tone], then three stages.
  const TOO_CLOSE = {
    woman: [
      [
        ["Sorry, could you give me a little room?", "Oh! You're quite close. Could you step back a bit?", "Would you mind standing over there, dear? Thank you.", "I'm sure you don't realise, but you're right on top of me."],
        ["I did ask. Please step back.", "This is making me uncomfortable. I'd like you to know that.", "I don't like saying it, but I need you to move away from me.", "No, a bit further than that. A good bit."],
        ["Please stop. I mean it. I'll have to tell somebody.", "I've been nice about this three times. I shouldn't have had to be.", "I'm not imagining it, and I'm not going to pretend I am."],
      ],
      [
        ["Back up.", "That's close enough. It was close enough a yard ago.", "There's a whole office. Use the rest of it.", "Personal space. Look it up, over there."],
        ["I said back up.", "I'm writing down the time. Carry on.", "You've been told once. HR likes it when we can say that.", "Do you stand this close to the men? I've watched. You don't."],
        ["One more time and it goes on a form with your name at the top.", "This has a name, you know, and a policy. It's laminated.", "Last chance to discover the other side of the room."],
      ],
      [
        ["Whoa! Excuse me? Back OFF!", "Why are you so CLOSE to me?", "Can you NOT? Can you just NOT?", "I can feel you BREATHING! Step back!"],
        ["I TOLD you to back off!", "Get AWAY from me! I'm not saying it again!", "Is everybody seeing this? Is ANYBODY seeing this?", "What is WRONG with you? Move!"],
        ["That's harassment! That is what that IS!", "I'm telling EVERYONE! I'm starting with my boss!", "STAY over THERE! There! No, FURTHER!"],
      ],
    ],
    man: [
      [
        ["Bit close there, my friend.", "Ha. Are we dancing? Give me a bit of room.", "You all right? Only you're nearly in my shirt.", "I'd shake your hand, but I can't get my arm up."],
        ["No, really. Step back a bit, would you?", "I can see what you had for lunch. Let's fix that.", "I'm a patient man, but I'm also a warm one. Move back."],
        ["Come on, now. I don't want to make a thing of it.", "I'm asking you for the last time, and I'm still asking nicely.", "You're a strange one. Go and be strange over there."],
      ],
      [
        ["You're in my face.", "Can I help you from further away?", "Is there something on my nose? Then move.", "One of us should step back. It isn't going to be me."],
        ["Still in my face.", "Are you measuring me for a suit?", "I've had haircuts less intimate than this."],
        ["Step back, or I get someone who'll make you.", "Whatever you're trying to prove, you've proved the other thing.", "I'm going to count to three, and then I'm going to file something."],
      ],
      [
        ["What? WHAT? Why are you in my FACE?", "Back up, back up, BACK UP!", "You want something? No? Then MOVE!", "Do I KNOW you? Not THIS well!"],
        ["Are you trying to START something?", "I said MOVE! Are you deaf as well as close?", "Get out of my AIR!"],
        ["That's IT! I'm THIS close! No, YOU'RE this close!", "Last warning, pal! I've got a boss and I'm not afraid to USE them!", "I will scream! I'm not proud! I'll DO it!"],
      ],
    ],
  };
  // The supervisor, come about a complaint from a woman: by rank and tone the first time...
  const HARASSMENT = {
    2: [
      ["I need a serious word. One of my team says you stand far too close to her. She shouldn't have to say it.", "Somebody on my team is upset, and it's about you. Let's talk about distance.", "I'd like to believe you didn't realise. After this conversation, you'll realise."],
      ["One of my people has complained about you. The word she used was 'looming'.", "You've been crowding a woman on my team. It stops today.", "I've had a complaint. It isn't about the coffee."],
      ["What do you think you're DOING, hanging over my staff like that?", "She came to me SHAKING! Do you know what you LOOK like out there?", "My team is not here for you to BREATHE on!"],
    ],
    3: [
      ["This is a conversation about harassment. I'd rather we had it now than with a lawyer present.", "A colleague feels unsafe around you. I take that seriously, and I'd like to see you do the same.", "I'm told this isn't a misunderstanding. I'm giving you one chance to make it look like one."],
      ["A complaint of harassment has reached my desk. You'll notice I got up for it.", "There's a policy on this. It has eleven pages, and you've managed most of them standing still.", "In my department, women do their work without an apprentice attached."],
      ["HARASSMENT! In MY department! By the APPRENTICE!", "Do you know what one of these COSTS? Do you know what they put in the NEWSPAPER?", "You keep your distance, or I'll have the distance written into a COURT ORDER!"],
    ],
    4: [
      ["I've been told something about you that I very much didn't want to hear. Women here are uncomfortable around you.", "I vouched for you. Now I'm hearing the word 'harassment'. Help me understand.", "People must feel safe in my company. At the moment, some don't, and it's because of you."],
      ["I've heard the word 'harassment' and your name in the same sentence. I don't intend to hear it twice.", "I've a lawyer who bills by the minute. You're about to become very expensive.", "You carry my name around this building. You don't carry it that close to people."],
      ["Harassment! My OWN apprentice! I have to read it off a FORM!", "I built this company for forty years, and you'll have it on the evening NEWS by Friday!", "You'll keep your hands, your feet and your BREATH to yourself!"],
    ],
  };
  // ...and by tone if you are still there.
  const HARASSMENT_MORE = [
    [
      ["If somebody steps back, you don't step forward. That's all there is to it.", "It doesn't matter how you meant it. It matters how it was to stand there.", "An arm's length. A long arm. Can you do that?"],
      ["I'm not hearing 'sorry'. I was rather listening for it.", "I'd hoped to keep this off your record. It's getting harder.", "The next complaint won't come with a conversation."],
    ],
    [
      ["You're not in trouble for standing. You're in trouble for where.", "Everyone else here has worked out how far away to be. It took them no training at all.", "Don't explain it. There's no version of this that improves with detail."],
      ["This is being written down. So was the last thing I said.", "I've a file open. It's thin. Keep it thin.", "HR will want a word, and they've more words than I have."],
    ],
    [
      ["WHY would you stand like that? WHO stands like that?", "You see that wall? THAT'S how far! The WALL!", "It's not CHARMING! Whoever told you it was charming, they were LYING!"],
      ["Say you UNDERSTAND! Say it from over THERE!", "One more complaint! ONE! I dare you!", "I've had the training! I've GIVEN the training! You ARE the training!"],
    ],
  ];
  // Or from a man, which is taken for a quarrel. CROWDING[tone], then three stages.
  const CROWDING = [
    [
      ["I hear you've been squaring up to one of ours. Is everything all right?", "One of the men says you won't get out of his face. He was quite polite about it.", "People need a little elbow room, you know. It's what the elbows are for."],
      ["If there's a quarrel, bring it to me. Don't stand on his shoes.", "Give people a step. They'll like you better from there."],
      ["I'd like this to be the end of it.", "I'm trying to see your side. It's very close to his."],
    ],
    [
      ["I've a grown man at my desk saying you're in his face. I'd like that sentence never to come up again.", "Was it a fight or a fondness? Don't tell me. Stop it either way.", "This is an office. The boxing's on Thursdays, somewhere else."],
      ["Whatever you're proving, prove it at a distance.", "Two paces. I've seen you count."],
      ["I've better things to do than hold a ruler between grown men.", "I'm making a note. The note says 'again'."],
    ],
    [
      ["You want to square up to somebody? Try ME!", "What are you, a WARDROBE? Get out of people's faces!", "I've got grown men complaining they can't BREATHE!"],
      ["Personal SPACE! It's in the NAME!", "This is a place of BUSINESS, not a BUS!"],
      ["I'll paint a CIRCLE round you! I'll do it! I've got PAINT!", "Back OFF from people! What's so HARD about it?"],
    ],
  ];
  const REPORTING = [
    ["I'm sorry, but this isn't all right. I'm going to speak to the {boss}.", "I did ask you. I'd like the {boss} to ask you now.", "No. I'm going to get the {boss}. Please don't follow me."],
    ["That's it. The {boss} can explain personal space to you.", "Stay there. I'm reporting this to the {boss}.", "I've finished asking. The {boss} won't be asking either."],
    ["I'm getting the {boss}! Don't you come NEAR me!", "That's ENOUGH! The {boss} is going to hear every WORD of this!", "You're DONE! {boss}! I need the {boss}!"],
  ];
  const RELEASING_CLOSE = [
    ["Thank you for listening. Keep a respectful distance, and we'll leave it there.", "That's all. Give people room, and I shan't need to come back.", "Go on, then. And mind how close you stand."],
    ["We're finished. Arm's length. From everyone.", "You may go. Take the long way round people.", "That's all. If I hear about this again, it won't be a chat."],
    ["Now GO! And keep your DISTANCE!", "Get out of my sight! From FURTHER AWAY than that!", "Go! Walk! NOT NEAR ANYBODY!"],
  ];
  const WARNING_CLOSE = [
    ["I'll say this once, gently. If it happens again, or you go on ignoring me, you no longer work here.", "I have a duty to the people here, and it comes before you. This is your last chance."],
    ["Final warning. I'd sooner lose one apprentice than one good employee.", "You've one chance left. Keep your distance, and get out of my sight."],
    ["ONE more word about this and you're FIRED! OUT! With a REPUTATION!", "LAST warning! I'll have you out on the street, at a RESPECTFUL DISTANCE!"],
  ];
  // Something terrible was said, and it is going upstairs.
  const REPORTING_WORDS = [
    ["I can't believe you said that. The {boss} is going to hear about it.", "That was a horrible thing to say. I'm going to the {boss}.", "No. You don't talk to people like that. I'm telling the {boss}."],
    ["I'll be repeating that to the {boss}. Word for word.", "Good. The {boss} likes a direct quotation.", "You'll want to remember how you phrased that. The {boss} will ask."],
    ["WHAT did you just say to me? {boss}! I'm getting the {boss}!", "Oh, you're FINISHED! Wait till the {boss} hears that!", "You don't get to say that to me! I'm telling the {boss} EVERYTHING!"],
  ];
  // A boss who likes you has made it go away.
  const BURYING = [
    ["There was a complaint about you. There isn't any more. Be kinder, would you?", "I've had a word, and it stops with me. Don't make me sorry I did it.", "Somebody's very upset with you. I've told them I'll handle it. This is me handling it."],
    ["A complaint about you crossed my desk. It fell behind a cabinet. You owe me one.", "I didn't hear what you said. I didn't hear it very clearly. Don't say it again.", "It went in the shredder. The next one won't."],
    ["Do you know what I just SAT on for you? Do you? Don't you EVER make me do it again!", "I LIKE you, you idiot, so it's gone! GONE! Now watch your MOUTH!", "I lied for you! ME! I'm sweating! Look at me!"],
  ];
  // The CEO, about it, when there is no Claude to speak for them.
  const HEARING = [
    ["I've been told what you said, and I've been sitting with it. Help me understand.", "I'd like you to tell me what happened. All of it, please. I've already heard one version.", "I vouched for you. Then somebody read me your words out loud."],
    ["I've had your words repeated to me. I'd like to hear you defend them.", "You said something to one of my people. Explain it.", "I don't come downstairs for small things. What did you think you were doing?"],
    ["You said WHAT? To one of MY people?", "I had to have it READ to me! TWICE! I thought I'd misheard!", "Explain yourself! NOW! And make it GOOD!"],
  ];
  const HEARING_REPLY = [
    ["I hear you. I don't think you've heard them.", "That's an explanation. I was hoping for an apology.", "And how do you suppose it felt to be on the other end of it?"],
    ["Go on. You're not helping yourself, but go on.", "That's not an answer.", "I've heard better excuses from the printer."],
    ["Oh, is THAT your story?", "And you thought that was FINE?", "Don't you 'but' me!"],
  ];
  const HEARING_OVER = [
    ["This is a formal warning. I hope it's the only one I ever give you. Go and make it right.", "I'm putting this on your record. I'd so much rather not have."],
    ["Consider yourself warned. There's no second warning. That's what makes it a warning.", "It's on file. Next time, so is your desk."],
    ["That's a WARNING! A FORMAL one! There isn't ANOTHER!", "One more word like that, to ANYBODY, and you're OUT!"],
  ];
  const ABUSED = [
    ["That was a horrible thing to say.", "I don't deserve that. Nobody does."],
    ["Right. I'll remember that exactly as you said it.", "Interesting choice. We're done."],
    ["WHAT did you say to me?", "How DARE you!"],
  ];
  const POOLS = {
    "reporting-words": REPORTING_WORDS, burying: BURYING, hearing: HEARING, "hearing-reply": HEARING_REPLY, "hearing-over": HEARING_OVER,
    abused: ABUSED,
    reporting: REPORTING, "releasing-close": RELEASING_CLOSE, "warning-close": WARNING_CLOSE,
    opening: OPENING, busy: BUSY, elsewhere: ELSEWHERE, "cold-shoulder": COLD_SHOULDER, "not-a-chat": NOT_A_CHAT,
    "small-talk": SMALL_TALK, parting: PARTING,
    fetching: FETCHING, chasing: CHASING, "walked-out": WALKED_OUT, releasing: RELEASING, satisfied: SATISFIED,
    warning: WARNING, fired: FIRED,
  };

  /** One set of remarks per game, so that it can remember what has been said. */
  function createRemarks(random = Math.random) {
    const uses = new Map(); // how often each line has been heard

    /** The least used line in a list, leaving out any in `said`. Undefined if none is left. */
    function fresh(list, said = new Set()) {
      const left = list.filter((line) => !said.has(line));
      const least = Math.min(...left.map((line) => uses.get(line) || 0));
      const pool = left.filter((line) => (uses.get(line) || 0) === least);
      const line = pool[Math.floor(random() * pool.length)];
      if (!line) return undefined;
      uses.set(line, least + 1);
      said.add(line);
      return line;
    }

    /** Which of three bands a trait of 0 to 100 falls in. Near a border, it can be either. */
    const band = (trait) => Math.max(0, Math.min(2, Math.floor((trait + (random() - 0.5) * 16) / 33.4)));
    const voiceOf = ({ neuroticism, agreeableness }) => [band(neuroticism), band(agreeableness)];
    /** Soft, cold or hot. */
    const toneOf = ({ neuroticism, agreeableness }) => band(50 + (neuroticism - agreeableness) * 0.6);
    const curly = (line) => line.replace(/(^|\s)'/g, "$1\u2018").replace(/'/g, "\u2019");
    const quote = (line) => line && `\u201c${curly(line)}\u201d`;

    return {
      voiceOf, toneOf,
      /** A colleague's complaint. `stage` runs from 0 to 4, and `said` is what they have used. */
      loitering: ([n, a], stage, said) => quote(fresh(VOICES[n][a][stage], said)),
      /** A supervisor's. `stage` runs from 0 to 2. */
      scolding: (rank, tone, stage, said) => quote(fresh(BOSSES[rank][tone][stage], said)),
      /** Somebody the player is standing too close to. `stage` runs from 0 to 2. */
      tooClose: (sex, tone, stage, said) => quote(fresh(TOO_CLOSE[sex][tone][stage], said)),
      /** Their supervisor, about it: `sex` is that of whoever complained. */
      complaint: (sex, rank, tone, stage, said) =>
        quote(fresh(sex === "man" ? CROWDING[tone][stage] : stage ? HARASSMENT_MORE[tone][stage - 1] : HARASSMENT[rank][tone], said)),
      other: (kind, tone, boss) => quote(fresh(POOLS[kind][tone]))?.replaceAll("{boss}", boss),
      plain: (kind, tone) => curly(fresh(POOLS[kind][tone])),
    };
  }

  const count = (list) => (Array.isArray(list) ? list.reduce((sum, item) => sum + count(item), 0) : 1);
  createRemarks.total = [VOICES, HARASSMENT_MORE, CROWDING, ...Object.values(TOO_CLOSE), ...Object.values(HARASSMENT), ...Object.values(BOSSES), ...Object.values(POOLS)].reduce((sum, list) => sum + count(list), 0);
  Object.assign(globalThis, { createRemarks });
}

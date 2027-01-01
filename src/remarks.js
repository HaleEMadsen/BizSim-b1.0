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
        ["Sorry, could you give me a little room? You're right on top of me.", "Oh! Were you... looking at something? Could you step back?", "I'm sure you don't mean it like that, but it feels like you do. Step back, please.", "My eyes are up here, dear. And you should be over there."],
        ["You're doing it again. It's making my skin crawl, if I'm honest.", "I don't like saying it, but I feel like I'm being ogled.", "Please don't look at me like that. And please don't do it from there.", "I'm not here to be admired. I'm here to do the invoices."],
        ["This is harassment. I'm sorry, but that's the word for it.", "I've been nice about this three times. I shouldn't have had to be.", "I feel uncomfortable at my own desk, and it's because of you. I'll have to tell somebody."],
      ],
      [
        ["Are you checking me out? Don't answer. Just stop.", "Eyes up. Feet back.", "Is this the part where you smell my hair? Back up.", "Whatever you're picturing, picture it over there."],
        ["Still leering. Noted, with the time.", "Do you stand this close to the men? I've watched. You don't.", "There's a word for men who hover like this. HR spells it out on page one.", "I'm not flattered. I'm taking notes."],
        ["One more time and it goes on a form, under 'pervert'.", "This is sexual harassment. It has a policy. It's laminated.", "You've had two warnings. Most creeps only get the one."],
      ],
      [
        ["Whoa! Are you checking me OUT? Back OFF!", "Why are you BREATHING on me, you creep?", "Did you just SNIFF me? Did he just SNIFF me?", "EYES! UP! HERE!"],
        ["Stop LEERING at me!", "Get AWAY from me, you pervert!", "Is everybody seeing this? He's doing it AGAIN!", "I am not your EYE CANDY! Move!"],
        ["That's sexual HARASSMENT! That is what that IS!", "PERVERT! There's a pervert! He's right HERE!", "I'm telling EVERYONE! I'm starting with my boss, and then your MOTHER!"],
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
      ["{name} came to me rather upset. She says you've been leering at her. Why would she say that?", "I need a difficult word. {name} feels you've been checking her out, and she'd like to do her job without it.", "{name} doesn't want to sit at her own desk while you're about. What were you doing, exactly?", "I'd love to think {name} got the wrong idea. How did you give it to her?"],
      ["{name} says you were checking her out. Were you? Think before you answer.", "Why were you hanging over {name} like a cheap lamp?", "{name} used the word 'pervert'. She doesn't use words like that. She does spreadsheets.", "What were you looking at, over by {name}? It wasn't her screen."],
      ["Why were you OGLING {name}? In MY team? In DAYLIGHT?", "{name} says you're a CREEP! I've come to see it for MYSELF!", "What is WRONG with you? {name} is a colleague, not a VIEW!", "Were you checking out {name}? WERE you? I can SEE you thinking up a lie!"],
    ],
    3: [
      ["{name} has made a complaint of sexual harassment. I'd like to hear why you were standing over her like that.", "I've had {name} in my office, close to tears. Tell me what you thought you were doing.", "{name} feels unsafe around you. I take that very seriously, and I'd like to see you do the same.", "I'm told you couldn't take your eyes off {name}. You'll be taking them off now."],
      ["Sexual harassment. {name}'s complaint, your name. Explain the leering.", "I run a department, not a peep show. Why were you staring at {name}?", "Tell me why {name} needs a chaperone to do her filing.", "Our harassment policy is eleven pages long. {name} says you managed most of it standing still."],
      ["SEXUAL HARASSMENT! In MY department! {name} is SHAKING!", "You were LEERING at {name}! She's a person, not a WINDOW DISPLAY!", "Do you know what a PERVERT costs me? In LAWYERS? Ask {name} what she wants to do about it!", "Keep your eyes off {name}, or I'll have them put in the CONTRACT!"],
    ],
    4: [
      ["{name} says you've been harassing her. I vouched for you. Help me understand why you were ogling her.", "I've heard something about you and {name} that I very much didn't want to hear."],
      ["You carry my name around this building, and you've been using it to leer at {name}.", "I've a lawyer who bills by the minute. Tell me quickly why you were checking out {name}."],
      ["My OWN apprentice! A PERVERT! {name} had to put it on a FORM!", "I built this company for forty years, and you'll have it on the evening NEWS for ogling {name}!"],
    ],
  };
  // ...by tone if she isn't the first...
  const HARASSMENT_AGAIN = [
    ["First {before}, and now {name}. I can't go on calling it a misunderstanding.", "{name} is the second person to come to us about you, after {before}. That's a pattern, I'm afraid.", "I'd hoped you'd learned something from {before}. {name} tells me you haven't."],
    ["{before}. Now {name}. Are you working through the org chart?", "I see you've moved on from {before} to {name}. We noticed. Everybody noticed.", "{before} said you were a creep. {name} has seconded it. The motion carries."],
    ["FIRST {before}! NOW {name}! Is there ANYBODY you don't leer at?", "{name} AND {before}? What are you, a one-man SCANDAL?", "I've got a QUEUE of women outside my office! {before}! {name}! WHO'S NEXT?"],
  ];
  // ...and then again if you are still there.
  const HARASSMENT_MORE = [
    [
      ["It doesn't matter how you meant it. It matters how it felt to {name}, and it felt like being undressed.", "If she steps back, you don't step forward. And you don't look her up and down while she does it.", "People come here to work. They don't come here to be looked at.", "Were you going to tell {name} she'd dropped something? No? Then I don't see what else it could be."],
      ["I'm not hearing 'sorry'. I was rather listening for it.", "The next complaint won't come with a conversation.", "I'd like you to stay well away from {name}. Can you do that for me?"],
    ],
    [
      ["Don't say it was a compliment. {name} didn't take it as one, and neither will a judge.", "You weren't 'just standing there'. Coat stands just stand there. Coat stands don't leer.", "Was it her work you were admiring? What does {name} work on? Quickly, now.", "Everyone else here manages to talk to {name}'s face."],
      ["This is being written down, under 'sexual harassment'. So was the last thing I said.", "I've a file open. It's thin. Keep it thin, and keep away from {name}.", "HR will want a word, and the word is 'pervert'."],
    ],
    [
      ["WHO looks at a colleague like that? At WORK? With their actual EYES?", "Don't tell me you were LOST! Nobody gets lost two inches from {name}'s BLOUSE!", "It's not CHARMING! Whoever told you it was charming was LYING! And probably a pervert TOO!", "Take a cold SHOWER! On your OWN time!"],
      ["You see {name}? You go the OTHER WAY! You take the STAIRS!", "One more complaint! ONE! I'll have it printed on your FOREHEAD!", "I've GIVEN the harassment training! You ARE the harassment training!"],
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
  // She caught you looking from further off. By tone, then three stages.
  const LEERING = [
    [
      ["Have I got something on my face, dear? You've been staring.", "You're looking at me in a way I don't much like.", "Can I help you? It's only that you haven't blinked."],
      ["You're staring again. It really does make me uncomfortable.", "Please find something else to look at. We've got a lovely plant.", "I can feel you looking. I'd like to stop feeling it."],
      ["I've asked you to stop ogling me. I'm going to have to tell somebody."],
    ],
    [
      ["Take a photograph. Actually, don't. Don't you dare.", "Are you checking me out, or having a stroke? Either way, look elsewhere.", "Seen enough?"],
      ["Still staring. Do you do this on trains?", "Eyes on your own work. You must have some.", "I'm timing you. It isn't a flattering number."],
      ["That's leering, that is. I've looked up the definition, and it had your posture."],
    ],
    [
      ["WHAT are you looking at?", "Why are you STARING at me? Stop it! STOP it!", "Are you checking me OUT? From THERE?"],
      ["He's STILL looking! Somebody turn him ROUND!", "Put your eyes BACK in your HEAD!", "Stop undressing me with your EYES! I've got a MEETING!"],
      ["That's IT, you PEEPING TOM! I'm telling my BOSS!"],
    ],
  ];
  // The CEO, about harassment, when there is no Claude to speak for them.
  const HEARING_LEER = [
    ["{name} tells me you've been leering at her. I'd like to hear why.", "I'm going to ask this gently, once. What were you doing, hanging about {name} like that?"],
    ["Why were you checking out {name}? Take your time. My lawyer charges for it.", "{name} says you're a pervert. I hired an apprentice. Clear that up for me."],
    ["You've been OGLING {name}! In MY building! WHY?", "A PERVERT! They tell me my apprentice is a PERVERT! Well? ARE you?"],
  ];
  const HEARING_BELIEVED = [
    ["All right. I believe you. Let's say no more, and do keep your distance.", "You sound as baffled as I'd be. I'll let it go."],
    ["I've heard her side, and now I've heard yours. Yours is less tiring. Go.", "Fine. No evidence, no case. Get back to work."],
    ["ALL RIGHT! I believe you! Don't make me REGRET it!", "She complains about the CARPET, for heaven's sake! Go on! GO!"],
  ];
  // She'll talk, but you are standing on her.
  const OPENING_CLOSE = [
    ["Oh! Hello. You're very near. What is it?", "Hi. Would you mind taking a step back? There. What's up?", "Goodness, you startled me. A bit of room, please. Yes?"],
    ["Yes? You can ask me from there.", "Hi. One step back, then we'll talk.", "You're close. Is it a secret?"],
    ["Whoa. Hi. Too close. What?", "Why are you standing like that? What do you want?", "Step BACK. Okay. Yes?"],
  ];
  // Too close for too long, so the chat is over.
  const BREAKING_OFF = [
    ["Sorry, I... you're standing awfully close. I'm going to get back to work.", "This has got a bit uncomfortable, dear. Let's leave it there.", "I'd rather stop now. It's how near you are. It's not nice."],
    ["You keep drifting closer. We're done here.", "I can't have a conversation with somebody who's practically in my lap. Bye.", "This feels less like a chat and more like a police matter. Goodbye."],
    ["Okay, no. You're way too close and it's creeping me OUT. Bye!", "Why do you keep looking at me like that? No. We're finished. GO.", "I can smell your LUNCH! This is over!"],
  ];
  const REPORTING_WOMAN = [
    ["No. I feel harassed, and I'm going to tell the {boss}.", "I did ask you to stop looking at me like that. The {boss} can ask you now.", "I'm going to the {boss}. Please don't watch me leave."],
    ["That's sexual harassment, and that's the {boss}'s door. Watch me connect them.", "I'm off to tell the {boss} about the pervert. That's you, in case you were wondering.", "Enjoy the view. It's going to fetch the {boss}."],
    ["I'm getting the {boss}, you CREEP! Don't you come NEAR me!", "PERVERT! {boss}! There's a PERVERT!", "You're DONE! The {boss} is going to hear about every single LEER!"],
  ];
  const RELEASING_WOMAN = [
    ["That's all. Leave {name} alone, and keep your eyes to yourself.", "Go on, then. And if you should pass {name}, look at the floor."],
    ["We're finished. Eyes up, hands down, arm's length.", "Off you go. Not that way. {name} sits that way."],
    ["Now GO! And don't you LOOK at {name} on the way out!", "OUT! Eyes on the CEILING! All the way to the DOOR!"],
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
    ["Oh, we are DONE here!", "How DARE you!"],
  ];
  // Somebody speaks to the player first: about work that touches theirs, or for company.
  const OVERTURE_WORK = [
    ["Oh, hello! You're the one doing \"{title}\", aren't you? Have you got a minute?", "Sorry to pounce. It's about \"{title}\". Is this a good time?", "I hoped I'd catch you. How is \"{title}\" coming along?"],
    ["You. \"{title}\". A word, if you have one.", "I hear that you've been given \"{title}\". Who have you asked so far?", "Before you hand in \"{title}\", you might want to talk to somebody who knows."],
    ["Is it YOU who's got \"{title}\"? Has anybody TOLD you anything?", "Wait, wait. \"{title}\". That's yours? We need to talk.", "I've been fretting about \"{title}\" all morning. Have you started it?"],
  ];
  // They have heard something about the player, and come out with it.
  const OVERTURE_TALK = [
    ["Can I say something? I've heard a thing or two about you, and I'd sooner ask you than anybody else.", "How are you holding up? People do talk, you know."],
    ["Ah. The talk of the building, in person.", "Your name keeps coming up at the coffee machine. I thought you'd like to know."],
    ["Is it TRUE? What they're saying about you?", "It's YOU! Do you know what people are SAYING?"],
  ];
  // Said once, by somebody touchy, to a player who is at a perfectly decent distance.
  const FUSSING = [
    ["I'm sure it's just me, but I do like a bit of room.", "Don't mind me. I'm one for elbow room."],
    ["That's near enough, thanks. This desk has a border.", "Any closer and I'd have to introduce you to my mother."],
    ["You're a bit CLOSE, aren't you? No? Well, it FEELS close!", "ROOM, please! I need ROOM! It's not you! It might be you!"],
  ];
  const OVERTURE = [
    ["You look as if you're settling in. How's it going?", "Hello, you! I keep meaning to say hello properly.", "Have they shown you where the good biscuits are?"],
    ["So you're the apprentice. What do they have you doing?", "You walk past here a lot. I assume there's a plan.", "Tell me something. Is it always like this upstairs?"],
    ["Is it me, or is today just ENDLESS?", "Have you heard anything? Nobody tells me anything.", "Please talk to me about something that isn't a spreadsheet."],
  ];
  const OVERTURE_BREAK = [
    ["Hiding in here too? I won't tell if you won't.", "Sit, sit. You look as though you've earned it.", "I always come in for a coffee and end up with a conversation. Hello!"],
    ["Ah. Another one avoiding their desk.", "Don't take the blue mug. People have been spoken to.", "You've found the only room here where nobody makes decisions."],
    ["Oh good, a person. I've been staring at that microwave for ten minutes.", "Do you ever just stand in here and not go back?", "Is the coffee stronger today, or is it me?"],
  ];
  const OVERTURE_GOSSIP = [
    ["I shouldn't say anything. But since it's you.", "Have you got a second? You'll enjoy this one.", "You didn't hear it from me, dear, but."],
    ["Here. You're upstairs a lot. Have you heard?", "Close the door. All right, there's no door. Come here.", "I don't gossip. That said."],
    ["Okay, I have to tell SOMEBODY.", "You won't BELIEVE what I've just heard!", "Has anybody told you? Nobody's told you. Oh, this is good."],
  ];
  // The player begged off, politely.
  const DECLINED = [
    ["Of course. Another time.", "No, no, you get on. I'll be here.", "Quite right. One of us should be working."],
    ["Fair enough.", "Suit yourself. It'll keep.", "Busy. Good. Somebody ought to be."],
    ["Oh! Sorry. No, of course. Sorry.", "Right. Yes. Me too, actually. Oh no, so am I.", "No, fine! It's fine! Go!"],
  ];
  const DECLINED_WORK = [
    ["Of course. Come and find me before you hand it in.", "No rush. You know where I sit."],
    ["Your deadline, not mine.", "Later, then. Do make it before and not after."],
    ["All right, but don't leave it! People always leave it!", "Later. Yes. Please actually come, though."],
  ];
  // You've come back to somebody you were talking to a minute ago.
  const AGAIN = [
    ["Back again? Go on, what did you forget?", "Hello again. Was there something else?", "I thought you had another question in you."],
    ["Something else?", "Go on.", "And there's more."],
    ["Oh, you're back. What did I say? Was it wrong?", "Yes? What else?", "Again? No, it's fine. What is it?"],
  ];
  const AGAIN_BUSY = [
    ["One more, then, and I really must get on.", "Go on, quickly. I've only just found my place again."],
    ["One more. Then I'm working.", "Quick one?"],
    ["Okay, but QUICKLY, I'm behind as it is.", "One question. One. What is it?"],
  ];
  const AGAIN_NO = [
    ["I've enjoyed it, but I do have to get this done now. Catch me later?", "That's me out of time, dear. Let's pick it up another day."],
    ["We've talked. Now I've got to earn my keep. Later.", "Save it up. I'll have time when this is done."],
    ["I'd carry on, but I'm so behind now. Later? Please?", "I can't, sorry, not again, I've got to finish this."],
  ];
  // They've said hello, so they can hardly bite your head off, but they've no time.
  const HELLO_BUSY = [
    ["I've got about a minute, and it's yours. What is it?", "You've caught me on a bad day, but go on."],
    ["I've a minute. Not two.", "Make it quick, and I'm all yours."],
    ["Yes, hi, I'm a bit swamped, but what is it?", "Quickly, then! I'm listening. I'm typing, but I'm listening."],
  ];
  const POOLS = {
    "overture-break": OVERTURE_BREAK, "overture-gossip": OVERTURE_GOSSIP, declined: DECLINED, "declined-work": DECLINED_WORK,
    again: AGAIN, "again-busy": AGAIN_BUSY, "again-no": AGAIN_NO, "hello-busy": HELLO_BUSY,
    "overture-work": OVERTURE_WORK, overture: OVERTURE, fussing: FUSSING, "overture-talk": OVERTURE_TALK,
    "reporting-words": REPORTING_WORDS, burying: BURYING, hearing: HEARING, "hearing-reply": HEARING_REPLY, "hearing-over": HEARING_OVER,
    abused: ABUSED, "opening-close": OPENING_CLOSE, "breaking-off": BREAKING_OFF, "hearing-leer": HEARING_LEER, "hearing-believed": HEARING_BELIEVED, "reporting-woman": REPORTING_WOMAN, "releasing-woman": RELEASING_WOMAN,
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
    /** Put a name or a job where a line has {name}, {before} or {boss}. */
    const fill = (line, words = {}) => line && Object.entries(words).reduce((text, [key, word]) => text.replaceAll(`{${key}}`, word), line);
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
      /** A woman the player has been staring at. */
      leering: (tone, stage, said) => quote(fresh(LEERING[tone][stage], said)),
      /**
       * Their supervisor, about it: `sex` is that of whoever complained, `name` their first
       * name, and `before` that of the last woman who did, if this is another.
       */
      complaint: (sex, rank, tone, stage, said, { name, before }) => {
        const pool = sex === "man" ? CROWDING[tone][stage]
          : stage ? HARASSMENT_MORE[tone][stage - 1] : before ? HARASSMENT_AGAIN[tone] : HARASSMENT[rank][tone];
        return quote(fill(fresh(pool, said), { name, before }));
      },
      other: (kind, tone, words) => quote(fill(fresh(POOLS[kind][tone]), words)),
      plain: (kind, tone, words) => curly(fill(fresh(POOLS[kind][tone]), words)),
    };
  }

  const count = (list) => (Array.isArray(list) ? list.reduce((sum, item) => sum + count(item), 0) : 1);
  createRemarks.total = [VOICES, HARASSMENT_AGAIN, HARASSMENT_MORE, LEERING, CROWDING, ...Object.values(TOO_CLOSE), ...Object.values(HARASSMENT), ...Object.values(BOSSES), ...Object.values(POOLS)].reduce((sum, list) => sum + count(list), 0);
  Object.assign(globalThis, { createRemarks });
}

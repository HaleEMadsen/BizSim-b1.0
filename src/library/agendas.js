// Meetings the player runs. Each has a purpose, six things that somebody would like on the
// agenda (three of which belong there), and people who should come and people who needn't.
//
// items: { id, text, words, core }, where `words` recognise it in what the player says, and
//   `done` and `undone` are what came of it a month or two later. {owner} is whoever had the job.
// need: the job titles it can't do without. extra: those who'd like to come, or feel they should.
// quiet: { title, item, text, hint }: a fact that only one of them has, and won't offer unasked.
{
  globalThis.AGENDAS = [
    {
      id: "handover", title: "The promises Sales forgets to pass on", why: (n) => `New customers keep telling Support about things that Sales promised them. Support has never heard of them. I've had it from ${n.sales} that it's rare, and from ${n.coo} that it's weekly. Get the people who'd know into one room, and come out with something that starts on Monday.`,
      aim: "hand.?over|promis|new customer|sales.*support|support.*sales",
      items: [
        { id: "form", text: "What has to be written down before a deal is handed over", words: "form|written|write (it )?down|checklist|template|page|document", core: true, done: "There's a one-page handover now, and {owner} sends back the ones with gaps in them.", undone: "There's still no form. Everyone thought that somebody else was drafting it." },
        { id: "call", text: "Who introduces the customer to Support, and when", words: "introduc|call|first week|kick.?off|meet the customer", core: true, done: "{owner} has joined nine first calls. Two promises were caught in time.", undone: "Customers still meet Support when something breaks." },
        { id: "old", text: "What to do about promises that have already been made", words: "already|existing|old promises|backlog|list of|past", core: true, done: "{owner} went through the last quarter's deals and found seven promises nobody had written down.", undone: "Another customer has written to ask where their feature is. It was on nobody's list." },
        { id: "crm", text: "Whether to replace the customer database", words: "database|crm|software|system|tool" },
        { id: "blame", text: "Going through the five worst cases and who was at fault", words: "fault|blame|worst cases|whose" },
        { id: "bonus", text: "How salespeople are paid", words: "commission|bonus|paid|incentive" },
      ],
      need: ["Sales Manager", "Customer Success Lead", "Product Manager"], extra: ["Marketing Lead", "Legal Counsel", "IT Support", "VP of Sales & Marketing", "Sales Development Representative"],
      quiet: { title: "Customer Success Lead", item: "old", hint: "looks at a sheet of paper, and then turns it face down", text: "We did count them, actually. Thirty-one last quarter, and most came from two deals signed in the final week. Nobody asked, so I didn't say." },
      ceo: "A handover fails because each side thinks that the other wrote it down. One page, one name and a date fixes most of it. Replacing the software is how companies avoid having that conversation.", teach: ["Agenda", "Action item", "Accountability", "Process improvement"],
    },
    {
      id: "offsite", title: "One day, forty-six people, no regrets", why: () => "We're taking everybody away for a day. The last time, we came back with nine flip charts and a sprained ankle. Sit down with whoever you need, and settle what it's for, what we do and what it costs. I'll sign whatever you bring me, if it makes sense.",
      aim: "day (away|out)|off.?site|what it'?s for|purpose|everyone away",
      items: [
        { id: "purpose", text: "The one thing the day is for", words: "purpose|what (it'?s|the day is) for|one thing|goal|why", core: true, done: "{owner} put the purpose at the top of the invitation, and people came knowing it.", undone: "The invitation says 'fun and strategy'. Four people have asked me which." },
        { id: "cost", text: "What we're willing to spend", words: "budget|cost|spend|money|\\$|price", core: true, done: "{owner} got three quotes, and we're under budget.", undone: "A deposit was paid by somebody, for something. Finance would like to know what." },
        { id: "cover", text: "Who answers customers while we're out", words: "cover|customers|phones|support|answer", core: true, done: "{owner} set up a rota, and no customer noticed that we'd gone.", undone: "Nobody was minding the phones. Two customers noticed before we did." },
        { id: "shirts", text: "T-shirts", words: "shirt" },
        { id: "bus", text: "Bus or cars", words: "bus|cars|transport|parking" },
        { id: "karaoke", text: "Whether there'll be karaoke again", words: "karaoke|music|evening" },
      ],
      need: ["Office Manager", "HR Lead", "Customer Success Lead"], extra: ["Marketing Lead", "Recruiter", "Growth Specialist", "Controller", "Receptionist"],
      quiet: { title: "Office Manager", item: "cost", hint: "opens their mouth, and closes it again", text: "The place we used last time has put its price up by half, and it needs a deposit this week. I've got the letter here. I was waiting for a gap." },
      ceo: "The shirts will take twenty minutes if you let them, since everybody has a view on shirts and nobody has one on cover. It's an old law: the time a thing gets is in inverse proportion to what it costs.", teach: ["Agenda", "Action item", "Accountability", "Opportunity cost"],
    },
    {
      id: "release", title: "The release that has been nearly ready since spring", why: (n) => `The new release was 'nearly done' in the spring. ${n.coo} says that it's waiting on Product, Product says it's waiting on Marketing, and Marketing says that nobody's told them anything. Get them in a room. I want a date, and one name beside it.`,
      aim: "release|launch|ship|date",
      items: [
        { id: "scope", text: "What's in it, and what has to wait", words: "scope|what'?s in|leave out|wait|cut|must.have|feature", core: true, done: "{owner} cut the list from fourteen things to five, and it shipped.", undone: "The list has grown by two. Nobody was told that it was closed." },
        { id: "date", text: "The date, and who may move it", words: "date|when|deadline|week|ship", core: true, done: "It went out on the day. {owner} said no to two people to manage it.", undone: "There's a new date. It's the fourth. I've stopped writing them in ink." },
        { id: "notice", text: "Who tells customers, and how far ahead", words: "tell customers|announce|notice|email|communicat|warn", core: true, done: "{owner} wrote to customers two weeks before. Support had a quiet Monday.", undone: "Customers found out from the product itself. They had views." },
        { id: "name", text: "What to call it", words: "name|call it|brand" },
        { id: "rebuild", text: "Whether to rebuild the billing system first", words: "rebuild|billing|rewrite" },
        { id: "party", text: "The launch party", words: "party|cake|celebrat" },
      ],
      need: ["Engineering Lead", "Product Manager", "Marketing Lead"], extra: ["Sales Manager", "Associate Product Manager", "Controller", "Paralegal", "Growth Specialist"],
      quiet: { title: "Engineering Lead", item: "scope", hint: "is drawing small boxes on the agenda, and crossing them out", text: "Four of the fourteen things are finished and tested. They have been for weeks. We could ship those tomorrow, if anybody wanted only those." },
      ceo: "When three teams are each waiting for another, nobody's waiting for work. They're waiting for someone to decide what's enough. A date with no owner is a wish.", teach: ["Agenda", "Action item", "Scope creep", "Groupthink"],
    },
    {
      id: "slowpay", title: "Late money", why: (n) => `Customers are paying us about two weeks later than they used to. ${n.cfo} blames Sales for the terms, and Sales blames Finance for the invoices. I don't need a culprit. I need the money. Find out what we'll do differently, and who'll do it.`,
      aim: "pay(ing|ment)?|late|invoice|collect|owed|money",
      items: [
        { id: "chase", text: "Who rings a customer who's late, and on which day", words: "ring|call|chase|remind|late customer|overdue", core: true, done: "{owner} rings on day five. Most of them say that they'd simply forgotten.", undone: "Nobody rang anybody. Each side thought that it was the other's customer." },
        { id: "invoice", text: "Getting the invoices right the first time", words: "invoice|wrong|error|purchase order|correct|bill", core: true, done: "{owner} checks each invoice against the contract, and the disputes have halved.", undone: "We're still sending invoices with the wrong name on, and customers are still very polite about not paying them." },
        { id: "terms", text: "Who may give a customer longer to pay", words: "terms|longer|sixty|60|approve|discount|extend", core: true, done: "Anything over 30 days goes to {owner} now. Oddly, fewer customers need it.", undone: "Another deal went out on ninety days. Nobody had said that it couldn't." },
        { id: "sue", text: "Taking the worst one to court", words: "court|sue|lawyer|legal" },
        { id: "software", text: "New billing software", words: "software|system|tool" },
        { id: "history", text: "Who agreed to the old terms in the first place", words: "who agreed|first place|history|fault" },
      ],
      need: ["Controller", "Sales Manager", "Billing & Payroll Specialist"], extra: ["Legal Counsel", "Chief Financial Officer", "Corporate Development Lead", "Marketing Lead", "Customer Success Lead"],
      quiet: { title: "Billing & Payroll Specialist", item: "invoice", hint: "seems about to say something, and looks at the Controller", text: "About one invoice in five goes out with the wrong order number. The customer's system rejects it and tells nobody. We only find out when we ring. I've mentioned it before." },
      ceo: "The person who sends the invoices knew the answer, and is the most junior in the room. It's often like that. If you only listen to whoever talks, you'll fix what the talkers care about.", teach: ["Agenda", "Action item", "Accounts receivable", "Working capital"],
    },
    {
      id: "hiring", title: "Nine weeks to fill a chair", why: (n) => `It takes us nine weeks to hire anybody, and the good ones are gone by week five. ${n.hr} thinks that managers are slow, and managers think that HR is. Find the weeks we're wasting, and get some back. I don't want a new policy. I want a shorter one.`,
      aim: "hir(e|ing)|weeks|faster|recruit|chair",
      items: [
        { id: "feedback", text: "How soon after an interview a manager must decide", words: "after (the |an )?interview|feedback|decide|two days|48|hours", core: true, done: "Managers answer in two days, because {owner} stands beside their desk on the third.", undone: "One candidate waited sixteen days for an answer. They answered for us." },
        { id: "rounds", text: "How many interviews are enough", words: "rounds|interviews|how many|three|enough|fewer", core: true, done: "{owner} cut it from five interviews to three. No one can say what the other two were for.", undone: "It's still five interviews. The fifth is with somebody who only asks about parking." },
        { id: "offer", text: "Who can make an offer without asking me", words: "offer|approve|sign|authority|salary|without asking", core: true, done: "Offers inside the pay range go out the same day. {owner} signs them.", undone: "Three offers are waiting for my signature. I found them under a sandwich." },
        { id: "agency", text: "Paying an agency", words: "agency|headhunt" },
        { id: "page", text: "Redesigning the careers page", words: "careers page|website|design" },
        { id: "test", text: "A personality test", words: "personality|test" },
      ],
      need: ["HR Lead", "Recruiter", "Engineering Lead"], extra: ["Sales Manager", "Compliance Analyst", "Marketing Lead", "Controller", "Office Manager"],
      quiet: { title: "Recruiter", item: "feedback", hint: "has a small spreadsheet open, and tilts it away from the room", text: "I timed it. Interviewing takes nine days. Waiting for managers to write back takes thirty-one. I didn't want to say it with them sitting here." },
      ceo: "Five weeks of the nine were spent waiting for people to answer an email. You only learn that if whoever keeps the count feels safe enough to read it out. Making it safe was your job.", teach: ["Agenda", "Action item", "Bottleneck", "Lead time"],
    },
    {
      id: "tickets", title: "The same five questions", why: (n) => `Half of what Support answers is the same five questions. ${n.coo} would like four more people. I'd like four fewer questions. See what can be done at the source. You'll need someone who hears the questions and someone who can change the thing that causes them.`,
      aim: "question|ticket|support|source|same five",
      items: [
        { id: "top", text: "Which question to get rid of first", words: "which|first|top|biggest|start with", core: true, done: "{owner} took the biggest one first. It's down by two thirds.", undone: "All five are still there. We tried to begin with all of them." },
        { id: "fix", text: "What changes in the product, and who changes it", words: "product|change|fix|button|screen|build", core: true, done: "{owner} moved one button and rewrote one sentence. That was all it took.", undone: "The change is 'on the list'. I've seen the list. It has its own table of contents." },
        { id: "answer", text: "A plain answer customers can find by themselves", words: "help page|article|answer|guide|find|write", core: true, done: "{owner}'s help page is now the one customers read most.", undone: "The help page still describes the old screen. Customers have begun correcting it for us." },
        { id: "bot", text: "Buying a chatbot", words: "chatbot|bot|\\bai\\b|automat" },
        { id: "heads", text: "Four more people in Support", words: "four more|headcount|hire|more people" },
        { id: "survey", text: "A survey of all customers", words: "survey" },
      ],
      need: ["Customer Success Lead", "Product Manager", "Engineering Lead"], extra: ["Marketing Lead", "Sales Manager", "Recruiter", "Growth Specialist", "Chief Operating Officer"],
      quiet: { title: "Product Manager", item: "fix", hint: "winces, very slightly", text: "The worst one's ours. We moved a menu in the last release and didn't tell anyone. It'd take a day to move it back. I was hoping that it'd be forgotten." },
      ceo: "It's cheaper to remove a question than to answer it for ever. But somebody has to admit where it came from, and nobody does that in a room where they expect to be hanged for it.", teach: ["Agenda", "Action item", "Root cause analysis", "Psychological safety"],
    },
    {
      id: "access", title: "Who still has the keys", why: () => "A man who left us in the winter could still read our files last week. He was kind enough to ring and say so. I'd like it never to depend on kindness again. Get whoever's involved together, and settle what happens on the day that somebody leaves.",
      aim: "leav(e|er|ing)|access|keys|account|last day",
      items: [
        { id: "list", text: "One list of everything that must be switched off", words: "list|everything|switch(ed)? off|accounts|systems", core: true, done: "{owner} made the list. It had twenty-three things on it, and we'd known about nine.", undone: "There's no list. It's in somebody's head, and the head's on holiday." },
        { id: "tell", text: "Who tells IT that somebody's going, and when", words: "tell|notify|who says|same day|when|hr", core: true, done: "{owner} tells IT the same morning. It takes one line.", undone: "IT heard about the last leaver from the farewell cake." },
        { id: "sweep", text: "Checking the people who've already gone", words: "already (gone|left)|sweep|check|former|past|old accounts", core: true, done: "{owner} closed eleven old accounts. One belonged to a man who left four years ago.", undone: "We still don't know who else can get in. I'd rather not find out by telephone." },
        { id: "badges", text: "New badges with photographs", words: "badge|photo" },
        { id: "culprit", text: "How the winter case was missed, and by whom", words: "by whom|missed|fault|winter case" },
        { id: "policy", text: "Rewriting the whole security policy", words: "policy|rewrite|handbook" },
      ],
      need: ["IT Support", "HR Lead", "Compliance Analyst"], extra: ["Legal Counsel", "Office Coordinator", "Engineering Lead", "Receptionist", "Paralegal"],
      quiet: { title: "IT Support", item: "tell", hint: "has gone rather red", text: "Nobody told me that he'd left. I'd have done it in five minutes. I find out when somebody asks me for their old laptop." },
      ceo: "It wasn't carelessness. IT hadn't been told. Most failures between departments aren't somebody doing a job badly. They're a job that fell between two chairs, with each of them certain that the other was sitting on it.", teach: ["Agenda", "Action item", "Access control", "Internal controls"],
    },
    {
      id: "renewals", title: "The customers we forget until they leave", why: (n) => `We lost two customers last month who'd been unhappy since the summer. Everyone knew it, and nobody had said it to anybody. ${n.sales} and ${n.coo} each think that renewals belong to the other. By the end of your meeting, I want them to belong to somebody.`,
      aim: "renew|leav|unhappy|customers we lose|belong|keep customers",
      items: [
        { id: "owner", text: "Whose job a renewal is", words: "whose|belong|renewal|responsib|own", core: true, done: "Renewals are {owner}'s now. It's the first time that they've been anybody's.", undone: "Renewals still belong to everyone, and so we've lost another one." },
        { id: "signs", text: "The warning signs we'll watch for", words: "signs|warning|watch|usage|signal|logins", core: true, done: "{owner} sends round four names each Monday. We've saved two of them.", undone: "Nobody's watching. The next one had stopped logging in by March." },
        { id: "ninety", text: "What happens ninety days before a contract ends", words: "ninety|90|before|contract ends|days|call", core: true, done: "{owner} rings them at ninety days. It turns out that people like to be asked.", undone: "We rang one customer the day before their contract ended. They'd already had a farewell lunch with our rival." },
        { id: "discount", text: "A discount for everybody who renews", words: "discount|cheaper|price" },
        { id: "mourn", text: "Why the last two really left", words: "last two|why .* left|really left" },
        { id: "gift", text: "Christmas hampers", words: "hamper|gift|christmas" },
      ],
      need: ["Customer Success Lead", "Sales Manager", "Controller"], extra: ["Marketing Lead", "Product Designer", "Legal Counsel", "VP of Sales & Marketing", "Growth Specialist"],
      quiet: { title: "Controller", item: "signs", hint: "raises a pen an inch off the table, and puts it down", text: "They pay late before they leave. Nearly all of them do. I could've told you about both of those in August. I assumed that somebody was looking." },
      ceo: "Finance had the best early warning in the building and thought that everybody knew. Ask the person who looks after something dull. They see things weeks before the clever people do.", teach: ["Agenda", "Action item", "Churn", "Leading indicator"],
    },
  ];

  // What people do in a meeting that isn't about anything. Lines are theirs; {item} is the
  // thing being talked about, {other} the one they're at odds with.
  globalThis.TROUBLES = {
    ramble: {
      lines: ["Can I just give some context? Because this really goes back to before we moved offices, when we had the old system, and there was a man called Derek...", "It reminds me of something at my last company. It's a long story, but it's worth it. So, there were three of us in the lift...", "I've got four points on that. The first one's in two parts.", "Just to build on what I said earlier, and to say it slightly differently, and at a bit more length..."],
      after: ["...and that was only the Tuesday. Anyway, so then Derek says...", "...where was I? Yes. The third part of the first point."],
      stopped: ["Oh. Yes. Sorry. I do go on.", "Fair enough. It's a good story, though. Ask me at lunch.", "Right you are. Carry on."],
      learn: "Somebody talked and talked. Cut in with thanks and bring it back to the item: it's a kindness to everyone else.",
    },
    clash: {
      lines: ["With respect, {other}, that's exactly what you said last time, and we all saw how that went.", "I'm not going to sit here and be told by {other} how my own team works.", "If {other}'s people did what they're paid for, we wouldn't need this meeting."],
      after: ["I notice that nobody's answering what I said.", "Fine. Let {other} do it all, then."],
      stopped: ["All right. That's fair. What do we need from each other, then?", "Hm. If that's what it's for, I can live with it.", "Fine. Put it down as I said it, and let's go on."],
      learn: "Two people went for each other. Name what they both need, or give each a turn. Taking sides or looking at the ceiling costs you the room.",
    },
    nod: {
      lines: ["Yes, great, someone should definitely do that.", "Totally agree. We'll sort it out between us.", "Leave it with us. It'll get done.", "Good idea. I think that we're all aligned on that."],
      after: ["Yes, absolutely. As I say, someone should."],
      stopped: ["Oh. Me? Right. Yes, I can do that.", "When you put it like that, it's me, isn't it? All right.", "Fine. I'll write it down. I'm writing it down."],
      learn: "Everyone agreed that somebody should do it. 'Somebody' has never yet done anything. Ask who, by name, and by when.",
    },
    detour: {
      lines: ["While we're all here, can we talk about the kitchen? It's become a question of dignity.", "Quick one, not on the agenda: why is it that we never hear anything about the new pay bands?", "Before we go on, I'd like to raise the wider question of our values.", "This may be the wrong meeting, but has anybody looked at the car park lately?"],
      after: ["I just think that it's important, and nobody ever makes time for it."],
      stopped: ["All right. As long as it's written down somewhere.", "Fine. Another time, then. I'll hold you to it.", "Yes, OK. It isn't really for this meeting."],
      learn: "Somebody brought up something else. Write it down for another day, tell them so, and go back. It lets them off without a fight.",
    },
    sulk: {
      lines: ["Do what you like. It's clearly been decided already.", "I don't know why I was asked, to be honest.", "Mm."],
      after: ["I've nothing to add. I had something to add in March."],
      stopped: ["Well. Since you ask: it'll fail unless somebody has the time to do it. I haven't been given any.", "All right. I'm not against it. I'm against hearing about it last.", "Thank you. It's only that nobody had asked."],
      learn: "Somebody sat there with folded arms. Ask them straight out what would make it work. Silence in the room comes back as sabotage in the corridor.",
    },
    quiet: { learn: "Somebody knew something, and wasn't going to say so. Ask quiet people by name, about what only they would know." },
  };
}

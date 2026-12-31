// What colleagues say to one another when they think nobody else is listening. Most of it is
// about nothing, some is wrong, and a little is worth knowing. The player is never told which.
//
// Each piece is [gist, ...lines]. The lines go back and forth, the teller first. `gist` is what
// somebody who heard it all would take away, in the third person. {x} and {y} are the people
// it's about, by full name, and {X} and {Y} by first name.
{
  globalThis.GOSSIP = {
    // About nobody, and of no use whatever.
    idle: [
      ["Somebody has been eating the labelled yoghurts, one a day, in alphabetical order.", "Another yoghurt's gone.", "Whose?", "Mine. It's going in alphabetical order. I've started labelling mine Z.", "That's the first sensible system anybody has brought in here."],
      ["The thermostat on the wall isn't connected to anything.", "You know the thermostat?", "I turn it up every morning.", "It isn't wired to anything. The man told me. It's there for morale.", "But I've been so much warmer."],
      ["The good biscuits are bought for visitors, and there haven't been any visitors.", "There are good biscuits. In the top cupboard.", "Those are for visitors.", "When did you last see a visitor?", "Then who's been... oh. I see. Pass me one."],
      ["The printer is thought to know when somebody's in a hurry.", "It can tell, you know. The printer.", "Tell what?", "When it matters. Walk up to it slowly. Whistle.", "I've seen you whistle. I thought that you were happy."],
      ["There's a parking space that nobody uses, and nobody remembers why.", "Nobody parks in the end space.", "Why not?", "Nobody knows. Somebody told me not to in my first week, and now I tell people.", "Well, I'm not going to be the one."],
      ["Someone brings in a plant whenever another one dies, and won't say who they are.", "That's a different plant.", "It's the same plant.", "The last one had fewer leaves. Somebody's replacing them at night.", "I'd rather not know. It's the nicest thing about this place."],
      ["The fire drill is on a Thursday, as it always is, and everybody pretends to be surprised.", "Fire drill on Thursday.", "It's meant to be a surprise.", "It's been a Thursday for six years. I bring a coat.", "I bring a sandwich."],
      ["Two people have been doing the same report every month for a year, and neither has read the other's.", "You know that report I do on the last Friday?", "The blue one?", "It turns out somebody upstairs does it too. Same report. For a year.", "Do they match?", "Nobody's ever had the courage to look."],
      ["The good chairs from the conference room are disappearing one at a time.", "Is that a conference room chair?", "It followed me home.", "There were eight in there at Christmas.", "There are still eight. Some of them are just thinking about it elsewhere."],
      ["The lift music is the same four bars, and somebody hummed it at a funeral.", "I hummed the lift music at my uncle's funeral.", "No.", "All four bars. My aunt joined in.", "It does stay with you."],
      ["The lost umbrella on the notice board belongs to somebody who left three years ago.", "Whose is that umbrella, on the board?", "He left. Three years ago.", "Then why's the notice still up?", "Hope, I suppose."],
      ["Whoever last touched the coffee machine is held to have broken it, so nobody admits to having coffee.", "It's making the noise again.", "Did you touch it?", "I looked at it.", "Then you've broken it. That's the rule. Walk away slowly."],
    ],
    // Told as gospel. It isn't.
    rumour: [
      ["{x} is said to have a twin who comes in on Fridays.", "I'll say one word about {X}. Twins.", "Oh, not this again.", "Nobody's that cheerful on a Thursday and that slow on a Friday. It isn't the same person.", "You want more sleep, or less coffee."],
      ["{x} is supposed to have won a great deal of money, and to be keeping quiet about it.", "I've heard that {X} came into money.", "Who says so?", "New shoes. Twice.", "Shoes get old. That's how they work.", "Nobody needs two pairs. I'm only saying what I'm hearing."],
      ["{x} is rumoured to be writing a novel with everybody in it.", "Be careful what you say near {X}.", "Why?", "There's a novel. We're all in it. I've been told that I die in chapter four.", "Of what?", "They wouldn't say. Paperwork, I think."],
      ["They say that {x} is going to be moved to another office. Nobody can say which, because there isn't one.", "{X} is being moved. To the other office.", "We haven't got another office.", "That's what makes it so serious.", "Who told you this?", "Somebody who heard it from somebody."],
      ["{x} is said to have turned down a job as a television weather forecaster.", "Did you know that {X} was nearly on the television?", "Doing what?", "The weather. They turned it down. Couldn't be doing with the pointing.", "I don't believe a word of it, and I'll be telling everybody."],
      ["The story is that {x} once told the CEO to be quiet, and was thanked for it.", "{X} once told the CEO to be quiet. In a meeting.", "And still works here?", "Got a thank you. That's how I heard it.", "The last time you told me this, it was somebody else."],
      ["{x} is believed to know who the next cuts will be, on no evidence at all.", "{X} knows something.", "About what?", "I said good morning, and there was a pause.", "People do pause.", "Not like that. You mark my words. There's a list."],
      ["People say that {x} has slept in the building since the spring.", "I think {X} is living here.", "In the office?", "First in, last out, and there was a toothbrush by the sink.", "That's my toothbrush.", "Oh. Then I take it back. Are you living here?"],
    ],
    // Which of them can't stand which. It's true.
    feud: [
      ["{x} can't stand {y}, and it's best not to send one to ask the other for anything.", "Never send {Y} to get something out of {X}.", "Why, what happened?", "I don't know that anything did. {X} just can't bear them.", "Does {Y} know?", "I doubt it. {X} smiles the whole time. That's how you can tell."],
      ["{x} works against {y} when nobody's looking.", "Did you see {X}'s face when {Y} was talking?", "I was looking at my shoes. On purpose.", "You could have chilled a bottle on it.", "Whatever {Y} wants, {X} will find something wrong with it. You watch."],
      ["If {y} is for something, {x} will be against it.", "I've worked out how to get {X} to agree to a thing.", "Go on.", "Tell them that {Y}'s against it.", "That's terrible. Does it work?", "Every time."],
    ],
    // And who tells whom everything. This is true as well.
    allies: [
      ["Whatever {x} hears, {y} knows by lunch.", "I told {X} something in confidence.", "Oh dear.", "What do you mean, oh dear?", "{X} tells {Y} everything. You may as well have put it on the board."],
      ["{x} and {y} back each other up, whatever it's about.", "There's no point in complaining to {Y} about {X}.", "They're close, are they?", "Thick as thieves. If one says it's raining, the other puts up an umbrella.", "That explains last week."],
      ["The way to get {x} to listen is to win over {y} first.", "How did you get {X} to say yes?", "I didn't. I got {Y} to say yes, and waited.", "Is that how it works?", "It's how everything works. I wish somebody had told me in my first year."],
    ],
    // What somebody knows for a fact, or thinks they do: {fact} comes from knowledge.js.
    fact: [
      [null, "You didn't get this from me.", "Of course not.", "{fact}", "No. Really?", "Not a word to anybody. I mean it."],
      [null, "Is anybody behind me?", "No. Why?", "{fact}", "I knew that something was up."],
      [null, "Can you keep something to yourself?", "Not usually, but go on.", "{fact}", "Well. That does explain a few things."],
    ],
    // About the player, who'd rather like to know: {fact} comes from repute.js.
    you: [
      [null, "What do you make of the apprentice?", "Why, what have you heard?", "{fact}", "Hm. I'd wondered about that."],
      [null, "I had my doubts about the apprentice.", "Had?", "Have. You know what they say. {fact}", "Well, I'll make up my own mind. When you've told me the rest."],
    ],
    // The change of subject.
    cover: ["Anyway. That's why I never buy the cheap staples.", "And that's how you get wine out of a carpet.", "So, yes. Rain, by Thursday.", "As I was saying. Quarterly targets.", "Is that the time?", "Lovely weather we're... yes.", "And then you fold in the egg whites."],
    // To somebody they don't mind having heard.
    trusted: ["You didn't hear that from us.", "Oh, it's only you. Good.", "You're all right. You can keep a thing to yourself, can't you?"],
  };
}

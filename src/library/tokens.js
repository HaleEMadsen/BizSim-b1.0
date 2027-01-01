// Something small and political on a desk, and what happens when a boss can't bear it. A boss from
// the other side minds what it says. A stickler minds that it's there at all. Both of them have a
// point, and so does whoever put it up: the lesson is about rules, and not about who is right.
// {p} is whoever's desk it is, {q} the boss, {P} and {Q} are full names, {thing} is the thing and
// {colour} what the boss has on their own desk.
{
  // `dots` are [colour, x, y, width, height] in art pixels, and it's never more than five across.
  globalThis.DESK_TOKENS = [
    { id: "rainbow", side: "left", thing: "a rainbow flag the size of a stamp", dots: [["#b5483a", 0, 0, 5, 1], ["#eccf7c", 0, 1, 5, 1], ["#4f7150", 0, 2, 5, 1], ["#456075", 0, 3, 5, 1]], look: "Stuck to the foot of {p}'s monitor is a rainbow flag, the size of a stamp." },
    { id: "planet", side: "left", thing: "a sticker that says \u201cThere is no Planet B\u201d", dots: [["#456075", 0, 0, 4, 4], ["#6f9a5c", 1, 1, 2, 1], ["#6f9a5c", 0, 2, 2, 1]], look: "There's a little green and blue sticker on {p}'s desk. You have to lean in to read it: \u201cThere is no Planet B.\u201d" },
    { id: "fist", side: "left", thing: "a pin with a raised fist on it", dots: [["#2e1d17", 0, 0, 4, 4], ["#b5483a", 1, 0, 2, 3]], look: "Pinned to the edge of {p}'s in-tray is a raised fist, about as big as a shirt button." },
    { id: "rich", side: "left", thing: "a coaster that says \u201cTax the rich\u201d", dots: [["#b5483a", 0, 0, 5, 3], ["#f3e9cd", 1, 1, 3, 1]], look: "{p}'s coffee stands on a red coaster. Under the ring you can just make out \u201cTax the rich\u201d. It's been turned to face the wall." },
    { id: "future", side: "left", thing: "a postcard that says \u201cThe future is female\u201d", dots: [["#8a5a86", 0, 0, 5, 4], ["#f3e9cd", 1, 1, 3, 1]], look: "A purple postcard leans against {p}'s lamp, half hidden by a folder: \u201cThe future is female.\u201d" },

    { id: "elephant", side: "right", thing: "a red elephant the size of a sugar lump", dots: [["#b5483a", 0, 0, 4, 2], ["#b5483a", 4, 1, 1, 2], ["#b5483a", 0, 2, 1, 1], ["#b5483a", 2, 2, 1, 1]], look: "On the corner of {p}'s desk stands a red elephant, the size of a sugar lump. It's looking to the right." },
    { id: "eagle", side: "right", thing: "a paperweight with an eagle on it", dots: [["#2e1d17", 0, 0, 5, 3], ["#eccf7c", 1, 0, 3, 1], ["#f3e9cd", 2, 1, 1, 1]], look: "There's a brass paperweight on {p}'s desk with an eagle on it. The eagle disapproves of something behind you." },
    { id: "snake", side: "right", thing: "a coaster that says \u201cDon't tread on me\u201d", dots: [["#eccf7c", 0, 0, 5, 3], ["#4f7150", 1, 1, 3, 1]], look: "Under {p}'s cup is a yellow coaster with a coiled snake on it. \u201cDon't tread on me.\u201d There's a ring of coffee round the snake." },
    { id: "taxes", side: "right", thing: "a magnet that says \u201cTaxation is theft\u201d", dots: [["#456075", 0, 0, 5, 3], ["#f3e9cd", 1, 1, 3, 1]], look: "A small blue magnet holds down {p}'s expense claims: \u201cTaxation is theft.\u201d" },
  ];

  globalThis.TOKEN_ROWS = {
    // What people say about it, by the coffee machine.
    TALK: [
      "{P} has {thing} on the desk. Half the floor hasn't noticed, and the other half has talked about nothing else.",
      "Somebody asked {P} about {thing} on the desk, and it took forty minutes. They'd only wanted a stapler.",
      "{P} keeps {thing} on the desk. Two people think that it's brave, and two think that it's a bit much. They're not the two you'd expect.",
    ],
    DOWN: "{Q} has made {P} take {thing} off the desk. Everybody has a view, and nobody has it in front of {q}.",
    politics: {
      title: "The size of a stamp",
      text: "{P} has been told to take something down. It was {thing}. {Q} saw it on the way past, came back, and said that this was a place of business.\n\n\u201cA place of business,\u201d says {p}, very quietly. \u201c{q} has {colour}. I walk past it every day. I've never said a word.\u201d {p} looks at the clean little patch where the thing used to be. \u201cIs it me? Or is there one rule for that desk and another for this one?\u201d",
      ways: [
        { id: "rule", worth: 3, text: "Talk to {q} in private, and suggest one written rule for every desk in the building, {q}'s own included", p: 6, q: -2, then: "You asked {q} what the rule was. There was a pause. \u201cIt's common sense,\u201d said {q}. You asked if common sense covered {colour}. There was a longer pause. By Friday there was a draft, one paragraph long, and it began with the words \u201cAll desks\u201d." },
        { id: "hear", worth: 2, text: "Hear {p} out, say that the question is a fair one, and suggest asking HR what the rule is", p: 5, q: 0, then: "{p} talked for ten minutes, and felt better for it. HR said that there wasn't a rule, exactly, and that there probably ought to be, and could this wait until after the audit." },
        { id: "out", worth: 1, text: "Say that it's between the two of them, and stay out of it", p: -3, q: 0, then: "\u201cOf course,\u201d said {p}. It was the sort of \u201cof course\u201d that gets told to other people at lunch." },
        { id: "bin", worth: 0, text: "Tell {p} that it's only a sticker, and to get over it", p: -9, q: 2, then: "\u201cIf it's only a sticker,\u201d said {p}, \u201cwhy did it have to come down?\u201d You're still working on your answer." },
        { id: "fight", worth: 0, text: "Tell {p} to put it back, and a bigger one beside it", p: 4, q: -9, then: "{p} did. {q} saw it from the door. There was a conversation that could be heard through the glass, and your name was in it twice." },
      ],
    },
    order: {
      title: "A clear desk",
      text: "{Q} has a view on desks, and the view is that you should be able to see them. Today it reached {P}. It was {thing}, and it's now in a drawer.\n\n\u201cI know what people will say,\u201d {q} tells you, lining up two pens. \u201cIt isn't about what's on it. I'd have said the same about a garden gnome. I DID say the same about a garden gnome.\u201d That's true. But {p} is sitting over there with folded arms, and has already told three people something rather different.",
      ways: [
        { id: "rule", worth: 3, text: "Suggest that {q} explain the reason to {p} in person, and put the same rule to everybody at once, in writing", p: 5, q: 4, then: "{q} went over, stood there for a moment, and told {p} about the garden gnome. It helped more than any policy could have. The rule went round that afternoon: one personal thing for each desk, whatever it is, no bigger than a hand." },
        { id: "hear", worth: 2, text: "Go to {p}, and explain that {q} treats every desk like this", p: 3, q: 1, then: "\u201cA gnome?\u201d said {p}. \u201cReally?\u201d The arms came unfolded a little. It would have been better coming from {q}." },
        { id: "out", worth: 1, text: "Stay out of it. It's {q}'s department", p: -2, q: 0, then: "You nodded, in the way that one nods about pens. {p} saw you nodding." },
        { id: "bin", worth: 0, text: "Agree with {q}, and say that politics has no place on a desk", p: -8, q: -1, then: "\u201cIt ISN'T about politics,\u201d said {q}, pained. {p}, who could hear every word, now knows for certain that it was." },
        { id: "fight", worth: 0, text: "Tell {q}, in front of everybody, that this is discrimination", p: 1, q: -10, then: "The room went very quiet. {q} put down the pens. Somebody from two desks away said, \u201cWhat about my gnome, though?\u201d and nobody laughed until much later." },
      ],
    },
    lesson: "People can live with a strict rule, and with a loose one. What they can't live with is a rule that's for them and not for the next desk. Before anybody is told to take something down, somebody should say what the rule is, why, and that it holds for whoever's asking.",
    // What came of it.
    settled: ["About desks", "From today every desk may have one personal thing on it, whatever it is, no bigger than a hand. That goes for everybody, and I've put away one or two things of my own.\n\nI'd rather not write about this again."],
    spread: ["I see that they've multiplied", "I asked for one small thing to be taken down. This morning there are several. I counted them. They look exactly alike.\n\nI don't know who started it, and I've decided not to ask, since I have a feeling that the answer is me."],
    quiet: ["It's nothing", "I've left it in the drawer. It isn't worth a war.\n\nI did like having it there, though. I notice that I don't stay late any more. I don't think that the two are connected. I only mention it."],
  };
}

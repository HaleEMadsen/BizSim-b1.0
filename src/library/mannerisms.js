// What people do before they say anything: the raised eyebrow, the sigh, the look at the clock.
// Each is [what the player sees, what the body does]. See tells.js for who does what, body.js for how it looks, and why
// it proves nothing by itself.
{
  globalThis.MANNERISMS = {
    warm: [
      ["Looks up, and seems pleased about it.", "smile"], ["Pushes a chair out with one foot.", "nod"], ["The shoulders come down a little.", "smile"],
      ["Turns all the way round to face you.", "nod"], ["Puts the pen down, unprompted.", "nod"], ["A quick, crooked smile.", "smile"], ["Waves you closer.", "nod"], ["Shuts the folder and leans back.", "stretch"],
    ],
    plain: [
      ["Raises one eyebrow.", "none"], ["Finishes the sentence first, then looks up.", "read"], ["Tilts the head, and waits.", "chin"], ["Shifts from one foot to the other.", "shift"], ["Scratches one ear.", "scratch"],
      ["Straightens a pile that was already straight.", "tidy"], ["A small nod.", "nod"], ["Clears the throat.", "none"], ["Takes a long breath.", "none"],
      ["Looks at you, then at the thing in your hand. There isn't one.", "none"], ["Rubs the back of the neck.", "neck"], ["Blinks, as if coming back from somewhere.", "think"], ["Rolls a pen along the desk and back.", "tidy"],
    ],
    busy: [
      ["Glances at the clock.", "aside"], ["Holds up one finger, still reading.", "read"], ["One hand stays on the page, keeping the place.", "read"], ["Looks at the screen, at you, and at the screen.", "aside"], ["Answers over one shoulder, more or less.", "turn"],
      ["Checks the phone and turns it face down.", "phone"], ["Keeps writing for a line or two.", "read"], ["Looks past you, to see who else is coming.", "aside"],
    ],
    cold: [
      ["The smile arrives late and leaves early.", "none"], ["Looks up without lifting the head.", "none"], ["Folds both arms.", "crossed"], ["Lets the silence go on a moment too long.", "none"], ["Turns a little away from you. The face stays.", "turn"], ["Something crosses the face, and is put away.", "flash"],
      ["A breath out, through the nose.", "aside"], ["Turns a page over, face down.", "tidy"], ["The jaw sets.", "frown"],
    ],
    // Somebody putting a good face on it, for a new person: see welcome.js.
    slip: [
      ["Starts to sigh, and turns it into a smile.", "smile"], ["Says something short under the breath, then: a smile.", "smile"], ["The smile goes out for a second, and comes back on.", "flash"],
      ["Shuts a drawer harder than it needs, and looks sorry for the drawer.", "tidy"], ["Counts to something, silently. Then looks up, all warmth.", "smile"],
    ],
    uneasy: [
      ["Looks over one shoulder.", "aside"], ["Starts to say something, and doesn't.", "neck"], ["Clicks a pen four times.", "tidy"], ["Laughs, slightly before there's a reason to.", "smile"],
      ["Tugs at a sleeve.", "clasp"], ["One foot is already pointing at the door.", "turn"], ["Closes a window on the screen.", "aside"],
    ],
    tired: [
      ["Sighs.", "droop"], ["Rubs both eyes.", "scratch"], ["Looks into the cup. It's empty.", "none"], ["Stifles a yawn, not very well.", "stretch"], ["Sits up, with some effort.", "stretch"],
    ],
    // While they think of an answer.
    thinking: [
      ["Looks at the ceiling.", "think"], ["Purses the lips.", "chin"], ["Taps the desk twice.", "tidy"], ["Looks at the floor.", "think"], ["Half a shrug.", "shift"], ["Breathes in, and holds it.", "none"], ["Turns the cup by its handle.", "none"], ["Glances at the window.", "aside"],
    ],
    // After something that landed, well or badly.
    pleased: [["Leans in a little.", "in"], ["That got a real smile.", "smile"], ["The eyebrows go up, and stay up.", "none"], ["Nods, more than once.", "nod"], ["Looks at you properly, for the first time.", "none"]],
    stung: [["Goes quite still.", "none"], ["Looks away.", "aside"], ["The smile stays where it is. The eyes don't.", "none"], ["Leans back.", "back"], ["Picks up a pen, and looks at it.", "aside"], ["Swallows.", "droop"]],
  };

  // Habits of the body. They mean nothing whatever, and it takes a while to find that out.
  globalThis.TICS = [
    ["Sighs. It seems to be how they breathe.", "none"], ["Sighs.", "none"], ["Glances at the clock.", "aside"], ["Frowns at nothing in particular.", "frown"], ["Hums half a bar of something.", "none"],
    ["Cracks a knuckle.", "none"], ["Looks over one shoulder.", "aside"], ["Folds both arms.", "crossed"], ["Pushes up a pair of glasses that aren't there.", "scratch"], ["Clicks a pen four times.", "tidy"],
    ["Smiles, as at everyone.", "smile"], ["Bites the inside of one cheek.", "think"], ["Rubs both eyes.", "scratch"], ["Squints at you.", "none"], ["Smooths the front of the shirt.", "tidy"], ["Raises one eyebrow.", "none"],
    ["Looks at your shoes.", "none"], ["Drums three fingers on the desk.", "tidy"],
  ];
}

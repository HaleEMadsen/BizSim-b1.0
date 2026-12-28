// What happens when you press Enter at a piece of furniture. `verb` completes the
// hint "Enter to …"; `say` is what the message box shows afterwards.
{
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const SIT = ["Comfortable. Suspiciously so.", "You take a seat.", "Ah. Leather."];

  globalThis.FURNITURE = {
    sofa: { verb: "sit down", say: () => pick(SIT) },
    chair: { verb: "sit down", say: () => pick(SIT) },
    stool: { verb: "sit down", say: () => "The stool discourages long breaks. Clever." },
    "my-desk": { verb: "sit at your desk", say: () => "Your desk. The inbox is empty. Savour it." },
    "spare-desk": { verb: "try the spare desk", say: () => "Nobody works here. Yet, or any more?" },
    "org-chart": {
      verb: "read the org chart",
      say: () =>
        "CEO, over three departments.\n" +
        "CFO: Sales & Marketing, Controller, Corporate Development.\n" +
        "COO: Product Development, Logistics, Supply Chain.\n" +
        "CAO: HR, Legal, Regulatory Compliance.",
    },
    clock: {
      verb: "check the time",
      say: () => {
        const now = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
        return `It is ${now}. The clock has opinions about that.`;
      },
    },
    coffee: { verb: "pour a coffee", say: () => "Hot, black and free. The best benefit on offer.", mug: true },
    sink: { verb: "wash your hands", say: () => "Clean hands. Useful before signing anything." },
    microwave: { verb: "look in the microwave", say: () => "Someone reheated fish. There will be an inquiry." },
    fridge: {
      verb: "open the fridge",
      say: () => pick(["Six yoghurts, all labelled. None of them yours.", "The note says: “Stop taking my lunch.”"]),
    },
    fireplace: { verb: "warm your hands", say: () => "Warm. The old invoices burn beautifully." },
    books: {
      verb: "browse the books",
      say: () => `You leaf through “${pick([
        "Principles of Management",
        "The Wealth of Nations",
        "The Prince",
        "Meditations",
        "Double-Entry Bookkeeping",
      ])}”.`,
    },
    cabinet: { verb: "open the cabinet", say: () => pick(["Receipts. So many receipts.", "Filed under “Miscellaneous”: everything."]) },
    plant: { verb: "tend the plant", say: () => pick(["It looks grateful.", "You remove one dead leaf. Leadership."]) },
    picture: { verb: "admire the picture", say: () => "Rolling hills and no meetings. A fantasy piece." },
    window: { verb: "look outside", say: () => "Green hills. They will still be there at five." },
    certificates: { verb: "read the certificates", say: () => "Proof that somebody passed something." },
    chart: { verb: "study the chart", say: () => "Up and to the right, apart from the bit in red." },
    planning: { verb: "study the board", say: () => "To do: plenty. Doing: some. Done: one." },
    blueprints: { verb: "study the plans", say: () => "Version nine of the plan. Version eight was final." },
    crates: { verb: "inspect the crates", say: () => "This way up, says the side facing down." },
    safe: { verb: "try the safe", say: () => "Locked. The CFO is watching you." },
    chess: { verb: "move a piece", say: () => pick(["You move a pawn. Bold.", "Knight to somewhere confusing."]) },
    globe: {
      verb: "spin the globe",
      say: () => `It stops at ${pick(["Wisconsin", "Rome", "Singapore", "Athens", "the middle of the Pacific"])}.`,
    },
    magazine: { verb: "flick through the magazine", say: () => "“Ten Habits of People Who Read Lists”." },
    bell: { verb: "ring the bell", say: () => "Ding. The receptionist was already looking at you." },
    "front-door": { verb: "try the front door", say: () => "It is your first day. Leaving now would send a message." },
    "boss-desk": { verb: "peek at the paperwork", say: () => "Important papers. You see only the word “synergy”." },
  };
}

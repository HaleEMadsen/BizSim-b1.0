// What the player can use, and what happens. Only seats, things worth reading and
// appliances that take a moment are listed; everything else is scenery (staff may
// still fiddle with it). `seconds` makes something take time before `say` runs.
{
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const SIT = ["Comfortable. Suspiciously so.", "You take a seat.", "Ah. Leather."];

  globalThis.FURNITURE = {
    sofa: { say: () => pick(SIT) },
    chair: { say: () => pick(SIT) },
    stool: { say: () => "The stool discourages long breaks. Clever." },
    "my-desk": { say: () => "Your desk. The inbox is empty. Savour it." },
    "spare-desk": { say: () => "Nobody works here. Yet, or any more?" },
    "org-chart": {
      say: () =>
        "CEO\n" +
        "CFO: VP Sales & Marketing, Controller, Director of Corporate Development\n" +
        "COO: Head of Product, Logistics Manager, Supply Chain Manager\n" +
        "CAO: HR Director, General Counsel, Compliance Officer\n" +
        "Reception reports to the CAO. You report to the CEO.",
    },
    chart: { say: () => "Quarterly figures. Up and to the right, apart from the bit in red." },
    planning: { say: () => "Sprint board. To do: plenty. Doing: some. Done: one." },
    blueprints: { say: () => "Process plan, version nine. Version eight was also final." },
    certificates: { say: () => "Framed credentials. Somebody passed something." },
    coffee: { seconds: 5, say: () => "Hot, black and free. The best benefit on offer.", mug: true },
    microwave: { seconds: 6, say: () => "Lunch is hot in the middle and frozen at the edges." },
    stores: { say: () => "Paper, toner and nine hundred branded stress balls." },
    archive: { say: () => "Every box says URGENT. The newest is from years ago." },
    portrait: { say: () => "The previous CEO. Nobody mentions the previous CEO." },
    sink: { seconds: 4, say: () => "Clean hands. Useful before signing anything." },
  };

  globalThis.LINES = {
    interrupting: () =>
      pick([
        "The talking stops. Every head turns to you.",
        "Silence. Somebody straightens their papers.",
        "This is not your meeting. Everyone here knows it.",
      ]),
    // Someone has noticed you hanging about: polite at first, then less so.
    loitering: (tier) =>
      pick(
        [
          [
            "\u201cCan I help you with something?\u201d",
            "\u201cAre you lost? People get lost.\u201d",
            "\u201cWaiting for somebody?\u201d",
          ],
          [
            "\u201cYou\u2019re still here. Any particular reason?\u201d",
            "\u201cSome of us are paid to look busy. You could try it.\u201d",
            "\u201cYou\u2019re making the interns nervous. We don\u2019t have interns.\u201d",
          ],
          [
            "\u201cSit, work or leave. Pick one.\u201d",
            "\u201cI have a job. I\u2019d like to go back to it.\u201d",
            "\u201cYou are not furniture. Move.\u201d",
          ],
          [
            "\u201cI can stand here all day too, you know.\u201d",
            "\u201cThe CEO will hear about this. Probably at length.\u201d",
          ],
        ][tier],
      ),
    running: () =>
      pick([
        "\u201cWalk, please. Nothing here is that urgent.\u201d",
        "\u201cWhere\u2019s the fire? Other than the fireplace.\u201d",
        "\u201cThis is an office, not a steeplechase.\u201d",
      ]),
    satisfied: () =>
      pick(["\u201cThere. Was that so hard?\u201d", "\u201cMuch better. Carry on.\u201d", "\u201cSplendid. Good day.\u201d"]),
    hovering: () =>
      pick([
        "\u201cOh. Er. Never mind. Another time.\u201d",
        "\u201cYou didn\u2019t hear anything about... no? Forget I asked.\u201d",
        "\u201cI was going to say something. Not here, though.\u201d",
        "\u201cHave you got a minute? No, you look busy.\u201d",
      ]),
  };
}

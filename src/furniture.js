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
    sink: { seconds: 4, say: () => "Clean hands. Useful before signing anything." },
  };

  globalThis.LINES = {
    interrupting: () =>
      pick([
        "The talking stops. Every head turns to you.",
        "Silence. Somebody straightens their papers.",
        "This is not your meeting. Everyone here knows it.",
      ]),
    hovering: () =>
      pick([
        "\u201cOh. Er. Never mind. Another time.\u201d",
        "\u201cYou didn\u2019t hear anything about... no? Forget I asked.\u201d",
        "\u201cI was going to say something. Not here, though.\u201d",
        "\u201cHave you got a minute? No, you look busy.\u201d",
      ]),
  };
}

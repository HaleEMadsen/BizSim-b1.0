// The real world's side of a paycheck: what America took out of one each year, what shares did
// each month, and roughly what living somewhere costs. The wallet (wallet.js) does the sums.
//
// Real: federal brackets, deductions and Social Security limits (Congressional
// Research Service, RL34498; ssa.gov), the 401(k) limits, and the S&P 500's closes and total returns.
// Rough: the states use their 2019 rules in every year, and the costs of living are round figures.
{
  // From each threshold, that share of whatever is above it: for one person, and for a couple
  // filing together. `off` is the standard deduction for each, `each` the exemption for everybody
  // in the house (gone in 2018), and `child` what a child takes off the bill.
  const NEW = [0.1, 0.12, 0.22, 0.24, 0.32, 0.35, 0.37];
  const OLD = [0.1, 0.15, 0.25, 0.28, 0.33, 0.35, 0.396];
  const year = (rates, off, each, one, two, social, plan) => ({ off, each, child: rates === NEW ? 2000 : 1000, steps: [one, two].map((from) => from.map((at, n) => [at, rates[n]])), social, plan });
  const TAX_YEARS = {
    2015: year(OLD, [6300, 12600], 4000, [0, 9225, 37450, 90750, 189300, 411500, 413200], [0, 18450, 74900, 151200, 230450, 411500, 464850], 118500, 18000),
    2016: year(OLD, [6300, 12600], 4050, [0, 9275, 37650, 91150, 190150, 413350, 415050], [0, 18550, 75300, 151900, 231450, 413350, 466950], 118500, 18000),
    2017: year(OLD, [6350, 12700], 4050, [0, 9325, 37950, 91900, 191650, 416700, 418400], [0, 18650, 75900, 153100, 233350, 416700, 470700], 127200, 18000),
    2018: year(NEW, [12000, 24000], 0, [0, 9525, 38700, 82500, 157500, 200000, 500000], [0, 19050, 77400, 165000, 315000, 400000, 600000], 128400, 18500),
    2019: year(NEW, [12200, 24400], 0, [0, 9700, 39475, 84200, 160725, 204100, 510300], [0, 19400, 78950, 168400, 321450, 408200, 612350], 132900, 19000),
    2020: year(NEW, [12400, 24800], 0, [0, 9875, 40125, 85525, 163300, 207350, 518400], [0, 19750, 80250, 171050, 326600, 414700, 622050], 137700, 19500),
    2021: year(NEW, [12550, 25100], 0, [0, 9950, 40525, 86375, 164900, 209400, 523600], [0, 19900, 81050, 172750, 329850, 418850, 628300], 142800, 19500),
    2022: year(NEW, [12950, 25900], 0, [0, 10275, 41775, 89075, 170050, 215950, 539900], [0, 20550, 83550, 178150, 340100, 431900, 647850], 147000, 20500),
    2023: year(NEW, [13850, 27700], 0, [0, 11000, 44725, 95375, 182100, 231250, 578125], [0, 22000, 89450, 190750, 364200, 462500, 693750], 160200, 22500),
  };
  const taxYear = (y) => TAX_YEARS[Math.max(2015, Math.min(2023, y))];

  // The states, as [for one, for a couple]. `off(pay, people)` is what they leave alone.
  const couple = (steps) => [steps, steps.map(([at, rate]) => [at * 2, rate])];
  const WISCONSIN = {
    steps: [[[0, 0.0386], [11760, 0.0504], [23520, 0.0627], [258950, 0.0765]], [[0, 0.0386], [15680, 0.0504], [31360, 0.0627], [345270, 0.0765]]],
    off: (pay, people) => 700 * people + (people > 1 ? Math.max(0, 20110 - 0.19778 * Math.max(0, pay - 22600)) : Math.max(0, 10860 - 0.12 * Math.max(0, pay - 15660))),
  };
  const ILLINOIS = { steps: couple([[0, 0.0495]]), off: (pay, people) => 2275 * people };
  const CALIFORNIA = { steps: couple([[0, 0.01], [8809, 0.02], [20883, 0.04], [32960, 0.06], [45753, 0.08], [57824, 0.093], [295373, 0.103], [354445, 0.113], [590742, 0.123]]), off: (pay, people) => (people > 1 ? 9074 : 4537) };

  // What a month costs one person living comfortably, in 2015 dollars, the cheapest place first.
  const COSTS = ["Rent", "Bills and phone", "Food", "Getting about", "Everything else"];
  const PLACES = {
    town: { name: "Small-town Wisconsin", tax: WISCONSIN, costs: [600, 230, 330, 400, 340], note: "The rent's a joke and the nearest airport isn't. You'll need a car, and then you'll need tires." },
    rapid: { name: "Rapid City, South Dakota", tax: null, costs: [840, 230, 350, 370, 400], note: "No state income tax, and the Black Hills are free. The heating isn't." },
    madison: { name: "Madison, Wisconsin", tax: WISCONSIN, costs: [1050, 220, 370, 330, 450], note: "Middling rent, honest taxes, and more cheese than is wise." },
    austin: { name: "Austin, Texas", tax: null, costs: [1200, 240, 380, 420, 480], note: "No state income tax. The air conditioning collects it instead." },
    chicago: { name: "Chicago, Illinois", tax: ILLINOIS, costs: [1550, 230, 410, 200, 540], note: "One flat rate of tax for everybody, and a train, so no car." },
    francisco: { name: "San Francisco, California", tax: CALIFORNIA, costs: [3000, 220, 500, 200, 650], note: "You'll earn it here and leave it here." },
  };
  // How somebody lives, the most careful first, against what comfortable costs in the same place.
  const LIVING = [
    { name: "Monk", say: "Two roommates, rice, and a coat worn indoors. It works. Nobody visits.", by: [0.5, 0.75, 0.65, 0.5, 0.25] },
    { name: "Careful", say: "A roommate, a slow cooker, and opinions about both.", by: [0.65, 0.85, 0.8, 0.75, 0.55] },
    { name: "Comfortable", say: "Your own front door. Dinner out on Fridays.", by: [1, 1, 1, 1, 1] },
    { name: "Nice", say: "The better building, the newer car, and a trip somewhere with palm trees.", by: [1.2, 1.1, 1.25, 1.3, 1.5] },
    { name: "Flat out", say: "The good apartment, the new car, and friends who only know you as somebody who pays.", by: [1.45, 1.2, 1.55, 1.7, 2.2] },
  ];
  // And how many live on it. The second is a partner at home, and the rest are children.
  const HOUSEHOLDS = [
    { name: "Just you", by: [1, 1, 1, 1, 1], health: 1 },
    { name: "You and a partner", by: [1.1, 1.25, 1.85, 1.6, 1.7], health: 2.1 },
    { name: "A family of three", by: [1.4, 1.4, 2.35, 1.75, 2.3], health: 2.9 },
    { name: "A family of four", by: [1.5, 1.55, 2.9, 1.85, 2.8], health: 2.9 },
    { name: "A family of five", by: [1.75, 1.7, 3.5, 1.95, 3.3], health: 2.9 },
  ];

  // The S&P 500 at the end of each month, from December 2014, and each year's return with dividends.
  const CLOSES = `2058.90
1994.99 2104.50 2067.89 2085.51 2107.39 2063.11 2103.84 1972.18 1920.03 2079.36 2080.41 2043.94
1940.24 1932.23 2059.74 2065.30 2096.95 2098.86 2173.60 2170.95 2168.27 2126.15 2198.81 2238.83
2278.87 2363.64 2362.72 2384.20 2411.80 2423.41 2470.30 2471.65 2519.36 2575.26 2647.58 2673.61
2823.81 2713.83 2640.87 2648.05 2705.27 2718.37 2816.29 2901.52 2913.98 2711.74 2760.17 2506.85
2704.10 2784.49 2834.40 2945.83 2752.06 2941.76 2980.38 2926.46 2976.74 3037.56 3140.98 3230.78
3225.52 2954.22 2584.59 2912.43 3044.31 3100.29 3271.12 3500.31 3363.00 3269.96 3621.63 3756.07
3714.24 3811.15 3972.89 4181.17 4204.11 4297.50 4395.26 4522.68 4307.54 4605.38 4567.00 4766.18
4515.55 4373.94 4530.41 4131.93 4132.15 3785.38 4130.29 3955.00 3585.62 3871.98 4080.11 3839.50
4076.60 3970.15 4109.31 4169.48 4179.83 4450.38 4588.96 4507.66 4288.05 4193.80 4567.80 4769.83`.split(/\s+/).map(Number);
  const RETURNS = { 2015: 0.0138, 2016: 0.1196, 2017: 0.2183, 2018: -0.0438, 2019: 0.3149, 2020: 0.184, 2021: 0.2871, 2022: -0.1811, 2023: 0.2629 };

  /** What a fund that owns the whole index did in month "2020-03", dividends and all, as a share. */
  function marketIn(key) {
    const [y, m] = key.split("-").map(Number);
    if (!RETURNS[y]) return 0.0057;
    const n = (y - 2015) * 12 + m;
    const dividends = ((1 + RETURNS[y]) / (CLOSES[(y - 2014) * 12] / CLOSES[(y - 2015) * 12])) ** (1 / 12);
    return (CLOSES[n] / CLOSES[n - 1]) * dividends - 1;
  }

  // Things that happen to people with a bank account: what, and how much, in 2015 dollars.
  const MISHAPS = [
    ["The car wants a new alternator. It has wanted one for some time.", 640], ["A crown, for the tooth you said was fine.", 880], ["A wedding, three states away. They've registered for a stand mixer.", 720],
    ["Your phone and a flight of stairs have met.", 410], ["The security deposit on a sofa that was described as \u201clike new\u201d.", 350], ["A tow. The sign was behind a tree.", 290], ["The vet. It ate a sock.", 760],
    ["The laptop has died, and it took its warranty with it by nine days.", 930], ["An urgent care visit, to be told to rest.", 260], ["A cousin's fundraiser, attended out of guilt.", 150],
  ];

  Object.assign(globalThis, { taxYear, PLACES, COSTS, LIVING, HOUSEHOLDS, MISHAPS, marketIn });
}

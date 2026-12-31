// Sample people for the test. In the game they'd be the colleagues you already have.
const CAST = {
  Ingrid: { name: "Ingrid Halloran", title: "Chief Executive", voice: "rounded", rate: 0.96, look: { woman: true, hair: "grey", style: "bob", features: ["aged", "glasses"], skin: "white", coat: "navy", shirt: "#f3e9cd", pearls: true, eye: "#456075" }, manner: "patient, warm and dry; explains the reason behind things, and corrects without hurting" },
  Marcus: { name: "Marcus Bell", title: "Chief Financial Officer", voice: "buttery", rate: 1, look: { hair: "dark", style: "cropped", features: ["beard", "handsome"], skin: "black", coat: "brown", tie: "#c79a3e" }, manner: "exact and calm; wants the number, then what it rests on" },
  Priya: { name: "Priya Raman", title: "Chief Operating Officer", voice: "airy", rate: 1.1, look: { woman: true, hair: "dark", style: "long", features: ["lovely"], skin: "brown", coat: "russet", shirt: "#f3e9cd" }, manner: "quick and blunt; protective of her engineers and support team" },
  Walter: { name: "Walter Eckhart", title: "Chief Administrative Officer", voice: "buttery", rate: 0.86, look: { hair: "grey", style: "bald", features: ["aged", "heavy"], heavy: true, skin: "white", coat: "green", tie: "#84412c" }, manner: "slow, courteous and wary of risk; fond of a story" },
  Dana: { name: "Dana Whitlock", title: "VP, Sales", voice: "glassy", rate: 1.12, look: { woman: true, hair: "dark", style: "curly", features: [], skin: "black", coat: "mustard", shirt: "#4f7150" }, manner: "cheerful, competitive and a little defensive about promises made to customers" },
};
const FACTS = `COMPANY: Tallgrass Software sells scheduling software to clinics. 212 staff. Third quarter just closed: revenue $8.4m, up 6% on the quarter before. Customer churn rose from 2.1% to 3.4% a month. 41 clinics left; 27 of them had joined within the last 90 days. Support first-reply time went from 3 hours to 9 after two people left support. Sales beat its target by 12%. Cash runway is 19 months.
THE PLAYER is the CEO's apprentice, in their first year. No need to use a name for them.`;
const SLIDES = [
  { title: "We are losing new clinics", bars: [["Q1", 2.0], ["Q2", 2.1], ["Q3", 3.4]], foot: "Customers lost each month, %" },
  { title: "Most left within 90 days", bars: [["Under 90 days", 27], ["Older", 14]], foot: "Clinics that left in Q3" },
  { title: "Replies got three times slower", bars: [["Q2", 3], ["Q3", 9]], foot: "Hours to a first reply from support" },
];
const MODES = {
  one: { tab: "One-on-one", present: ["Ingrid"], first: "Ingrid", open: "Come in, and shut the door. You've had the third quarter numbers since Monday. Before I tell you what I think, tell me what worries you most, and why.",
    brief: "This is a private one-on-one in the CEO's office. Ingrid is giving the apprentice feedback and drawing out their reasoning about the third quarter. She asks one question at a time." },
  staff: { tab: "Staff meeting", present: ["Marcus", "Priya", "Ingrid", "Walter", "Dana"], first: "Ingrid", open: "Right, everyone's here. Churn first. Our apprentice has been through the figures, so we'll start there. What did you find? Then the rest of you can argue.",
    brief: "This is the weekly staff meeting. The executives react to what the player says, and to each other. They disagree: Dana thinks support is the problem, Priya thinks sales signs up clinics that don't fit, Marcus wants the cost of either fix, Walter worries about how fast new support staff can be hired. One to three of them speak each turn. If the player names somebody, that person answers." },
  talk: { tab: "Presentation", present: ["Marcus", "Priya", "Ingrid", "Walter", "Dana"], first: "Ingrid", open: "Whenever you're ready. You have three slides and about two minutes. We'll hold our questions until you've finished.",
    brief: `The player is presenting to the executives, standing, with three slides: ${SLIDES.map((s) => `"${s.title}"`).join(", ")}.` },
};

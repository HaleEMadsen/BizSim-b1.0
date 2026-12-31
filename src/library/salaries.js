// What each job pays, at a private software firm of some 50 to 200 people that sells between $8M
// and $40M a year. Kept in one place, so that nobody's pay contradicts the org chart.
//
// A line is [salary from, salary to, bonus, shares], salaries in thousands of dollars a year and
// the other two as a share of salary: the bonus aimed at, and a year's worth of company shares.
//
// The salaries start from two sources: Robert Half's 2018 salary guide for the jobs in Finance
// (FP&A manager $83,500 to $135,000, VP Finance about $176,500, CFO about $192,500, before any
// bonus), and the US labor statistics for software publishers in May 2018 for the rest (developer
// $117,270, sales manager $162,490, support $42,660, receptionist $33,570). Those averages count
// Microsoft too, so most lines here sit a little under them. What nobody publishes for a firm like
// this, above all bonuses and shares, is a guess.
{
  const SALARIES = {
    "Chief Executive Officer": [240, 280, 0.25, 0.3],
    "Chief Financial Officer": [188, 208, 0.2, 0.2],
    "Chief Operating Officer": [188, 212, 0.2, 0.2],
    "VP of Sales & Marketing": [175, 198, 0.3, 0.15],
    "VP of People & Legal": [165, 185, 0.15, 0.12],

    "Controller": [108, 126, 0.1, 0.04],
    "Corporate Development Lead": [120, 138, 0.15, 0.06],
    "Engineering Lead": [138, 156, 0.1, 0.08],
    "Product Manager": [116, 134, 0.1, 0.06],
    "Customer Success Lead": [92, 110, 0.1, 0.04],
    "Sales Manager": [110, 130, 0.35, 0.05],
    "Marketing Lead": [108, 126, 0.1, 0.05],
    "Legal Counsel": [138, 158, 0.1, 0.05],
    "HR Lead": [92, 110, 0.08, 0.03],
    "Office Manager": [58, 70, 0.04, 0],

    "Accountant": [56, 72, 0.04, 0],
    "Billing & Payroll Specialist": [46, 56, 0.03, 0],
    "Financial Planning Analyst": [66, 82, 0.06, 0.02],
    "Corporate Development Analyst": [70, 86, 0.08, 0.02],
    "Developer": [92, 128, 0.05, 0.05],
    "DevOps Engineer": [98, 128, 0.05, 0.05],
    "Associate Product Manager": [72, 88, 0.05, 0.03],
    "Product Designer": [78, 98, 0.05, 0.03],
    "Support Representative": [38, 48, 0.03, 0],
    "Account Executive": [64, 82, 0.8, 0.02],
    "Sales Development Representative": [42, 52, 0.4, 0],
    "Content Writer": [54, 68, 0.03, 0],
    "Growth Specialist": [66, 84, 0.05, 0.02],
    "Marketing Designer": [54, 68, 0.03, 0],
    "Paralegal": [54, 68, 0.03, 0],
    "Compliance Analyst": [62, 78, 0.04, 0],
    "Recruiter": [58, 74, 0.1, 0],
    "IT Support": [48, 60, 0.03, 0],
    "Office Coordinator": [38, 46, 0.02, 0],
    "Receptionist": [32, 38, 0.02, 0],
  };

  /** What somebody in `title` earns, in thousands: `at` is where in the range they sit, from 0 to 1. */
  function salaryFor(title, at = 0.5) {
    const [low, high, bonus, shares] = SALARIES[title];
    const salary = Math.round(low + (high - low) * at);
    return { low, high, salary, bonus, shares, total: Math.round(salary * (1 + bonus + shares)) };
  }

  Object.assign(globalThis, { SALARIES, salaryFor });
}

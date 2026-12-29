// How the company's org chart changes with its size, from 30 people to 200. The five senior
// executives are fixed. Below them, teams grow, split and gain a layer of managers at about
// the sizes real software companies do it; docs/people.md says where that comes from. At 46
// it is exactly the company the game starts with (JOBS in people.js).
//
// The player must never see ahead: the lobby shows only the company as it stands, so the page
// does not load this file yet. Nothing hires or fires yet: that comes with the quarterly turns, which should walk
// `changes` up or down to the new headcount.
{
  const SIZES = [30, 46, 60, 80, 100, 125, 160, 200];

  // How many hold each job at each size. A `manager` gathers the jobs listed under them once
  // there is one; until then those people answer to the head of the team.
  const role = (title, ...counts) => ({ title, counts });
  const group = (name, manager, roles, rest = {}) => ({ name, manager, roles, ...rest });
  const team = (name, lead, roles, groups = []) => ({ name, lead, roles, groups });

  const TOP = [
    role("Chief Executive Officer", 1, 1, 1, 1, 1, 1, 1, 1),
    role("Receptionist", 1, 1, 1, 1, 1, 1, 1, 1),
    role("Executive Assistant", 0, 0, 0, 1, 1, 1, 1, 1),
  ];
  const DEPARTMENTS = [
    {
      id: "cfo", name: "Finance", head: "Chief Financial Officer",
      teams: [
        team("Accounting", { 30: "Controller" }, [
          role("Accountant", 1, 2, 2, 2, 3, 3, 4, 5),
          role("Billing & Payroll Specialist", 1, 1, 1, 1, 1, 2, 2, 2),
        ], [
          group("Financial Planning", role("Financial Planning Manager", 0, 0, 0, 0, 1, 1, 1, 1), [
            role("Financial Planning Analyst", 0, 1, 1, 1, 2, 2, 2, 3),
          ], { own: true }), // reports to the CFO once it has a manager
        ]),
        team("Corporate Development", { 30: "Corporate Development Lead" }, [
          role("Corporate Development Analyst", 0, 1, 1, 1, 1, 1, 1, 2),
        ]),
      ],
    },
    {
      id: "coo", name: "Operations", head: "Chief Operating Officer",
      teams: [
        team("Engineering", { 30: "Engineering Lead", 60: "Director of Engineering", 125: "VP of Engineering" }, [], [
          group("Developers", role("Engineering Manager", 0, 0, 2, 2, 3, 4, 5, 6), [role("Developer", 4, 6, 9, 16, 17, 23, 30, 42)]),
          group("Platform", role("Platform Manager", 0, 0, 0, 0, 1, 1, 2, 2), [
            role("DevOps Engineer", 1, 1, 1, 2, 2, 3, 4, 5),
            role("Quality Engineer", 0, 0, 0, 1, 2, 3, 4, 5),
            role("Security Engineer", 0, 0, 0, 0, 1, 1, 2, 2),
            role("Data Analyst", 0, 0, 0, 1, 1, 2, 3, 4),
          ]),
        ]),
        team("Product", { 30: "Product Manager", 80: "Director of Product" }, [
          role("Senior Product Manager", 0, 0, 0, 1, 2, 3, 4, 5),
          role("Associate Product Manager", 0, 1, 1, 1, 1, 1, 2, 2),
        ], [
          group("Design", role("Design Manager", 0, 0, 0, 0, 0, 1, 1, 1), [role("Product Designer", 1, 1, 2, 2, 3, 4, 5, 6)]),
        ]),
        team("Customer Success", { 30: "Customer Success Lead", 80: "Director of Customer Success" }, [], [
          group("Support", role("Support Manager", 0, 0, 0, 0, 1, 1, 1, 2), [role("Support Representative", 2, 3, 4, 5, 6, 7, 9, 12)]),
          group("Accounts", role("Customer Success Team Lead", 0, 0, 0, 0, 1, 1, 2, 3), [
            role("Customer Success Manager", 0, 0, 2, 4, 4, 7, 8, 12),
            role("Onboarding Specialist", 0, 0, 0, 1, 2, 2, 3, 4),
          ]),
        ]),
      ],
    },
    {
      id: "sales", name: "Sales & Marketing", head: "VP of Sales & Marketing",
      teams: [
        team("Sales", { 30: "Sales Manager", 80: "Director of Sales" }, [
          role("Sales Operations Analyst", 0, 0, 1, 1, 1, 1, 2, 2),
          role("Sales Engineer", 0, 0, 0, 1, 1, 1, 2, 2),
        ], [
          group("Closing", role("Regional Sales Manager", 0, 0, 0, 0, 1, 2, 2, 2), [role("Account Executive", 2, 3, 5, 6, 7, 9, 13, 15)]),
          group("Prospecting", role("Sales Development Manager", 0, 0, 0, 1, 1, 1, 1, 1), [role("Sales Development Representative", 1, 2, 3, 3, 4, 5, 6, 8)]),
        ]),
        team("Marketing", { 30: "Marketing Lead", 100: "Director of Marketing" }, [
          role("Content Writer", 0, 1, 1, 1, 1, 1, 2, 2),
          role("Growth Specialist", 1, 1, 1, 1, 2, 2, 3, 3),
          role("Marketing Designer", 0, 1, 1, 1, 1, 1, 1, 2),
          role("Product Marketer", 0, 0, 0, 1, 1, 2, 2, 3),
          role("Events Manager", 0, 0, 0, 0, 0, 1, 1, 1),
        ]),
      ],
    },
    {
      id: "hr", name: "People & Legal", head: "VP of People & Legal",
      teams: [
        team("Legal", { 30: "Legal Counsel", 125: "General Counsel" }, [
          role("Associate Counsel", 0, 0, 0, 0, 0, 0, 0, 1),
          role("Paralegal", 0, 1, 1, 1, 1, 1, 1, 1),
          role("Compliance Analyst", 0, 1, 1, 1, 1, 1, 1, 1),
        ]),
        team("People", { 30: "HR Lead", 100: "Director of People" }, [
          role("HR Generalist", 0, 0, 0, 0, 1, 1, 2, 2),
        ], [
          group("Recruiting", role("Recruiting Manager", 0, 0, 0, 0, 0, 0, 1, 1), [role("Recruiter", 0, 1, 2, 2, 2, 3, 4, 5)]),
        ]),
        team("Office", { 30: "Office Manager" }, [
          role("IT Support", 0, 1, 1, 1, 2, 2, 3, 4),
          role("Office Coordinator", 0, 1, 1, 1, 1, 1, 1, 1),
        ]),
      ],
    },
  ];

  // Heads of department and team leads are there at every size; only their titles change.
  const jobsIn = (t) => [...t.roles, ...t.groups.flatMap((g) => [...g.roles, g.manager])];
  const JOBS = [...TOP, ...DEPARTMENTS.flatMap((d) => d.teams.flatMap(jobsIn))];
  const FIXED = DEPARTMENTS.reduce((sum, d) => sum + 1 + d.teams.length, 0);
  const MANAGERS = new Set(DEPARTMENTS.flatMap((d) => d.teams.flatMap((t) => t.groups.map((g) => g.manager))));
  const titleAt = (titles, size) => titles[Math.max(...Object.keys(titles).map(Number).filter((from) => from <= size))];

  /**
   * The jobs in the order they are filled as the company grows, one per head. Between two
   * sizes each job fills evenly, and managers come last: a team outgrows its boss first.
   * Shrinking walks the same list backwards, so the newest layer is the first to go.
   */
  const changes = [];
  for (let k = 0; k + 1 < SIZES.length; k++) {
    const band = [];
    for (const job of JOBS) {
      const extra = job.counts[k + 1] - job.counts[k];
      for (let n = 0; n < extra; n++) band.push({ job, due: MANAGERS.has(job) ? 1 : (n + 0.5) / extra });
    }
    changes.push(...band.sort((a, b) => a.due - b.due).map(({ job }) => job));
  }

  const clampSize = (size) => Math.min(Math.max(Math.round(size), SIZES[0]), SIZES.at(-1));

  /** Who joins, in order, going from one headcount to another; or who leaves, going down. */
  function movesBetween(from, to) {
    const [a, b] = [clampSize(from) - SIZES[0], clampSize(to) - SIZES[0]];
    const titles = (list) => list.map((job) => job.title);
    return b >= a ? { join: titles(changes.slice(a, b)), leave: [] } : { join: [], leave: titles(changes.slice(b, a)).reverse() };
  }

  /** `total` people shared out among `ways` managers as evenly as they go. */
  const share = (total, ways) => Array.from({ length: ways }, (_, n) => Math.floor((total + n) / ways)).reverse();

  /**
   * The whole chart at a headcount: { size, top, departments: [{ id, name, head, size,
   * teams: [{ name, lead, size, roles: [[title, count]], groups: [{ name, manager,
   * managers, spans, roles }] }] }] }. `spans` is how many people each manager has.
   */
  function orgAt(headcount) {
    const size = clampSize(headcount);
    const counts = new Map(JOBS.map((job) => [job, job.counts[0]]));
    for (const job of changes.slice(0, size - SIZES[0])) counts.set(job, counts.get(job) + 1);
    const filled = (roles) => roles.map((job) => [job.title, counts.get(job)]).filter(([, count]) => count);
    const sum = (roles) => roles.reduce((total, [, count]) => total + count, 0);

    const departments = DEPARTMENTS.map(({ id, name, head, teams }) => {
      const shown = [];
      for (const t of teams) {
        const entry = { name: t.name, lead: titleAt(t.lead, size), roles: filled(t.roles), groups: [] };
        shown.push(entry);
        for (const g of t.groups) {
          const [managers, roles] = [counts.get(g.manager), filled(g.roles)];
          if (!managers) entry.roles.push(...roles);
          else if (g.own) shown.push({ name: g.name, lead: g.manager.title, roles, groups: [] });
          else entry.groups.push({ name: g.name, manager: g.manager.title, managers, spans: share(sum(roles), managers), roles });
        }
      }
      for (const t of shown) t.size = 1 + sum(t.roles) + t.groups.reduce((total, g) => total + g.managers + sum(g.roles), 0);
      return { id, name, head, teams: shown, size: 1 + shown.reduce((total, t) => total + t.size, 0) };
    });
    return { size, top: filled(TOP), departments };
  }

  globalThis.orgPlan = { SIZES, orgAt, movesBetween, changes };
}

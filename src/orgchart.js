// The org chart in the lobby, drawn from the people who actually work here this time. The
// CEO is at the top, the four who report to the CEO each head a column, and below each of
// them come the team leads with their own people. Lines join everyone to their boss.
// Buttons above it show the same company at other sizes, from orgplan.js, by job and count.
{
  const DEPARTMENTS = [
    ["cfo", "Finance"], ["coo", "Operations"], ["sales", "Sales & Marketing"], ["hr", "People & Legal"],
  ];

  // There is only so much room on a wall.
  const SHORT = {
    "Billing & Payroll Specialist": "Billing & Payroll",
    "Financial Planning Analyst": "Planning",
    "Corporate Development Analyst": "Corp Dev Analyst",
    "Associate Product Manager": "Associate PM",
    "Support Representative": "Support Rep",
    "Sales Development Representative": "Sales Dev Rep",
    "Account Executive": "Account Exec",
    "DevOps Engineer": "DevOps",
    "Product Designer": "Designer",
    "Marketing Designer": "Designer",
    "Compliance Analyst": "Compliance",
    "Office Coordinator": "Coordinator",
    "Sales Operations Analyst": "Sales Ops",
    "Senior Product Manager": "Senior PM",
    "Customer Success Manager": "Success Manager",
    "Onboarding Specialist": "Onboarding",
  };

  /** Who runs what: the CEO, then heads of department, team leads and their reports. */
  function hierarchy(people) {
    const by = (dept, rank) => people.filter((p) => p.job.dept === dept && p.job.rank === rank);
    // Reception sits in the lobby but answers to the office manager.
    const teamOf = (p) => (p.job.dept === "lobby" ? "Office" : p.job.team);
    const deptOf = (p) => (p.job.dept === "lobby" ? "hr" : p.job.dept);
    return {
      ceo: by("executive", 4)[0],
      departments: DEPARTMENTS.map(([id, name]) => ({
        id, name, head: by(id, 3)[0],
        size: people.filter((p) => deptOf(p) === id).length,
        teams: by(id, 2).map((lead) => ({
          name: lead.job.team, lead,
          reports: people.filter((p) => p.job.rank === 1 && deptOf(p) === id && teamOf(p) === lead.job.team),
        })),
      })),
    };
  }

  /** Fill `parent` with the chart. `portrait` draws the face of someone, or of the player. */
  function drawOrgChart(parent, people, portrait) {
    const sizes = parent.appendChild(document.createElement("div"));
    sizes.className = "sizes";
    sizes.append("Headcount");
    const holder = parent.appendChild(document.createElement("div"));
    const today = people.length;
    const show = (size) => {
      for (const b of sizes.querySelectorAll("button")) b.setAttribute("aria-pressed", String(Number(b.value) === size));
      holder.replaceChildren();
      if (size === today) drawToday(holder, people, portrait);
      else drawPlan(holder, orgPlan.orgAt(size), people, portrait);
    };
    for (const size of [...new Set([...orgPlan.SIZES, today])].sort((a, b) => a - b)) {
      const button = sizes.appendChild(document.createElement("button"));
      Object.assign(button, { type: "button", value: size, textContent: size === today ? `${size} today` : size });
      button.addEventListener("click", () => show(size));
    }
    show(today);
  }

  /** The company at another size: the five executives, then jobs and how many hold them. */
  function drawPlan(parent, plan, people, portrait) {
    const add = (to, tag, name, text = "") => {
      const node = to.appendChild(document.createElement(tag));
      node.className = name;
      node.textContent = text;
      return node;
    };
    const card = (to, title, kind, who) => {
      const box = add(to, "div", `card ${kind}`);
      if (who) box.append(portrait(who));
      const words = add(box, "div", "words");
      if (who) add(words, "strong", "", who.name);
      add(words, who ? "span" : "strong", "", title);
      return box;
    };
    const jobs = (to, roles) => {
      const list = add(to, "ul", "reports");
      for (const [title, count] of roles) {
        const row = add(list, "li", "");
        add(row, "span", "name", SHORT[title] || title);
        add(row, "span", "title", `× ${count}`);
      }
    };
    const { ceo, departments: now } = hierarchy(people);
    const chart = add(parent, "div", "chart plan");
    const top = add(chart, "div", "top");
    card(top, ceo.job.title, "ceo", ceo);
    if (plan.top.some(([title]) => title === "Executive Assistant")) card(top, "Executive Assistant", "you");
    const columns = add(chart, "div", "columns");
    for (const { id, name, head, size, teams } of plan.departments) {
      const column = add(columns, "section", `department ${id}`);
      // As on today's chart, reception answers to the office manager.
      const desk = id === "hr" ? plan.top.filter(([title]) => title === "Receptionist") : [];
      add(column, "h3", "", name).append(add(column, "small", "", `${size + desk.length} people`));
      card(column, head, "head", now.find((d) => d.id === id).head);
      const list = add(column, "div", "teams");
      for (const team of teams) {
        const box = add(list, "div", "team");
        card(box, team.lead, "lead");
        const roles = team.name === "Office" ? [...desk, ...team.roles] : team.roles;
        if (roles.length) jobs(box, roles);
        for (const { manager, managers, spans, roles: under } of team.groups) {
          const group = add(box, "div", "group");
          const span = spans[0] === spans.at(-1) ? spans[0] : `${spans.at(-1)} or ${spans[0]}`;
          const line = add(group, "div", "manager");
          add(line, "strong", "", managers > 1 ? `${managers} ${manager}s` : manager);
          add(line, "span", "", managers > 1 ? `${span} each` : `leads ${span}`);
          jobs(group, under);
        }
      }
    }
  }

  function drawToday(parent, people, portrait) {
    const add = (to, tag, name, text = "") => {
      const node = to.appendChild(document.createElement(tag));
      node.className = name;
      node.textContent = text;
      return node;
    };
    const card = (to, who, title, name, kind) => {
      const box = add(to, "div", `card ${kind}`);
      box.append(portrait(who));
      const words = add(box, "div", "words");
      add(words, "strong", "", name);
      add(words, "span", "", title);
      return box;
    };
    const { ceo, departments } = hierarchy(people);
    const chart = add(parent, "div", "chart");
    const top = add(chart, "div", "top");
    card(top, ceo, ceo.job.title, ceo.name, "ceo");
    card(top, null, "Apprentice to the CEO", "You", "you");
    const columns = add(chart, "div", "columns");
    for (const { id, name, head, size, teams } of departments) {
      const column = add(columns, "section", `department ${id}`);
      add(column, "h3", "", name).append(add(column, "small", "", `${size} people`));
      card(column, head, head.job.title, head.name, "head");
      const list = add(column, "div", "teams");
      for (const team of teams) {
        const box = add(list, "div", "team");
        card(box, team.lead, team.lead.job.title, team.lead.name, "lead");
        const reports = add(box, "ul", "reports");
        for (const who of team.reports) {
          const row = add(reports, "li", "");
          row.append(portrait(who));
          add(row, "span", "name", who.name);
          add(row, "span", "title", (SHORT[who.job.title] || who.job.title) + (who.remote ? "*" : ""));
        }
      }
    }
  }

  Object.assign(globalThis, { hierarchy, drawOrgChart });
}

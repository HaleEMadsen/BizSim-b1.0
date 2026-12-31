// The org chart in the lobby, drawn from the people who actually work here this time. The
// CEO is at the top, the four who report to the CEO each head a column, and below each of
// them come the team leads with their own people. The player hangs from their own boss. Lines join everyone to their boss.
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

  /**
   * Fill `parent` with the chart. `portrait` draws the face of someone, or of the player, who
   * hangs from `boss`: the CEO, unless they're told otherwise. `interim` is whether that boss is
   * only standing in, and `lately` what has changed: [{ text, when }], the newest first.
   */
  function drawOrgChart(parent, people, portrait, standing = "Apprentice to the CEO", boss = null, { interim = false, lately = [] } = {}) {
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
    const titleOf = (p) => p.job.title + (interim && p === boss ? " (interim)" : "");
    const { ceo, departments } = hierarchy(people);
    const chart = add(parent, "div", "chart");
    const top = add(chart, "div", "top");
    card(top, ceo, titleOf(ceo), ceo.name, "ceo");
    const mine = departments.find(({ head }) => head === boss);
    if (!mine) card(top, null, standing, "You", "you");
    const columns = add(chart, "div", "columns");
    for (const { id, name, head, size, teams } of departments) {
      const column = add(columns, "section", `department ${id}`);
      add(column, "h3", "", name).append(add(column, "small", "", `${size + (id === mine?.id ? 1 : 0)} people`));
      card(column, head, titleOf(head), head.name, "head");
      const list = add(column, "div", "teams");
      if (id === mine?.id) card(add(list, "div", "team mine"), null, standing, "You", "lead you");
      for (const team of teams) {
        const box = add(list, "div", "team");
        card(box, team.lead, team.lead.job.title, team.lead.name, "lead");
        const reports = add(box, "ul", "reports");
        for (const who of team.reports) {
          const row = add(reports, "li", who.vacant ? "vacant" : "");
          if (!who.vacant) row.append(portrait(who));
          add(row, "span", "name", who.vacant ? "Vacant" : who.name);
          add(row, "span", "title", (SHORT[who.job.title] || who.job.title) + (who.remote && !who.vacant ? "*" : ""));
        }
      }
    }
    if (!lately.length) return;
    const list = add(add(parent, "div", "lately"), "ul", "");
    list.before(Object.assign(document.createElement("h3"), { textContent: "Lately" }));
    for (const { text, when } of lately) add(list, "li", "", ` ${text}`).prepend(Object.assign(document.createElement("small"), { textContent: when }));
  }

  Object.assign(globalThis, { hierarchy, drawOrgChart });
}

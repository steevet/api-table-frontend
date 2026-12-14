(() => {
  const { API_URL = "", LEAGUES = [] } = window.APP_CONFIG || {};
  const base = API_URL.trim().replace(/\/+$/, "");

  const tabs = document.getElementById("tabs");
  const tbody = document.getElementById("rows");
  const empty = document.getElementById("empty");
  const error = document.getElementById("error");
  const updated = document.getElementById("updated");

  document.getElementById("source").textContent = base
    ? `Source: ${base}`
    : "Showing mock data. Set API_URL in config.js to use your API.";

  let current = null;

  // ---------- Tabs ----------

  LEAGUES.forEach((league) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.dataset.id = league.id;
    btn.innerHTML = `<span>${league.name}</span><small>${league.country}</small>`;
    btn.addEventListener("click", () => select(league.id));
    tabs.appendChild(btn);
  });

  function select(id) {
    current = id;
    for (const b of tabs.children) b.setAttribute("aria-selected", b.dataset.id === id);
    load(id);
  }

  // ---------- Data ----------

  async function fetchStandings(id) {
    if (!base) return mockStandings(id);
    // builds the URL
    const res = await fetch(`${base}/${encodeURIComponent(id)}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`API responded with ${res.status} ${res.statusText}`);
    const json = await res.json();
    const rows = Array.isArray(json) ? json : json.standings || json.data;
    if (!Array.isArray(rows)) throw new Error("Unexpected API response: expected an array of clubs.");
    return rows;
  }

  async function load(id) {
    error.hidden = true;
    empty.hidden = false;
    empty.textContent = "Loading…";
    tbody.replaceChildren();
    try {
      const rows = await fetchStandings(id);
      if (id !== current) return; // user switched tabs while loading
      render(rows);
      updated.textContent = `Updated ${new Date().toLocaleTimeString()}`;
    } catch (err) {
      if (id !== current) return;
      empty.hidden = true;
      error.textContent = err.message || String(err);
      error.hidden = false;
    }
  }

  // ---------- Rendering ----------

  function render(rows) {
    const sorted = [...rows].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const total = sorted.length;

    tbody.replaceChildren(
      ...sorted.map((r, i) => {
        const pos = r.position ?? i + 1;
        const gd = r.goalDifference ?? (r.goalsFor ?? 0) - (r.goalsAgainst ?? 0);
        const tr = document.createElement("tr");
        const zone = pos <= 4 ? "ucl" : pos <= 6 ? "uel" : pos > total - 3 ? "rel" : "";
        if (zone) tr.className = zone;

        tr.append(
          cell(pos, "pos"),
          cell(r.club ?? r.team ?? "", "club"),
          cell(r.played),
          cell(r.won),
          cell(r.drawn),
          cell(r.lost),
          cell(r.goalsFor, "wide"),
          cell(r.goalsAgainst, "wide"),
          cell(gd > 0 ? `+${gd}` : gd),
          cell(r.points, "pts"),
          formCell(r.form)
        );
        return tr;
      })
    );
    empty.hidden = total > 0;
    empty.textContent = "No standings available.";
  }

  function cell(value, cls) {
    const td = document.createElement("td");
    if (cls) td.className = cls;
    td.textContent = value ?? "";
    return td;
  }

  function formCell(form) {
    const td = cell("", "form");
    const list = Array.isArray(form) ? form : typeof form === "string" ? form.split("") : [];
    for (const result of list.slice(-5)) {
      const r = String(result).toUpperCase();
      const pill = document.createElement("span");
      pill.className = `pill ${r === "W" ? "w" : r === "D" ? "d" : "l"}`;
      pill.textContent = r;
      td.appendChild(pill);
    }
    return td;
  }

  // ---------- Mock data (used when API_URL is empty) ----------
  // Club lists are placeholders and the numbers are generated, not real results.

  const MOCK_CLUBS = {
    "premier-league": ["Arsenal", "Manchester City", "Liverpool", "Chelsea", "Aston Villa", "Newcastle United", "Tottenham Hotspur", "Manchester United", "Brighton", "Nottingham Forest", "Brentford", "Fulham", "Crystal Palace", "Bournemouth", "West Ham United", "Everton", "Wolves", "Leeds United", "Burnley", "Sunderland"],
    "la-liga": ["Real Madrid", "Barcelona", "Atlético Madrid", "Athletic Club", "Villarreal", "Real Betis", "Real Sociedad", "Celta Vigo", "Sevilla", "Girona", "Osasuna", "Valencia", "Rayo Vallecano", "Getafe", "Mallorca", "Espanyol", "Alavés", "Levante", "Elche", "Real Oviedo"],
    "serie-a": ["Inter", "Napoli", "Juventus", "AC Milan", "Atalanta", "Roma", "Lazio", "Fiorentina", "Bologna", "Como", "Torino", "Udinese", "Genoa", "Cagliari", "Parma", "Lecce", "Verona", "Sassuolo", "Cremonese", "Pisa"],
    "bundesliga": ["Bayern Munich", "Bayer Leverkusen", "Borussia Dortmund", "RB Leipzig", "Eintracht Frankfurt", "VfB Stuttgart", "SC Freiburg", "Mainz 05", "Wolfsburg", "Borussia Mönchengladbach", "Werder Bremen", "Union Berlin", "Augsburg", "Hoffenheim", "Hamburger SV", "FC Köln", "Heidenheim", "St. Pauli"],
    "ligue-1": ["Paris Saint-Germain", "Marseille", "Monaco", "Lille", "Lyon", "Nice", "Lens", "Strasbourg", "Rennes", "Brest", "Toulouse", "Nantes", "Auxerre", "Angers", "Le Havre", "Lorient", "Metz", "Paris FC"],
  };

  function mockStandings(id) {
    const clubs = MOCK_CLUBS[id] || [];
    let seed = [...id].reduce((s, c) => s + c.charCodeAt(0), 0);
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const played = 15;

    const rows = clubs.map((club, i) => {
      const strength = 1 - i / clubs.length; // earlier in the list = stronger
      let won = 0, drawn = 0, lost = 0;
      const form = [];
      for (let g = 0; g < played; g++) {
        const x = rand() + strength * 0.5 - 0.25;
        const r = x > 0.6 ? "W" : x > 0.35 ? "D" : "L";
        r === "W" ? won++ : r === "D" ? drawn++ : lost++;
        form.push(r);
      }
      const goalsFor = won * 2 + drawn + Math.floor(rand() * 6);
      const goalsAgainst = lost * 2 + drawn + Math.floor(rand() * 6);
      return { club, played, won, drawn, lost, goalsFor, goalsAgainst, points: won * 3 + drawn, form: form.slice(-5) };
    });

    rows.sort((a, b) => b.points - a.points || (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst) || b.goalsFor - a.goalsFor);
    rows.forEach((r, i) => (r.position = i + 1));
    return new Promise((resolve) => setTimeout(() => resolve(rows), 250));
  }

  // ---------- Start ----------

  if (LEAGUES.length) select(LEAGUES[0].id);
})();

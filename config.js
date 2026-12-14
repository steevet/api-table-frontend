// Edit these settings to connect the table to your API.
window.APP_CONFIG = {
  // Base URL of your API. Leave empty ("") to use built-in mock data.
  // The page requests  GET {API_URL}/{league id}  for each tab, e.g.
  //   https://my-api.example.com/standings/premier-league
  //
  // Expected response: a JSON array of clubs (or { "standings": [...] }), each like:
  //   {
  //     "position": 1,
  //     "club": "Arsenal",
  //     "played": 15, "won": 11, "drawn": 3, "lost": 1,
  //     "goalsFor": 30, "goalsAgainst": 9,
  //     "points": 36,
  //     "form": ["W", "W", "D", "W", "L"]   // optional, most recent last
  //   }
  API_URL: "http://127.0.0.1:5001/standings",

  LEAGUES: [
    { id: "premier-league", name: "Premier League", country: "England" },
    { id: "la-liga", name: "La Liga", country: "Spain" },
    { id: "serie-a", name: "Serie A", country: "Italy" },
    { id: "bundesliga", name: "Bundesliga", country: "Germany" },
    { id: "ligue-1", name: "Ligue 1", country: "France" },
  ],
};

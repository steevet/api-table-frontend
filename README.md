# League Standings Table

A web page that shows live football league tables for the top five European leagues: Premier League, La Liga, Serie A, Bundesliga and Ligue 1. Standings data comes from the [API Ninjas Soccer Standings API](https://api-ninjas.com/api/soccerstandings). A small Python server sits between the page and the API so your API key is never exposed in the browser.

## Features

- One tab per league; switch leagues without reloading the page
- Full table: position, played, won, drawn, lost, goals for/against, goal difference, points and recent form
- Colour-coded zones for Champions League, Europa League and relegation places
- Mock data mode, so the page works with no server or API key

## How it works

```
Browser (index.html + app.js)  ──►  Flask server (server.py)  ──►  API Ninjas
        GET /standings/la-liga           adds API key,                 
                                         renames fields  ◄──────────  JSON
```

1. The page requests `GET {API_URL}/{league id}`, for example `/standings/premier-league`.
2. `server.py` maps that ID to API Ninjas' league code, calls the API with your key, and renames the fields to the format the page expects.
3. `app.js` renders the rows into the table.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page layout and table |
| `style.css` | Styling |
| `app.js` | Builds the tabs, fetches standings, renders the table, generates mock data |
| `config.js` | Settings: API URL and the list of leagues |
| `server.py` | Flask server that proxies requests to API Ninjas |
| `caller.py` | Standalone script that fetches Premier League standings and prints the raw JSON (useful for testing your key) |

## Getting started

### Requirements

- Python 3.9 or newer
- A free API key from [API Ninjas](https://api-ninjas.com/)

### 1. Install dependencies

```bash
python3 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install flask flask-cors requests python-dotenv
```

### 2. Add your API key

Create a file named `.env` in the project folder:

```
API_SOCCER_KEY=your_api_key_here
```

`.env` is listed in `.gitignore`, so it won't be committed.

### 3. Start the server

```bash
flask --app server run --port 5001
```

The server runs at `http://127.0.0.1:5001`. You can check it directly at <http://127.0.0.1:5001/standings/premier-league>.

### 4. Open the page

Open `index.html` in your browser, or serve the folder with:

```bash
python3 -m http.server 8000
```

and go to <http://localhost:8000>.

## Configuration

Edit `config.js`:

- **`API_URL`**: where the page gets standings from. Defaults to `http://127.0.0.1:5001/standings`. Set it to `""` to use built-in mock data instead (no server or key needed).
- **`LEAGUES`**: the tabs shown on the page. Each league `id` must have a matching entry in `LEAGUE_CODES` in `server.py`.

### Using a different API

The page works with any API that returns a JSON array of clubs (or an object with a `standings` array) in this shape:

```json
{
  "position": 1,
  "club": "Arsenal",
  "played": 15, "won": 11, "drawn": 3, "lost": 1,
  "goalsFor": 30, "goalsAgainst": 9,
  "points": 36,
  "form": ["W", "W", "D", "W", "L"]
}
```

`form` is optional, most recent result last.

## Testing your API key

```bash
python3 caller.py
```

This prints the raw Premier League response from API Ninjas. If your key is missing or wrong, you'll get a clear error message.

## Troubleshooting

- **"API_SOCCER_KEY is not set"**: check that `.env` exists in the project folder and the variable name is spelled exactly `API_SOCCER_KEY`.
- **Page shows an error loading standings**: make sure the Flask server is running on port 5001, and that `API_URL` in `config.js` matches.
- **401 error**: your API key is invalid.
- **429 error**: you've hit API Ninjas' rate limit; wait and try again.

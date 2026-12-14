import os

import requests
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

load_dotenv()

app = Flask(__name__)
CORS(app)

NINJAS_URL = "https://api.api-ninjas.com/v1/soccerstandings"

# Our league IDs (used by the page's tabs in config.js) -> API Ninjas' league codes.
LEAGUE_CODES = {
    "premier-league": "epl",
    "la-liga": "laliga",
    "serie-a": "seriea",
    "bundesliga": "bundesliga",
    "ligue-1": "ligue1",
}

# The angle brackets tell Flask to take that part of the URL and pass it in as league
@app.route("/standings/<league>")
def get_league_standings(league):
    # Translate our ID to their code. An ID we don't know gets a 404
    # instead of crashing the server with a 500.
    code = LEAGUE_CODES.get(league)
    if code is None:
        return {"error": f"Unknown league '{league}'"}, 404

    raw_data = api_ninjas_soccer_standings(code)

    # Rename API Ninjas' fields to the names the page expects.
    translated_teams = []
    for row in raw_data:
        translated_teams.append({
            "position": row["league_rank"],
            "club": row["team"]["name"],
            "played": row["games_played"],
            "won": row["wins"],
            "drawn": row["draws"],
            "lost": row["losses"],
            "goalsFor": row["goals_for"],
            "goalsAgainst": row["goals_against"],
            "goalDifference": row["goal_difference"],
            "points": row["points"],
            "form": row.get("form", []),  # API Ninjas doesn't provide form
        })
    return translated_teams


def api_ninjas_soccer_standings(league_code):
    api_key = os.environ.get("API_SOCCER_KEY")
    if not api_key:
        raise ValueError("API_SOCCER_KEY is not set. Add it to your .env file.")

    response = requests.get(
        NINJAS_URL,
        headers={"X-Api-Key": api_key},
        params={"league": league_code},
        timeout=30,
    )
    response.raise_for_status()
    return response.json()

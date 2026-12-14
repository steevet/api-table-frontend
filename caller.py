import json
import os
import sys

import requests
from dotenv import load_dotenv

API_URL = "https://api.api-ninjas.com/v1/soccerstandings"

# 1. Copy the values from .env into this program's environment variables.
#    This must happen before anything reads the key.
load_dotenv()

# 2. Read the key by name. .get() returns None if it isn't set,
#    so check for that and stop with a clear message instead of
#    sending a request the API will reject with a confusing error.
api_key = os.environ.get("API_SOCCER_KEY")
if not api_key:
    sys.exit("API_SOCCER_KEY is not set. Add it to your .env file.")

# 3. Make the request. Parameters go in params= rather than being typed
#    into the URL: requests builds "?league=epl" for you and handles
#    special characters safely.
response = requests.get(
    API_URL,
    headers={"X-Api-Key": api_key},
    params={"league": "epl"},
    timeout=30,
)

# 4. Stop with an error if the API said no (401 bad key, 429 rate limit, etc.).
response.raise_for_status()

# 5. Turn the JSON text into Python lists/dicts and print it readably.
data = response.json()
print(json.dumps(data, indent=2))
# print(data)

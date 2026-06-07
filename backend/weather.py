"""
weather.py
Fetches current weather from OpenWeatherMap API.
Provides temperature (°C), humidity (%), and rainfall (mm/last 3h or daily estimate).

Replace OPENWEATHER_API_KEY in your .env file once you have the key:
  https://openweathermap.org/api  →  sign up free → copy API key
"""

import os
import httpx
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY", "YOUR_API_KEY_HERE")
BASE_URL            = "https://api.openweathermap.org/data/2.5/weather"


def _parse_weather(data: dict) -> dict:
    """Extract the fields our model needs from OWM response."""
    temperature = data["main"]["temp"]           # °C  (we request units=metric)
    humidity    = data["main"]["humidity"]        # %
    city        = data.get("name", "Unknown")
    country     = data.get("sys", {}).get("country", "")

    # Rainfall: OWM provides rain volume in last 1h or 3h if it's raining.
    # If not raining OWM omits the field entirely → default to 0.
    rain_block  = data.get("rain", {})
    rain_1h     = rain_block.get("1h", 0.0)
    rain_3h     = rain_block.get("3h", 0.0)

    # Convert to daily estimate (mm/day) for the model.
    # Use 1h if available, else 3h/3*24, else 0.
    if rain_1h:
        rainfall = round(rain_1h * 24, 2)
    elif rain_3h:
        rainfall = round((rain_3h / 3) * 24, 2)
    else:
        rainfall = 0.0

    # Clamp rainfall to model's valid range (20–300 mm).
    # If 0 (no rain today), we use the minimum plausible value of 20
    # and flag it so the frontend can inform the user.
    rain_is_estimated = rainfall < 20
    rainfall = max(20.0, min(rainfall, 300.0))

    return {
        "city"              : f"{city}, {country}",
        "temperature"       : round(temperature, 1),
        "humidity"          : round(humidity, 1),
        "rainfall"          : rainfall,
        "rain_is_estimated" : rain_is_estimated,
        "weather_description": data["weather"][0]["description"].capitalize(),
        "weather_icon"      : data["weather"][0]["icon"],
    }


async def get_weather_by_city(city_name: str) -> dict:
    """Fetch weather for a city name string e.g. 'Lahore'."""
    if OPENWEATHER_API_KEY == "YOUR_API_KEY_HERE":
        # Return mock data until the user adds their real key
        return _mock_weather(city_name)

    params = {
        "q"     : city_name,
        "appid" : OPENWEATHER_API_KEY,
        "units" : "metric",
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(BASE_URL, params=params)

    if resp.status_code == 404:
        raise ValueError(f"City '{city_name}' not found. Check spelling.")
    if resp.status_code == 401:
        raise ValueError("Invalid OpenWeatherMap API key. Update your .env file.")
    resp.raise_for_status()

    return _parse_weather(resp.json())


async def get_weather_by_coords(lat: float, lon: float) -> dict:
    """Fetch weather for GPS coordinates (used when app has location permission)."""
    if OPENWEATHER_API_KEY == "YOUR_API_KEY_HERE":
        return _mock_weather(f"{lat},{lon}")

    params = {
        "lat"   : lat,
        "lon"   : lon,
        "appid" : OPENWEATHER_API_KEY,
        "units" : "metric",
    }
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(BASE_URL, params=params)

    resp.raise_for_status()
    return _parse_weather(resp.json())


def _mock_weather(location: str) -> dict:
    """
    Returns realistic mock data when no API key is set.
    This lets the frontend work end-to-end during development.
    Remove this once you add your real API key.
    """
    print(f"⚠️  Using MOCK weather data for '{location}' (no API key set)")
    return {
        "city"               : location,
        "temperature"        : 28.5,
        "humidity"           : 72.0,
        "rainfall"           : 120.0,
        "rain_is_estimated"  : True,
        "weather_description": "Mock data — add API key to .env",
        "weather_icon"       : "01d",
    }

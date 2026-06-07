"""Rule-based non-ML advisory helpers used by secondary app features."""

from __future__ import annotations

from datetime import datetime
from typing import Optional


MARKET_SNAPSHOT = {
    "rice": ("Medium", "Demand remains steady for fine and basmati varieties."),
    "maize": ("High", "Good demand from poultry feed and food industries."),
    "wheat": ("High", "Staple crop with stable local demand."),
    "cotton": ("Medium", "Demand depends on textile-sector buying."),
    "sugarcane": ("Medium", "Mill access and transport cost strongly affect profit."),
    "mango": ("High", "Good export value when fruit quality is high."),
    "default": ("Medium", "Check nearby mandi prices before final sowing."),
}


def irrigation_advice(crop: Optional[str], temperature: float, humidity: float, rainfall: float) -> dict:
    crop_key = (crop or "default").lower().replace(" ", "")
    base_water = 30
    if crop_key in {"rice", "sugarcane"}:
        base_water = 55
    elif crop_key in {"cotton", "banana", "papaya"}:
        base_water = 40
    elif crop_key in {"chickpea", "lentil", "mothbeans"}:
        base_water = 18

    stress = 0
    if temperature >= 35:
        stress += 8
    if humidity < 40:
        stress += 5
    effective_rain = min(rainfall / 7, base_water)
    weekly_water = max(0, round(base_water + stress - effective_rain, 1))

    if weekly_water == 0:
        timing = "Skip irrigation now; rainfall is enough for the coming days."
    elif weekly_water < 20:
        timing = "Light irrigation in the early morning."
    else:
        timing = "Irrigate in 1-2 split applications during early morning."

    return {
        "crop": crop or "General crop",
        "weekly_water_mm": weekly_water,
        "timing": timing,
        "overwatering_warning": rainfall > 80 or humidity > 85,
        "notes": [
            "Check soil moisture before irrigating.",
            "Avoid evening irrigation when humidity is high.",
            "Use mulching to reduce evaporation loss.",
        ],
    }


def market_insight(crop: Optional[str], district: Optional[str] = None) -> dict:
    crop_key = (crop or "default").lower().replace(" ", "")
    demand, note = MARKET_SNAPSHOT.get(crop_key, MARKET_SNAPSHOT["default"])
    return {
        "crop": crop or "General crop",
        "district": district or "Local market",
        "demand": demand,
        "price_trend": "Stable",
        "profitability_note": note,
        "updated_at": datetime.now().strftime("%Y-%m-%d"),
        "source_note": "Demo advisory data. Connect a mandi/market API for live prices.",
    }

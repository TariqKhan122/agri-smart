"""Session-aware agricultural chatbot service for Agri-Smart."""

from __future__ import annotations

import logging
from collections import deque
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Any
from uuid import uuid4


logger = logging.getLogger("agri_smart.chatbot")

MAX_MESSAGES_PER_SESSION = 12
SESSION_TTL_MINUTES = 60


@dataclass
class ChatSession:
    session_id: str
    messages: deque[dict[str, str]] = field(default_factory=lambda: deque(maxlen=MAX_MESSAGES_PER_SESSION))
    context: dict[str, Any] = field(default_factory=dict)
    updated_at: datetime = field(default_factory=datetime.utcnow)


_sessions: dict[str, ChatSession] = {}


CROP_KNOWLEDGE = {
    "rice": "Rice usually performs well in warm, humid conditions with high water availability and slightly acidic to neutral soil.",
    "wheat": "Wheat is commonly suited to cooler Rabi-season conditions with moderate water and balanced NPK nutrition.",
    "maize": "Maize needs good sunlight, warm temperatures, well-drained soil, and enough nitrogen during vegetative growth.",
    "cotton": "Cotton prefers warm weather, good drainage, and careful potassium management for boll development.",
    "sugarcane": "Sugarcane is a long-duration crop that needs warm weather, frequent irrigation, and strong nutrient management.",
    "tomato": "Tomato needs well-drained soil, steady moisture, and balanced nutrition, especially potassium during fruiting.",
    "potato": "Potato grows best in loose, well-drained soil with cool weather and careful moisture control.",
}

FERTILIZER_KNOWLEDGE = {
    "urea": "Urea supplies nitrogen, which supports leaf growth, chlorophyll formation, and early vegetative development.",
    "dap": "DAP supplies phosphorus and nitrogen. It helps root growth, early establishment, and flowering.",
    "mop": "MOP supplies potassium, which improves water regulation, stress tolerance, and crop quality.",
    "npk": "NPK fertilizer supplies nitrogen, phosphorus, and potassium together for balanced crop nutrition.",
    "ssp": "SSP supplies phosphorus, calcium, and sulfur. It supports root development and soil health.",
    "compost": "Compost improves soil structure, microbial activity, water holding capacity, and long-term fertility.",
    "zinc sulphate": "Zinc sulphate corrects zinc deficiency, which can improve growth, leaf color, and yield quality.",
}


def _cleanup_sessions() -> None:
    expiry = datetime.utcnow() - timedelta(minutes=SESSION_TTL_MINUTES)
    expired = [session_id for session_id, session in _sessions.items() if session.updated_at < expiry]
    for session_id in expired:
        _sessions.pop(session_id, None)


def _get_session(session_id: str | None) -> ChatSession:
    _cleanup_sessions()
    if session_id and session_id in _sessions:
        return _sessions[session_id]

    new_session = ChatSession(session_id=session_id or str(uuid4()))
    _sessions[new_session.session_id] = new_session
    return new_session


def _normalize(value: str | None) -> str:
    return (value or "").strip().lower()


def _merge_context(existing: dict[str, Any], incoming: dict[str, Any] | None) -> dict[str, Any]:
    """Merge non-empty context values into the session context."""
    if not incoming:
        return existing

    for key, value in incoming.items():
        if value is None or value == "":
            continue
        if isinstance(value, dict):
            current = existing.get(key)
            if isinstance(current, dict):
                existing[key] = _merge_context(current, value)
            elif value:
                existing[key] = value
        elif isinstance(value, list):
            if value:
                existing[key] = value
        else:
            existing[key] = value
    return existing


def _soil_summary(soil: dict[str, Any] | None) -> str:
    if not soil:
        return ""
    parts = []
    for label, key in [("N", "N"), ("P", "P"), ("K", "K"), ("pH", "ph")]:
        value = soil.get(key)
        if value is not None:
            parts.append(f"{label}={value}")
    return ", ".join(parts)


def _top_choices(items: list[dict[str, Any]] | None, label_key: str) -> str:
    if not items:
        return ""
    choices = []
    for item in items[:3]:
        name = item.get(label_key)
        confidence = item.get("confidence_pct")
        if name and confidence is not None:
            choices.append(f"{name} ({confidence}%)")
        elif name:
            choices.append(str(name))
    if not choices:
        return ""
    return f" Top model choices were {', '.join(choices)}."


def _explain_crop(context: dict[str, Any]) -> str:
    crop = _normalize(context.get("recommended_crop") or context.get("crop"))
    soil = context.get("soil") or {}
    weather = context.get("weather") or {}

    if not crop:
        return (
            "I do not have a crop recommendation in this chat yet. First run Crop Recommendation, "
            "then ask me why that crop was selected."
        )

    base = CROP_KNOWLEDGE.get(crop, f"{crop.title()} was selected because its learned pattern matched your soil and weather values.")
    soil_text = _soil_summary(soil)
    weather_text = []
    for label, key in [("temperature", "temperature"), ("humidity", "humidity"), ("rainfall", "rainfall")]:
        if weather.get(key) is not None:
            weather_text.append(f"{label}={weather[key]}")

    details = []
    if soil_text:
        details.append(f"Your soil values were {soil_text}.")
    if weather_text:
        details.append(f"The weather values used were {', '.join(weather_text)}.")
    confidence = context.get("crop_confidence_pct")
    if confidence is not None:
        details.append(f"The model confidence was {confidence}%.")
    yield_potential = context.get("expected_yield_potential")
    if yield_potential:
        details.append(f"Expected yield potential is {yield_potential}.")
    planting_time = context.get("recommended_planting_time")
    if planting_time:
        details.append(f"Recommended planting time is {planting_time}.")
    details.append("The ML model compares these values with patterns learned during training and returns the crop with the strongest match.")
    return " ".join([base, *details]) + _top_choices(context.get("crop_top3"), "crop")


def _explain_fertilizer(context: dict[str, Any]) -> str:
    fertilizer = _normalize(context.get("recommended_fertilizer"))
    if not fertilizer:
        return (
            "I do not have a fertilizer recommendation in this chat yet. Open Fertilizer Recommendation, "
            "predict a fertilizer, then ask me about it."
        )
    base = FERTILIZER_KNOWLEDGE.get(
        fertilizer,
        f"{fertilizer.title()} is recommended because the fertilizer model matched it to your field conditions.",
    )
    confidence = context.get("fertilizer_confidence_pct")
    confidence_text = f" The model confidence was {confidence}%." if confidence is not None else ""
    summary = context.get("fertilizer_input_summary") or {}
    summary_text = ""
    if summary:
        fields = [
            summary.get("crop"),
            summary.get("soil_type"),
            summary.get("growth_stage"),
            summary.get("season"),
            summary.get("region"),
        ]
        readable = [str(value) for value in fields if value]
        if readable:
            summary_text = f" It was based on {', '.join(readable)}."
    top_choices = _top_choices(context.get("fertilizer_top3"), "fertilizer")
    return f"{base}{confidence_text}{summary_text}{top_choices} Apply it according to local soil-test advice and avoid over-application."


def _nutrient_answer(message: str) -> str | None:
    if "nitrogen" in message or " n " in f" {message} ":
        return "Nitrogen supports leafy growth and chlorophyll. Low nitrogen often causes pale or yellowish older leaves."
    if "phosphorus" in message or " p " in f" {message} ":
        return "Phosphorus supports root development, early crop establishment, flowering, and seed formation."
    if "potassium" in message or " k " in f" {message} ":
        return "Potassium helps water regulation, stem strength, stress tolerance, and crop quality."
    if "ph" in message:
        return "Soil pH controls nutrient availability. Most crops prefer roughly 6.0 to 7.5, but exact needs vary by crop."
    return None


def _knowledge_answer(message: str, context: dict[str, Any]) -> str:
    nutrient = _nutrient_answer(message)
    if nutrient:
        return nutrient

    if any(word in message for word in ["fertilizer", "urea", "dap", "mop", "npk", "ssp", "compost", "zinc"]):
        return _explain_fertilizer(context)
    if any(word in message for word in ["why", "selected", "recommend", "crop"]):
        return _explain_crop(context)
    if any(word in message for word in ["rain", "rainfall", "temperature", "weather", "humidity"]):
        return (
            "Weather affects crop suitability because each crop has preferred temperature, humidity, and rainfall ranges. "
            "Extreme heat, low humidity, or too much rainfall can reduce yield."
        )
    if any(word in message for word in ["sustainable", "organic", "compost", "soil health"]):
        return (
            "Sustainable farming means maintaining soil fertility while reducing waste. Use compost, rotate crops, "
            "test soil before fertilizer use, conserve water, and avoid unnecessary chemical application."
        )
    if any(word in message for word in ["irrigation", "water", "moisture"]):
        return (
            "Irrigate based on crop stage, soil moisture, rainfall, and temperature. Early morning irrigation usually "
            "reduces evaporation and helps avoid heat stress."
        )

    return (
        "I can help with crop recommendations, fertilizer recommendations, NPK nutrients, soil pH, weather needs, "
        "irrigation, and sustainable farming. Please ask a farming-related question."
    )


def _context_flags(context: dict[str, Any]) -> dict[str, bool]:
    return {
        "has_crop": bool(context.get("recommended_crop") or context.get("crop")),
        "has_fertilizer": bool(context.get("recommended_fertilizer")),
        "has_soil": bool(context.get("soil")),
        "has_weather": bool(context.get("weather")),
        "has_crop_top3": bool(context.get("crop_top3")),
        "has_fertilizer_top3": bool(context.get("fertilizer_top3")),
    }


def _suggestions(context: dict[str, Any]) -> list[str]:
    suggestions = []
    if context.get("recommended_crop") or context.get("crop"):
        suggestions.append("Why was this crop selected?")
    if context.get("recommended_fertilizer"):
        suggestions.append("Explain the fertilizer recommendation")
    suggestions.extend(["What do N, P, and K mean?", "How should I irrigate?"])
    return suggestions[:3]


def chat(message: str, session_id: str | None = None, context: dict[str, Any] | None = None) -> dict:
    session = _get_session(session_id)
    clean_message = message.strip()
    merged_context = _merge_context(session.context, context or {})

    try:
        if len(clean_message) < 2:
            answer = "Please send a little more detail so I can help."
        elif len(clean_message) > 500:
            answer = "Please keep the question shorter so I can answer clearly."
        else:
            answer = _knowledge_answer(clean_message.lower(), merged_context)

        session.messages.append({"role": "user", "text": clean_message})
        session.messages.append({"role": "assistant", "text": answer})
        session.updated_at = datetime.utcnow()

        logger.info("chat_response session_id=%s message_len=%s", session.session_id, len(clean_message))
        return {
            "session_id": session.session_id,
            "answer": answer,
            "suggestions": _suggestions(merged_context),
            "context_used": _context_flags(merged_context),
        }
    except Exception:
        logger.exception("chatbot_failed session_id=%s", session.session_id)
        return {
            "session_id": session.session_id,
            "answer": "I had trouble processing that question. Please try asking it in a simpler way.",
            "suggestions": ["Ask about crop", "Ask about fertilizer", "Ask about soil pH"],
            "context_used": {},
        }

"""Crop recommendation prediction service."""

from __future__ import annotations

import numpy as np

from model_manager import get_crop_models


VALID_RANGES = {
    "N": (0, 140, "kg/ha"),
    "P": (5, 145, "kg/ha"),
    "K": (5, 205, "kg/ha"),
    "temperature": (8, 44, "C"),
    "humidity": (14, 100, "%"),
    "ph": (3.5, 9.5, ""),
    "rainfall": (20, 300, "mm"),
}

CONFIDENCE_THRESHOLD = 0.50

SOWING_WINDOWS = {
    "rice": "June-July",
    "maize": "February-March or July-August",
    "wheat": "November-December",
    "cotton": "April-May",
    "sugarcane": "February-March or September",
    "chickpea": "October-November",
    "mungbean": "March-April or July",
    "mango": "July-September",
}


def _validate(N, P, K, temperature, humidity, ph, rainfall) -> None:
    values = {
        "N": N,
        "P": P,
        "K": K,
        "temperature": temperature,
        "humidity": humidity,
        "ph": ph,
        "rainfall": rainfall,
    }
    errors = []
    for param, (lo, hi, unit) in VALID_RANGES.items():
        value = values[param]
        if not lo <= value <= hi:
            errors.append(f"{param}: {value}{unit} must be between {lo}-{hi}")
    if errors:
        raise ValueError("Validation failed - " + " | ".join(errors))


def predict_crop(N, P, K, temperature, humidity, ph, rainfall) -> dict:
    """Predict the best crop from soil and weather values."""
    _validate(N, P, K, temperature, humidity, ph, rainfall)

    models = get_crop_models()
    pipeline = models.pipeline
    encoder = models.label_encoder

    input_data = np.array([[N, P, K, temperature, humidity, ph, rainfall]])
    prediction = pipeline.predict(input_data)[0]
    probabilities = pipeline.predict_proba(input_data)[0]

    top3_idx = np.argsort(probabilities)[::-1][:3]
    best_crop = encoder.classes_[prediction]
    best_confidence = float(probabilities[prediction])
    yield_potential = (
        "High" if best_confidence >= 0.80 else "Medium" if best_confidence >= 0.55 else "Low"
    )

    return {
        "recommended_crop": str(best_crop),
        "confidence_pct": round(best_confidence * 100, 1),
        "low_confidence_warning": best_confidence < CONFIDENCE_THRESHOLD,
        "expected_yield_potential": yield_potential,
        "recommended_planting_time": SOWING_WINDOWS.get(
            str(best_crop).lower(), "Follow local district crop calendar"
        ),
        "top3": [
            {
                "crop": str(encoder.classes_[index]),
                "confidence_pct": round(float(probabilities[index]) * 100, 1),
            }
            for index in top3_idx
        ],
    }

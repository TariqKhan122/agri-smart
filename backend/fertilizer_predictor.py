"""Fertilizer recommendation prediction service."""

from __future__ import annotations

import numpy as np
import pandas as pd

from model_manager import get_fertilizer_models


FEATURE_ORDER = [
    "Soil_pH",
    "Soil_Moisture",
    "Organic_Carbon",
    "Electrical_Conductivity",
    "Nitrogen_Level",
    "Phosphorus_Level",
    "Potassium_Level",
    "Temperature",
    "Humidity",
    "Rainfall",
    "Fertilizer_Used_Last_Season",
    "Yield_Last_Season",
    "Soil_Type",
    "Crop_Type",
    "Crop_Growth_Stage",
    "Season",
    "Irrigation_Type",
    "Previous_Crop",
    "Region",
]

CATEGORICAL_FEATURES = [
    "Soil_Type",
    "Crop_Type",
    "Crop_Growth_Stage",
    "Season",
    "Irrigation_Type",
    "Previous_Crop",
    "Region",
]


def fertilizer_categories() -> dict[str, list[str]]:
    """Return allowed category values for the Android app dropdowns."""
    encoder = get_fertilizer_models().ordinal_encoder
    return {
        feature: [str(value) for value in values]
        for feature, values in zip(CATEGORICAL_FEATURES, encoder.categories_)
    }


def _encode_categories(values: dict) -> dict[str, float]:
    models = get_fertilizer_models()
    raw_categories = pd.DataFrame(
        [{feature: values[feature] for feature in CATEGORICAL_FEATURES}],
        columns=CATEGORICAL_FEATURES,
    )

    try:
        encoded = models.ordinal_encoder.transform(raw_categories)[0]
    except ValueError as exc:
        allowed = fertilizer_categories()
        raise ValueError(f"Invalid fertilizer category. Allowed values: {allowed}") from exc

    return {
        feature: float(encoded[index])
        for index, feature in enumerate(CATEGORICAL_FEATURES)
    }


def predict_fertilizer(values: dict) -> dict:
    """Predict fertilizer from validated soil, weather, crop, and field history values."""
    models = get_fertilizer_models()
    encoded_categories = _encode_categories(values)

    feature_values = []
    for feature in FEATURE_ORDER:
        if feature in encoded_categories:
            feature_values.append(encoded_categories[feature])
        else:
            feature_values.append(float(values[feature]))

    input_data = pd.DataFrame([feature_values], columns=FEATURE_ORDER)
    prediction = int(models.pipeline.predict(input_data)[0])
    probabilities = models.pipeline.predict_proba(input_data)[0]

    fertilizer = str(models.label_encoder.classes_[prediction])
    confidence = float(probabilities[prediction])
    top3_idx = np.argsort(probabilities)[::-1][:3]

    return {
        "recommended_fertilizer": fertilizer,
        "confidence_pct": round(confidence * 100, 1),
        "top3": [
            {
                "fertilizer": str(models.label_encoder.classes_[int(index)]),
                "confidence_pct": round(float(probabilities[int(index)]) * 100, 1),
            }
            for index in top3_idx
        ],
        "input_summary": {
            "crop": values["Crop_Type"],
            "soil_type": values["Soil_Type"],
            "growth_stage": values["Crop_Growth_Stage"],
            "season": values["Season"],
            "region": values["Region"],
        },
    }

"""
Central model loading for Agri-Smart.

All pickle files are loaded once at server startup and then reused by the API.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any

import joblib


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

CROP_PIPELINE_PATH = os.path.join(MODELS_DIR, "crop_pipeline_latest.pkl")
CROP_ENCODER_PATH = os.path.join(MODELS_DIR, "label_encoder_latest.pkl")

FERTILIZER_PIPELINE_PATH = os.path.join(MODELS_DIR, "fertilizer_pipeline_latest.pkl")
FERTILIZER_LABEL_ENCODER_PATH = os.path.join(MODELS_DIR, "fertilizer_label_encoder_latest.pkl")
FERTILIZER_ORDINAL_ENCODER_PATH = os.path.join(MODELS_DIR, "fertilizer_ordinal_encoder_latest.pkl")


class ModelLoadError(RuntimeError):
    """Raised when a required model file is missing or cannot be loaded."""


@dataclass(frozen=True)
class CropModels:
    pipeline: Any
    label_encoder: Any


@dataclass(frozen=True)
class FertilizerModels:
    pipeline: Any
    label_encoder: Any
    ordinal_encoder: Any


_crop_models: CropModels | None = None
_fertilizer_models: FertilizerModels | None = None


def _load_pickle(path: str) -> Any:
    if not os.path.exists(path):
        raise ModelLoadError(f"Required model file not found: {path}")
    try:
        return joblib.load(path)
    except Exception as exc:
        raise ModelLoadError(f"Could not load model file {path}: {exc}") from exc


def load_crop_models() -> CropModels:
    global _crop_models
    _crop_models = CropModels(
        pipeline=_load_pickle(CROP_PIPELINE_PATH),
        label_encoder=_load_pickle(CROP_ENCODER_PATH),
    )
    return _crop_models


def load_fertilizer_models() -> FertilizerModels:
    global _fertilizer_models
    _fertilizer_models = FertilizerModels(
        pipeline=_load_pickle(FERTILIZER_PIPELINE_PATH),
        label_encoder=_load_pickle(FERTILIZER_LABEL_ENCODER_PATH),
        ordinal_encoder=_load_pickle(FERTILIZER_ORDINAL_ENCODER_PATH),
    )
    return _fertilizer_models


def load_all_models() -> None:
    load_crop_models()
    load_fertilizer_models()


def get_crop_models() -> CropModels:
    if _crop_models is None:
        raise RuntimeError("Crop models are not loaded. Restart the backend.")
    return _crop_models


def get_fertilizer_models() -> FertilizerModels:
    if _fertilizer_models is None:
        raise RuntimeError("Fertilizer models are not loaded. Restart the backend.")
    return _fertilizer_models

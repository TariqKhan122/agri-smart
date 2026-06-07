"""Pydantic models for request validation and API documentation."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class SoilInput(BaseModel):
    """Used by POST /predict when the user enters all values manually."""

    N: float = Field(..., ge=0, le=140, description="Nitrogen (kg/ha)")
    P: float = Field(..., ge=5, le=145, description="Phosphorus (kg/ha)")
    K: float = Field(..., ge=5, le=205, description="Potassium (kg/ha)")
    temperature: float = Field(..., ge=8, le=44, description="Temperature (C)")
    humidity: float = Field(..., ge=14, le=100, description="Humidity (%)")
    ph: float = Field(..., ge=3.5, le=9.5, description="Soil pH")
    rainfall: float = Field(..., ge=20, le=300, description="Rainfall (mm)")

    model_config = {
        "json_schema_extra": {
            "example": {
                "N": 90,
                "P": 42,
                "K": 43,
                "temperature": 21,
                "humidity": 82,
                "ph": 6.5,
                "rainfall": 202,
            }
        }
    }


class PredictWithLocationInput(BaseModel):
    """Used by POST /predict-with-location."""

    N: float = Field(..., ge=0, le=140, description="Nitrogen (kg/ha)")
    P: float = Field(..., ge=5, le=145, description="Phosphorus (kg/ha)")
    K: float = Field(..., ge=5, le=205, description="Potassium (kg/ha)")
    ph: float = Field(..., ge=3.5, le=9.5, description="Soil pH")
    city_name: Optional[str] = Field(None, description="City name, for example Lahore")
    latitude: Optional[float] = Field(None, description="GPS latitude")
    longitude: Optional[float] = Field(None, description="GPS longitude")

    model_config = {
        "json_schema_extra": {
            "example": {"N": 90, "P": 42, "K": 43, "ph": 6.5, "city_name": "Lahore"}
        }
    }


class CropOption(BaseModel):
    crop: str
    confidence_pct: float


class PredictResponse(BaseModel):
    recommended_crop: str
    confidence_pct: float
    low_confidence_warning: bool
    expected_yield_potential: Optional[str] = None
    recommended_planting_time: Optional[str] = None
    top3: list[CropOption]
    weather_used: Optional[dict] = None


class WeatherResponse(BaseModel):
    city: str
    temperature: float
    humidity: float
    rainfall: float
    rain_is_estimated: bool
    weather_description: str
    weather_icon: str


class FertilizerInput(BaseModel):
    Soil_pH: float = Field(..., ge=3.5, le=9.5)
    Soil_Moisture: float = Field(..., ge=0, le=100)
    Organic_Carbon: float = Field(..., ge=0, le=5)
    Electrical_Conductivity: float = Field(..., ge=0, le=5)
    Nitrogen_Level: float = Field(..., ge=0, le=200)
    Phosphorus_Level: float = Field(..., ge=0, le=200)
    Potassium_Level: float = Field(..., ge=0, le=250)
    Temperature: float = Field(..., ge=0, le=55)
    Humidity: float = Field(..., ge=0, le=100)
    Rainfall: float = Field(..., ge=0, le=3000)
    Fertilizer_Used_Last_Season: float = Field(..., ge=0, le=500)
    Yield_Last_Season: float = Field(..., ge=0, le=20)
    Soil_Type: str
    Crop_Type: str
    Crop_Growth_Stage: str
    Season: str
    Irrigation_Type: str
    Previous_Crop: str
    Region: str

    model_config = {
        "json_schema_extra": {
            "example": {
                "Soil_pH": 6.5,
                "Soil_Moisture": 45,
                "Organic_Carbon": 0.8,
                "Electrical_Conductivity": 1.1,
                "Nitrogen_Level": 90,
                "Phosphorus_Level": 42,
                "Potassium_Level": 43,
                "Temperature": 28,
                "Humidity": 65,
                "Rainfall": 120,
                "Fertilizer_Used_Last_Season": 120,
                "Yield_Last_Season": 4.5,
                "Soil_Type": "Loamy",
                "Crop_Type": "Wheat",
                "Crop_Growth_Stage": "Vegetative",
                "Season": "Rabi",
                "Irrigation_Type": "Canal",
                "Previous_Crop": "Rice",
                "Region": "Central",
            }
        }
    }


class FertilizerOption(BaseModel):
    fertilizer: str
    confidence_pct: float


class FertilizerResponse(BaseModel):
    recommended_fertilizer: str
    confidence_pct: float
    top3: list[FertilizerOption]
    input_summary: dict


class IrrigationInput(BaseModel):
    crop: Optional[str] = None
    temperature: float = Field(..., ge=8, le=50)
    humidity: float = Field(..., ge=0, le=100)
    rainfall: float = Field(..., ge=0, le=300)


class MarketInput(BaseModel):
    crop: Optional[str] = None
    district: Optional[str] = None


class ChatInput(BaseModel):
    message: str = Field(..., min_length=2)
    session_id: Optional[str] = None
    crop: Optional[str] = None
    context: Optional[dict] = None


class ChatResponse(BaseModel):
    session_id: str
    answer: str
    suggestions: list[str] = []
    context_used: dict = {}

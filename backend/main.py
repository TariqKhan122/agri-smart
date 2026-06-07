"""
Agri-Smart Backend - FastAPI.

Endpoints:
  GET  /health
  GET  /weather
  POST /predict
  POST /predict-with-location
  POST /fertilizer
  GET  /fertilizer/options
  POST /irrigation
  POST /market
  POST /chat
"""

from contextlib import asynccontextmanager
import logging

import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from advisory import irrigation_advice, market_insight
from chatbot_service import chat as chatbot_chat
from fertilizer_predictor import fertilizer_categories, predict_fertilizer
from model_manager import ModelLoadError, load_all_models
from predictor import predict_crop
from schemas import (
    ChatInput,
    ChatResponse,
    FertilizerInput,
    FertilizerResponse,
    IrrigationInput,
    MarketInput,
    PredictResponse,
    PredictWithLocationInput,
    SoilInput,
    WeatherResponse,
)
from weather import get_weather_by_city, get_weather_by_coords


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("agri_smart.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        load_all_models()
        print("Models loaded and ready")
    except ModelLoadError as exc:
        print(f"Model loading failed: {exc}")
        raise
    yield
    print("Server shutting down")


app = FastAPI(
    title="Agri-Smart API",
    description="Crop and fertilizer recommendation API for Agri-Smart.",
    version="2.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "agri-smart-api"}


@app.post("/predict", response_model=PredictResponse)
def predict(body: SoilInput):
    try:
        return predict_crop(
            N=body.N,
            P=body.P,
            K=body.K,
            temperature=body.temperature,
            humidity=body.humidity,
            ph=body.ph,
            rainfall=body.rainfall,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/predict-with-location", response_model=PredictResponse)
async def predict_with_location(body: PredictWithLocationInput):
    try:
        if body.city_name:
            weather = await get_weather_by_city(body.city_name)
        elif body.latitude is not None and body.longitude is not None:
            weather = await get_weather_by_coords(body.latitude, body.longitude)
        else:
            raise HTTPException(
                status_code=422,
                detail="Provide either city_name or latitude and longitude.",
            )

        result = predict_crop(
            N=body.N,
            P=body.P,
            K=body.K,
            temperature=weather["temperature"],
            humidity=weather["humidity"],
            ph=body.ph,
            rainfall=weather["rainfall"],
        )
        result["weather_used"] = weather
        return result
    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/weather", response_model=WeatherResponse)
async def weather(city: str = None, lat: float = None, lon: float = None):
    try:
        if city:
            return await get_weather_by_city(city)
        if lat is not None and lon is not None:
            return await get_weather_by_coords(lat, lon)
        raise HTTPException(status_code=422, detail="Pass city or lat/lon.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/fertilizer/options")
def fertilizer_options():
    try:
        return fertilizer_categories()
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/fertilizer", response_model=FertilizerResponse)
def fertilizer(body: FertilizerInput):
    try:
        return predict_fertilizer(body.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/irrigation")
def irrigation(body: IrrigationInput):
    return irrigation_advice(body.crop, body.temperature, body.humidity, body.rainfall)


@app.post("/market")
def market(body: MarketInput):
    return market_insight(body.crop, body.district)


@app.post("/chat", response_model=ChatResponse)
def chat(body: ChatInput):
    try:
        context = dict(body.context or {})
        if body.crop and not context.get("crop"):
            context["crop"] = body.crop
        return chatbot_chat(body.message, session_id=body.session_id, context=context)
    except Exception as exc:
        logger.exception("chat_endpoint_failed session_id=%s", body.session_id)
        raise HTTPException(status_code=500, detail="Chatbot service failed. Please try again.") from exc


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

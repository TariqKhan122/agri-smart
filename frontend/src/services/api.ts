/**
 * src/services/api.ts
 * All Agri-Smart API calls in one place.
 * Import these functions in your screens — never call fetch() directly.
 */

import BACKEND_URL from "../config";

// ── Change this to your machine's local IP when testing on a real device ──
// For Android emulator use: http://10.0.2.2:8000
// For iOS simulator use:    http://localhost:8000
// For real phone use:       http://YOUR_PC_IP:8000  e.g. http://192.168.1.5:8000
const BASE_URL = BACKEND_URL;

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface CropOption {
  crop: string;
  confidence_pct: number;
}

export interface PredictResponse {
  recommended_crop: string;
  confidence_pct: number;
  low_confidence_warning: boolean;
  expected_yield_potential?: string;
  recommended_planting_time?: string;
  top3: CropOption[];
  weather_used?: WeatherData;
}

export interface WeatherData {
  city: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  rain_is_estimated: boolean;
  weather_description: string;
  weather_icon: string;
}

export interface SoilInput {
  N: number;
  P: number;
  K: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
}

export interface LocationSoilInput {
  N: number;
  P: number;
  K: number;
  ph: number;
  city_name?: string;
  latitude?: number;
  longitude?: number;
}

export interface FertilizerInput {
  Soil_pH: number;
  Soil_Moisture: number;
  Organic_Carbon: number;
  Electrical_Conductivity: number;
  Nitrogen_Level: number;
  Phosphorus_Level: number;
  Potassium_Level: number;
  Temperature: number;
  Humidity: number;
  Rainfall: number;
  Fertilizer_Used_Last_Season: number;
  Yield_Last_Season: number;
  Soil_Type: string;
  Crop_Type: string;
  Crop_Growth_Stage: string;
  Season: string;
  Irrigation_Type: string;
  Previous_Crop: string;
  Region: string;
}

export interface FertilizerPrediction {
  recommended_fertilizer: string;
  confidence_pct: number;
  top3: {
    fertilizer: string;
    confidence_pct: number;
  }[];
  input_summary: {
    crop: string;
    soil_type: string;
    growth_stage: string;
    season: string;
    region: string;
  };
}

export interface MarketAdvice {
  crop: string;
  district: string;
  demand: string;
  price_trend: string;
  profitability_note: string;
  updated_at: string;
  source_note: string;
}

export interface ChatContext {
  crop?: string | null;
  recommended_crop?: string | null;
  crop_confidence_pct?: number | null;
  crop_top3?: CropOption[] | null;
  expected_yield_potential?: string | null;
  recommended_planting_time?: string | null;
  recommended_fertilizer?: string | null;
  fertilizer_confidence_pct?: number | null;
  fertilizer_top3?: {
    fertilizer: string;
    confidence_pct: number;
  }[] | null;
  fertilizer_input_summary?: FertilizerPrediction["input_summary"] | null;
  soil?: {
    N?: number;
    P?: number;
    K?: number;
    ph?: number;
  } | null;
  weather?: WeatherData | null;
}

export interface ChatResponse {
  session_id: string;
  answer: string;
  suggestions: string[];
  context_used: Record<string, boolean>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Helper
// ─────────────────────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    // FastAPI validation errors come as { detail: string | array }
    const message =
      typeof data.detail === "string"
        ? data.detail
        : Array.isArray(data.detail)
        ? data.detail.map((e: any) => e.msg).join(", ")
        : "Something went wrong";
    throw new Error(message);
  }

  return data as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// API Functions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Predict crop from fully manual soil + weather input.
 * Use this on the ManualInputScreen.
 */
export async function predictCrop(
  soil: SoilInput
): Promise<PredictResponse> {
  return apiFetch<PredictResponse>("/predict", {
    method: "POST",
    body: JSON.stringify(soil),
  });
}

/**
 * Predict crop using soil input + auto-fetched weather from location.
 * Use this on the HomeScreen where user gives city or GPS coords.
 * Temperature, humidity, rainfall are fetched from OpenWeatherMap automatically.
 */
export async function predictCropWithLocation(
  input: LocationSoilInput
): Promise<PredictResponse> {
  return apiFetch<PredictResponse>("/predict-with-location", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/**
 * Fetch weather only — use this to show weather card before prediction.
 */
export async function fetchWeather(
  cityOrCoords: { city: string } | { lat: number; lon: number }
): Promise<WeatherData> {
  let query = "";
  if ("city" in cityOrCoords) {
    query = `?city=${encodeURIComponent(cityOrCoords.city)}`;
  } else {
    query = `?lat=${cityOrCoords.lat}&lon=${cityOrCoords.lon}`;
  }
  return apiFetch<WeatherData>(`/weather${query}`);
}

/**
 * Health check — call on app launch to verify backend is reachable.
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const res = await apiFetch<{ status: string }>("/health");
    return res.status === "ok";
  } catch {
    return false;
  }
}

export async function predictFertilizer(input: FertilizerInput): Promise<FertilizerPrediction> {
  return apiFetch<FertilizerPrediction>("/fertilizer", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function fetchFertilizerOptions(): Promise<Record<string, string[]>> {
  return apiFetch<Record<string, string[]>>("/fertilizer/options");
}

export async function fetchMarketAdvice(input: {
  crop?: string | null;
  district?: string;
}): Promise<MarketAdvice> {
  return apiFetch<MarketAdvice>("/market", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function askAgriBot(input: {
  message: string;
  crop?: string | null;
  session_id?: string | null;
  context?: ChatContext;
}): Promise<ChatResponse> {
  return apiFetch<ChatResponse>("/chat", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

/**
 * store.ts — Shared in-memory state between screens
 * Import this in any screen that needs to read/write shared data
 */

// Set by crop.tsx after prediction — read by irrigation.tsx
export let lastRecommendedCrop: string | null = null;
export let lastCropRecommendation: {
  recommended_crop: string;
  confidence_pct: number;
  top3?: { crop: string; confidence_pct: number }[];
  weather_used?: any;
  expected_yield_potential?: string;
  recommended_planting_time?: string;
} | null = null;

export function setLastRecommendedCrop(crop: string, recommendation?: {
  recommended_crop: string;
  confidence_pct: number;
  top3?: { crop: string; confidence_pct: number }[];
  weather_used?: any;
  expected_yield_potential?: string;
  recommended_planting_time?: string;
}) {
  lastRecommendedCrop = crop;
  if (recommendation) {
    lastCropRecommendation = recommendation;
  }
}

// Set by soil.tsx — read by crop.tsx
export let savedSoilData: { N: number; P: number; K: number; ph: number } | null = null;

export function setSavedSoilData(data: { N: number; P: number; K: number; ph: number }) {
  savedSoilData = data;
}

export let lastFertilizerRecommendation: {
  recommended_fertilizer: string;
  confidence_pct: number;
  top3?: { fertilizer: string; confidence_pct: number }[];
  input_summary?: any;
} | null = null;

export function setLastFertilizerRecommendation(recommendation: {
  recommended_fertilizer: string;
  confidence_pct: number;
  top3?: { fertilizer: string; confidence_pct: number }[];
  input_summary?: any;
}) {
  lastFertilizerRecommendation = recommendation;
}

// Set by weather.tsx — read by crop.tsx
export let cachedLat: number | null = null;
export let cachedLon: number | null = null;

export function setCachedLocation(lat: number, lon: number) {
  cachedLat = lat;
  cachedLon = lon;
}

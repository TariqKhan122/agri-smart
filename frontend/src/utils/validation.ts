/**
 * validation.ts — Reusable input validation helpers
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates a numeric string against realistic boundaries.
 * Returns an error message string if invalid, or undefined if valid.
 */
export function validateNumericField(
  value: string,
  label: string,
  min: number,
  max: number
): string | undefined {
  const trimmed = value !== undefined && value !== null ? String(value).trim() : '';
  
  if (trimmed === '') {
    return `${label} is required`;
  }
  
  const num = Number(trimmed);
  if (isNaN(num)) {
    return 'Must be a valid number';
  }
  
  if (num < min || num > max) {
    return `${label} must be between ${min} and ${max}`;
  }
  
  return undefined;
}

/**
 * Helper specifications for common agricultural numeric ranges.
 */
export const VALIDATION_LIMITS = {
  Soil_pH: { label: 'Soil pH', min: 0, max: 14 },
  Nitrogen_Level: { label: 'Nitrogen (N)', min: 0, max: 1000 },
  Phosphorus_Level: { label: 'Phosphorus (P)', min: 0, max: 1000 },
  Potassium_Level: { label: 'Potassium (K)', min: 0, max: 1000 },
  Soil_Moisture: { label: 'Soil moisture', min: 0, max: 100 },
  Organic_Carbon: { label: 'Organic carbon', min: 0, max: 10 },
  Electrical_Conductivity: { label: 'Electrical conductivity', min: 0, max: 20 },
  Temperature: { label: 'Temperature', min: -10, max: 60 },
  Humidity: { label: 'Humidity', min: 0, max: 100 },
  Rainfall: { label: 'Rainfall', min: 0, max: 1000 },
  Fertilizer_Used_Last_Season: { label: 'Fertilizer used last season', min: 0, max: 1000 },
  Yield_Last_Season: { label: 'Yield last season', min: 0, max: 100 },
};

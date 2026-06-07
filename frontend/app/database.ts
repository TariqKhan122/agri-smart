/**
 * database.ts — AsyncStorage database for Agri-Smart
 * Handles: user auth, soil history, crop history, profile
 * No backend needed — runs entirely on device
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Keys ──────────────────────────────────────────────────────────────────────
const KEYS = {
  USER         : 'agrismart_user',
  USERS_LIST   : 'agrismart_users',
  SOIL_HISTORY : 'agrismart_soil_history',
  CROP_HISTORY : 'agrismart_crop_history',
  IS_LOGGED_IN : 'agrismart_logged_in',
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface User {
  name  : string;
  email : string;
  phone : string;
  password: string;
}

export interface SoilRecord {
  id        : string;
  N         : number;
  P         : number;
  K         : number;
  ph        : number;
  savedAt   : string;
}

export interface CropRecord {
  id              : string;
  recommendedCrop : string;
  confidencePct   : number;
  top3            : { crop: string; confidence_pct: number }[];
  location        : string;
  soilData        : { N: number; P: number; K: number; ph: number };
  savedAt         : string;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function signUp(user: User): Promise<{ success: boolean; error?: string }> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USERS_LIST);
    const users: User[] = raw ? JSON.parse(raw) : [];
    const exists = users.find(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (exists) return { success: false, error: 'An account with this email already exists.' };
    users.push(user);
    await AsyncStorage.setItem(KEYS.USERS_LIST, JSON.stringify(users));
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
    await AsyncStorage.setItem(KEYS.IS_LOGGED_IN, 'true');
    return { success: true };
  } catch {
    return { success: false, error: 'Sign up failed. Please try again.' };
  }
}

export async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.USERS_LIST);
    const users: User[] = raw ? JSON.parse(raw) : [];
    const user = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) return { success: false, error: 'Invalid email or password.' };
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
    await AsyncStorage.setItem(KEYS.IS_LOGGED_IN, 'true');
    return { success: true };
  } catch {
    return { success: false, error: 'Login failed. Please try again.' };
  }
}

export async function logout(): Promise<void> {
  await AsyncStorage.setItem(KEYS.IS_LOGGED_IN, 'false');
}

export async function isLoggedIn(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.IS_LOGGED_IN);
  return val === 'true';
}

export async function getCurrentUser(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

export async function updateProfile(updates: Partial<User>): Promise<void> {
  const current = await getCurrentUser();
  if (!current) return;
  const updated = { ...current, ...updates };
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(updated));
  // Also update in users list
  const raw = await AsyncStorage.getItem(KEYS.USERS_LIST);
  const users: User[] = raw ? JSON.parse(raw) : [];
  const idx = users.findIndex(u => u.email === current.email);
  if (idx !== -1) { users[idx] = updated; }
  await AsyncStorage.setItem(KEYS.USERS_LIST, JSON.stringify(users));
}

// ── Soil History ──────────────────────────────────────────────────────────────

export async function saveSoilRecord(data: { N: number; P: number; K: number; ph: number }): Promise<void> {
  const raw = await AsyncStorage.getItem(KEYS.SOIL_HISTORY);
  const history: SoilRecord[] = raw ? JSON.parse(raw) : [];
  const record: SoilRecord = {
    id      : Date.now().toString(),
    ...data,
    savedAt : new Date().toLocaleString(),
  };
  history.unshift(record); // newest first
  // Keep last 20 records
  const trimmed = history.slice(0, 20);
  await AsyncStorage.setItem(KEYS.SOIL_HISTORY, JSON.stringify(trimmed));
}

export async function getSoilHistory(): Promise<SoilRecord[]> {
  const raw = await AsyncStorage.getItem(KEYS.SOIL_HISTORY);
  return raw ? JSON.parse(raw) : [];
}

// ── Crop History ──────────────────────────────────────────────────────────────

export async function saveCropRecord(data: Omit<CropRecord, 'id' | 'savedAt'>): Promise<void> {
  const raw = await AsyncStorage.getItem(KEYS.CROP_HISTORY);
  const history: CropRecord[] = raw ? JSON.parse(raw) : [];
  const record: CropRecord = {
    id      : Date.now().toString(),
    ...data,
    savedAt : new Date().toLocaleString(),
  };
  history.unshift(record);
  const trimmed = history.slice(0, 20);
  await AsyncStorage.setItem(KEYS.CROP_HISTORY, JSON.stringify(trimmed));
}

export async function getCropHistory(): Promise<CropRecord[]> {
  const raw = await AsyncStorage.getItem(KEYS.CROP_HISTORY);
  return raw ? JSON.parse(raw) : [];
}

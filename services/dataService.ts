import { LogEntry, LocationData } from "../types";
import { db } from "./firebaseConfig";
import { collection, addDoc } from "firebase/firestore";
import { DEMO_MODE, GOOGLE_SHEET_API_URL, STORAGE_KEY_HISTORY } from "../constants";

export const getIpAddress = async (): Promise<string> => {
  try {
    const response = await fetch('https://api.ipify.org?format=json');
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.warn("Failed to fetch IP", error);
    return "Unknown";
  }
};

export const getGeolocation = (): Promise<Partial<LocationData>> => {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ latitude: null, longitude: null });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (error) => {
        console.warn("Geolocation denied or failed", error);
        resolve({ latitude: null, longitude: null });
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
};

export const getLocalHistory = (): LogEntry[] => {
  try {
    const history = localStorage.getItem(STORAGE_KEY_HISTORY);
    return history ? JSON.parse(history) : [];
  } catch (e) {
    console.error("Error reading history", e);
    return [];
  }
};

export const clearLocalHistory = (): void => {
  localStorage.removeItem(STORAGE_KEY_HISTORY);
};

export const logVisit = async (entry: LogEntry): Promise<void> => {
  const payload = {
    ...entry,
    timestamp: new Date().toISOString(),
  };

  // 0. Log to Local Storage History
  try {
    const history = getLocalHistory();
    // Prepend new entry and keep max 50 records
    const newHistory = [payload, ...history].slice(0, 50);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(newHistory));
  } catch (e) {
    console.warn("Failed to save local history", e);
  }

  if (DEMO_MODE) {
    console.log("[DEMO] Logging visit to Backend:", payload);
    await new Promise(resolve => setTimeout(resolve, 1000));
    return;
  }

  // 1. Log to Firestore
  try {
    if (db) {
      await addDoc(collection(db, "visitors"), payload);
    }
  } catch (e) {
    console.error("Firestore Error:", e);
    // Don't block flow if firestore fails, try sheets
  }

  // 2. Log to Google Sheets
  try {
    // Note: Google Apps Script Web App must accept POST requests and handle CORS
    // Use 'no-cors' mode if simply firing and forgetting, or proper CORS setup in Apps Script
    await fetch(GOOGLE_SHEET_API_URL, {
      method: "POST",
      mode: "no-cors", 
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    console.error("Google Sheets Error:", e);
  }
};
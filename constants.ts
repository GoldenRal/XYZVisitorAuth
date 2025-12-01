// ------------------------------------------------------------------
// CONFIGURATION
// ------------------------------------------------------------------

// Set this to FALSE when you are ready to deploy with real Firebase/Sheets credentials.
// For the preview to work, we keep this TRUE.
export const DEMO_MODE = true;

export const COMPANY_NAME = "XYZ Company";
export const PRIVACY_TEXT = "By continuing, you authorize XYZ Company to store and use your information (name, mobile number, location, timestamp) for authentication and analytics purposes.";

// Replace with your Google Apps Script Web App URL
export const GOOGLE_SHEET_API_URL = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec";

// Local Storage Keys
export const STORAGE_KEY_SESSION = "xyz_visitor_session_v1";
export const STORAGE_KEY_HISTORY = "xyz_visitor_history_v1";
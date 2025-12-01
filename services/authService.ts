import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { auth } from "./firebaseConfig";
import { DEMO_MODE } from "../constants";

// We need to store the confirmation result to verify the code later
let confirmationResult: ConfirmationResult | null = null;

export const setupRecaptcha = (elementId: string) => {
  if (DEMO_MODE) return;
  
  if (!auth) {
    console.error("Firebase Auth not initialized");
    return;
  }

  // Clear existing instance if needed or handle re-initialization
  try {
    // @ts-ignore - window property for recaptcha
    if (!window.recaptchaVerifier) {
      // @ts-ignore
      window.recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
        'size': 'invisible',
        'callback': () => {
          // reCAPTCHA solved
        }
      });
    }
  } catch (e) {
    console.error("Recaptcha setup error:", e);
  }
};

export const sendOTP = async (phoneNumber: string): Promise<boolean> => {
  if (DEMO_MODE) {
    console.log(`[DEMO] Sending OTP to ${phoneNumber}`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    return true;
  }

  if (!auth) throw new Error("Firebase Auth not configured");

  try {
    // @ts-ignore
    const appVerifier = window.recaptchaVerifier;
    const formattedNumber = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`; // Defaulting to India as per prompt context (+91)
    
    confirmationResult = await signInWithPhoneNumber(auth, formattedNumber, appVerifier);
    return true;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
};

export const verifyOTP = async (otp: string): Promise<boolean> => {
  if (DEMO_MODE) {
    console.log(`[DEMO] Verifying OTP: ${otp}`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    // Accept any 6 digit code for demo
    if (otp.length === 6) return true;
    return false;
  }

  if (!confirmationResult) {
    throw new Error("No OTP request found");
  }

  try {
    await confirmationResult.confirm(otp);
    return true;
  } catch (error) {
    console.error("Error verifying OTP:", error);
    throw error;
  }
};
export interface VisitorData {
  firstName: string;
  lastName: string;
  companyName: string;
  mobileNumber: string;
  acceptedTerms: boolean;
}

export interface LocationData {
  latitude: number | null;
  longitude: number | null;
  ipAddress: string | null;
  timestamp: string;
}

export enum AppStep {
  SCAN_QR = 'SCAN_QR', // New initial step if no ID found
  LOADING_SESSION = 'LOADING_SESSION',
  FORM = 'FORM',
  OTP_SENDING = 'OTP_SENDING',
  OTP_VERIFY = 'OTP_VERIFY',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  PRODUCT_VIEW = 'PRODUCT_VIEW', // New product page step
  ERROR = 'ERROR',
  HISTORY = 'HISTORY' // New history view step
}

export interface LogEntry extends VisitorData, LocationData {
  sourceId: string; // QR Source ID
}
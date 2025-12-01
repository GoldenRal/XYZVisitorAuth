import React, { useState, useEffect } from 'react';
import { VisitorData, AppStep, LogEntry, LocationData } from './types';
import { STORAGE_KEY_SESSION, DEMO_MODE } from './constants';
import * as authService from './services/authService';
import * as dataService from './services/dataService';

import QRScanner from './components/QRScanner';
import VisitorForm from './components/VisitorForm';
import OTPVerification from './components/OTPVerification';
import AccessGranted from './components/AccessGranted';
import ProductPage from './components/ProductPage';
import LoadingScreen from './components/LoadingScreen';
import HistoryView from './components/HistoryView';
import { History } from 'lucide-react';

// Invisible Recaptcha Container ID
const RECAPTCHA_ID = 'recaptcha-container';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LOADING_SESSION);
  const [visitorData, setVisitorData] = useState<VisitorData | null>(null);
  const [sessionData, setSessionData] = useState<Partial<LogEntry> | null>(null);
  const [sourceId, setSourceId] = useState<string>(''); 
  
  // Initialize
  useEffect(() => {
    const init = async () => {
      // 0. Capture QR Source ID from URL
      const params = new URLSearchParams(window.location.search);
      const sid = params.get('qr_source_id');
      
      // 1. Check for existing session
      const savedSession = localStorage.getItem(STORAGE_KEY_SESSION);
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession);
          const sessionTime = new Date(parsed.timestamp).getTime();
          const now = new Date().getTime();
          
          // Basic expiry check (24h)
          if (now - sessionTime < 24 * 60 * 60 * 1000) {
            setVisitorData(parsed.visitor);
            setSessionData(parsed); // Restore full session data including geo/time
            setSourceId(parsed.sourceId || sid || '');
            setStep(AppStep.SUCCESS);
            return;
          } else {
            localStorage.removeItem(STORAGE_KEY_SESSION);
          }
        } catch (e) {
          localStorage.removeItem(STORAGE_KEY_SESSION);
        }
      }
      
      // 2. Determine initial step based on URL param
      if (sid) {
        setSourceId(sid.replace(/[^a-zA-Z0-9-_]/g, ''));
        setStep(AppStep.FORM);
      } else {
        setStep(AppStep.SCAN_QR);
      }

      // 3. Setup Firebase Recaptcha
      if (!DEMO_MODE) {
        setTimeout(() => authService.setupRecaptcha(RECAPTCHA_ID), 500);
      }
    };

    init();
  }, []);

  const handleQRScanned = (id: string) => {
    setSourceId(id);
    setStep(AppStep.FORM);
  };

  const handleFormSubmit = async (data: VisitorData) => {
    setVisitorData(data);
    setStep(AppStep.OTP_SENDING);

    try {
      await authService.sendOTP(data.mobileNumber);
      setStep(AppStep.OTP_VERIFY);
    } catch (error) {
      alert("Failed to send OTP. Please try again.");
      setStep(AppStep.FORM);
    }
  };

  const handleOTPVerify = async (otp: string): Promise<boolean> => {
    try {
      const isValid = await authService.verifyOTP(otp);
      if (isValid) {
        setStep(AppStep.PROCESSING);
        await processSuccessfulVerification();
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const processSuccessfulVerification = async () => {
    if (!visitorData) return;

    // 1. Gather environmental data
    const [ip, location] = await Promise.all([
      dataService.getIpAddress(),
      dataService.getGeolocation()
    ]);

    const entry: LogEntry = {
      ...visitorData,
      latitude: location.latitude ?? null,
      longitude: location.longitude ?? null,
      ipAddress: ip,
      timestamp: new Date().toISOString(),
      sourceId: sourceId || 'MANUAL_ENTRY' 
    };

    setSessionData(entry);

    // 2. Log Data (this now also saves to history)
    await dataService.logVisit(entry);

    // 3. Save Session
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify({
      visitor: visitorData,
      ...entry // Store all details so we can show them in Product Page
    }));

    setStep(AppStep.SUCCESS);
  };

  const handleResendOTP = async (): Promise<boolean> => {
    if (visitorData) {
      return await authService.sendOTP(visitorData.mobileNumber);
    }
    return false;
  };

  const handleScanAgain = () => {
    localStorage.removeItem(STORAGE_KEY_SESSION);
    setVisitorData(null);
    setSessionData(null);
    setSourceId('');
    // Go back to scanning if no URL param, else Form
    const params = new URLSearchParams(window.location.search);
    if (params.get('qr_source_id')) {
      setStep(AppStep.FORM);
    } else {
      setStep(AppStep.SCAN_QR);
    }
  };

  const handleBackFromHistory = () => {
    // If we have an active session, go back to Success
    if (localStorage.getItem(STORAGE_KEY_SESSION)) {
      setStep(AppStep.SUCCESS);
      return;
    }
    // Otherwise go to home state
    if (sourceId) {
      setStep(AppStep.FORM);
    } else {
      setStep(AppStep.SCAN_QR);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-100/50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-green-100/50 rounded-full blur-3xl opacity-50" />
      </div>

      {/* Main Content Switcher */}
      <main className="w-full max-w-md relative">
        {step === AppStep.LOADING_SESSION && (
          <div className="flex justify-center py-20">
            <span className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        )}

        {step === AppStep.SCAN_QR && (
          <QRScanner onScan={handleQRScanned} />
        )}

        {step === AppStep.FORM && (
          <VisitorForm onSubmit={handleFormSubmit} />
        )}

        {step === AppStep.OTP_SENDING && (
          <LoadingScreen message="Sending Secure Code..." />
        )}

        {step === AppStep.OTP_VERIFY && visitorData && (
          <OTPVerification
            mobileNumber={visitorData.mobileNumber}
            onVerify={handleOTPVerify}
            onResend={handleResendOTP}
            onBack={() => setStep(AppStep.FORM)}
          />
        )}

        {step === AppStep.PROCESSING && (
          <LoadingScreen 
            type="geo"
            message="Verifying Location..." 
            subMessage="Please allow location access if prompted to complete verification." 
          />
        )}

        {step === AppStep.SUCCESS && visitorData && (
          <AccessGranted 
            visitor={visitorData} 
            onScanAgain={handleScanAgain}
            onViewProduct={() => setStep(AppStep.PRODUCT_VIEW)}
          />
        )}

        {step === AppStep.PRODUCT_VIEW && sessionData && (
          <ProductPage 
            sessionData={sessionData as LogEntry}
            onBack={() => setStep(AppStep.SUCCESS)}
          />
        )}

        {step === AppStep.HISTORY && (
          <HistoryView onBack={handleBackFromHistory} />
        )}
      </main>

      {/* Footer / Branding */}
      <footer className="mt-8 text-center text-xs text-gray-400">
        <p>&copy; {new Date().getFullYear()} XYZ Company. All rights reserved.</p>
        <div className="mt-2 flex items-center justify-center gap-2">
           <span className="w-2 h-2 bg-green-500 rounded-full"></span>
           Secure Connection {sourceId && `| ID: ${sourceId}`}
        </div>
        {step !== AppStep.HISTORY && step !== AppStep.LOADING_SESSION && (
          <button 
            onClick={() => setStep(AppStep.HISTORY)}
            className="mt-4 text-blue-600 hover:text-blue-800 flex items-center justify-center gap-1 mx-auto transition-colors"
          >
            <History size={12} /> View Visitor History
          </button>
        )}
      </footer>
      
      {/* Firebase Recaptcha Container - Must exist in DOM */}
      <div id={RECAPTCHA_ID}></div>
    </div>
  );
};

export default App;
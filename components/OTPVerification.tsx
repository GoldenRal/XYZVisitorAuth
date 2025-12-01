import React, { useState, useEffect, useRef } from 'react';
import { Lock, RefreshCw, ArrowRight } from 'lucide-react';

interface Props {
  mobileNumber: string;
  onVerify: (otp: string) => Promise<boolean>;
  onResend: () => Promise<boolean>;
  onBack: () => void;
}

const OTPVerification: React.FC<Props> = ({ mobileNumber, onVerify, onResend, onBack }) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(30); // 30s countdown for resend
  const [resendCount, setResendCount] = useState(0);
  
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleChange = (index: number, value: string) => {
    // Only numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      setError("Please enter a 6-digit code");
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const isValid = await onVerify(otpString);
      if (!isValid) {
        setError("Invalid OTP. Please try again.");
        setIsVerifying(false);
      }
      // If valid, parent component handles transition
    } catch (err) {
      setError("Verification failed. Try again.");
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (timeLeft > 0 || resendCount >= 3) return;
    
    setOtp(['', '', '', '', '', '']);
    setError(null);
    setTimeLeft(30);
    setResendCount(prev => prev + 1);
    
    try {
      await onResend();
    } catch (e) {
      setError("Failed to resend OTP");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl text-center animate-fade-in-up">
      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
        <Lock size={32} />
      </div>
      
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Verify Mobile</h2>
      <p className="text-gray-500 mb-8 text-sm">
        OTP sent to <span className="font-semibold text-gray-900">+91 {mobileNumber}</span>
        <br />
        <button onClick={onBack} className="text-blue-600 text-xs mt-2 hover:underline">Change Number</button>
      </p>

      <div className="flex justify-center gap-2 mb-6">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={el => inputRefs.current[index] = el}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold border-2 rounded-lg outline-none transition-all
              ${error ? 'border-red-300 bg-red-50 text-red-600' : 'border-gray-200 focus:border-green-500 focus:ring-4 focus:ring-green-500/10'}
            `}
          />
        ))}
      </div>

      {error && (
        <p className="text-red-500 text-sm mb-4 bg-red-50 py-2 rounded-lg animate-pulse">{error}</p>
      )}

      <button
        onClick={() => handleSubmit()}
        disabled={isVerifying || otp.join('').length !== 6}
        className="w-full bg-gray-900 text-white py-3 rounded-xl font-semibold shadow-lg hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-6"
      >
        {isVerifying ? (
          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>Verify & Continue <ArrowRight size={18} /></>
        )}
      </button>

      <div className="text-sm text-gray-500">
        Didn't receive code?{' '}
        {timeLeft > 0 ? (
          <span className="text-gray-400 font-medium">Resend in {timeLeft}s</span>
        ) : (
          <button 
            onClick={handleResend}
            disabled={resendCount >= 3}
            className={`font-medium ${resendCount >= 3 ? 'text-gray-300 cursor-not-allowed' : 'text-blue-600 hover:text-blue-700 flex items-center justify-center gap-1 mx-auto'}`}
          >
             {resendCount >= 3 ? 'Max attempts reached' : <><RefreshCw size={14} /> Resend OTP</>}
          </button>
        )}
      </div>
    </div>
  );
};

export default OTPVerification;
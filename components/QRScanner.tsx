import React, { useState, useEffect } from 'react';
import { QrCode, Upload, Camera, Loader2 } from 'lucide-react';

interface Props {
  onScan: (id: string) => void;
}

const QRScanner: React.FC<Props> = ({ onScan }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanningEffect, setScanningEffect] = useState(false);

  const simulateScan = () => {
    setIsScanning(true);
    // Simulate camera initialization and scan delay
    setTimeout(() => {
        setScanningEffect(true);
        setTimeout(() => {
            // Generate a dummy machine ID for the demo
            const randomId = `MACH-${Math.floor(Math.random() * 1000) + 1000}`;
            onScan(randomId);
        }, 1500);
    }, 800);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsScanning(true);
      setTimeout(() => {
        // Mock processing uploaded QR image
        const randomId = `UPLOAD-${Math.floor(Math.random() * 1000) + 1000}`;
        onScan(randomId);
      }, 1200);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white p-6 rounded-2xl shadow-xl animate-fade-in-up text-center">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Scan Machine QR</h2>
      <p className="text-gray-500 text-sm mb-6">Align the machine's QR code within the frame or upload an image.</p>

      {/* Scanner Viewport */}
      <div className="relative w-full aspect-square bg-gray-900 rounded-xl overflow-hidden mb-6 flex items-center justify-center group cursor-pointer" onClick={simulateScan}>
        
        {/* Scanning Animation Overlay */}
        {scanningEffect && (
           <div className="absolute inset-0 bg-green-500/20 z-20 animate-pulse"></div>
        )}
        
        {isScanning ? (
            <div className="flex flex-col items-center text-white/80 gap-3">
                <Loader2 size={48} className="animate-spin text-blue-500" />
                <span className="text-sm font-medium tracking-wide">Analysing Code...</span>
            </div>
        ) : (
            <>
                <div className="absolute inset-0 border-[40px] border-black/50 z-10"></div>
                <div className="relative z-0 opacity-50 group-hover:opacity-70 transition-opacity">
                    <QrCode size={120} className="text-white" />
                </div>
                <div className="absolute z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-64 h-64 border-2 border-white/50 rounded-lg flex items-center justify-center">
                        <div className="w-60 h-0.5 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
                    </div>
                </div>
                <div className="absolute bottom-4 left-0 right-0 text-center z-20">
                     <span className="bg-black/60 text-white px-4 py-1 rounded-full text-xs backdrop-blur-sm">Tap to activate camera</span>
                </div>
            </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={simulateScan}
          disabled={isScanning}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <Camera size={18} /> Use Camera
        </button>

        <div className="relative">
            <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload}
                disabled={isScanning}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            <button className="w-full h-full flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors border border-gray-200">
            <Upload size={18} /> Upload Image
            </button>
        </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0%, 100% { transform: translateY(-120px); opacity: 0.5; }
          50% { transform: translateY(120px); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default QRScanner;
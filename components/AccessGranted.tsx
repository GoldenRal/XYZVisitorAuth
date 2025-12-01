import React from 'react';
import { CheckCircle, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';
import { VisitorData } from '../types';

interface Props {
  visitor: VisitorData;
  onScanAgain: () => void;
  onViewProduct: () => void;
}

const AccessGranted: React.FC<Props> = ({ visitor, onScanAgain, onViewProduct }) => {
  return (
    <div className="w-full max-w-md mx-auto text-center p-6 animate-fade-in-up">
      <div className="bg-white rounded-2xl shadow-xl p-8 border-b-4 border-green-500">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce-slow">
          <CheckCircle size={40} />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Granted</h1>
        <p className="text-gray-500 mb-6">Verification Successful</p>

        <div className="bg-gray-50 rounded-xl p-4 mb-8 text-left border border-gray-100">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-2">Visitor Pass</p>
          <h3 className="text-lg font-bold text-gray-800">{visitor.firstName} {visitor.lastName}</h3>
          {visitor.companyName && <p className="text-sm text-gray-600">{visitor.companyName}</p>}
          <p className="text-sm text-gray-500 mt-1">+91 {visitor.mobileNumber}</p>
          
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-200">
             <ShieldCheck size={14} className="text-green-600" />
             <span className="text-xs text-green-600 font-medium">Identity Verified securely</span>
          </div>
        </div>

        <button 
          onClick={onViewProduct}
          className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          View Machine Details <ArrowRight size={18} />
        </button>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <button 
          onClick={onScanAgain}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity bg-white/50 px-4 py-2 rounded-full border border-blue-100"
        >
          <RefreshCw size={16} /> Scan Again (New Visitor)
        </button>
        <p className="mt-2 text-gray-400 text-xs">
          Session active for 24 hours
        </p>
      </div>
    </div>
  );
};

export default AccessGranted;
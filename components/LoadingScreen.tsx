import React from 'react';
import { MapPin, Smartphone } from 'lucide-react';

interface Props {
  message: string;
  subMessage?: string;
  type?: 'geo' | 'default';
}

const LoadingScreen: React.FC<Props> = ({ message, subMessage, type = 'default' }) => {
  return (
    <div className="fixed inset-0 bg-gray-50/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
      <div className="relative mb-8">
        <div className="w-20 h-20 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-blue-600">
          {type === 'geo' ? <MapPin size={24} className="animate-pulse" /> : <Smartphone size={24} className="animate-pulse" />}
        </div>
      </div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">{message}</h3>
      {subMessage && <p className="text-gray-500 text-sm max-w-xs">{subMessage}</p>}
    </div>
  );
};

export default LoadingScreen;
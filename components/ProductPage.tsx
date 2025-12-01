import React from 'react';
import { LogEntry } from '../types';
import { MapPin, Clock, ArrowLeft, Phone, Mail, FileText, Activity, Info, ShoppingCart } from 'lucide-react';

interface Props {
  sessionData: LogEntry;
  onBack: () => void;
}

const ProductPage: React.FC<Props> = ({ sessionData, onBack }) => {
  // Mock Machine Data
  const machine = {
    name: "CNC Spindle Motor Assembly",
    model: "VMC-X5 24000RPM",
    id: sessionData.sourceId || "PART-8842",
    status: "In Stock",
    price: "$4,250.00",
    power: "15 kW (Peak)",
    torque: "95 Nm @ 4000 RPM",
    cooling: "Liquid Cooled",
    interface: "BT40 Taper",
    description: "High-precision synchronous spindle motor designed for vertical machining centers. Features ceramic bearings for thermal stability at high speeds and an integrated cooling jacket for continuous heavy-duty operation."
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in-right pb-6">
      {/* Header Image Area */}
      <div className="relative h-64 bg-gray-900">
        <img 
            src="https://images.unsplash.com/photo-1565439398533-33a923573a7d?q=80&w=800&auto=format&fit=crop" 
            alt="CNC Machine Part" 
            className="w-full h-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent"></div>
        
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 bg-white/20 backdrop-blur-md p-2 rounded-full text-white hover:bg-white/30 transition-colors border border-white/10"
        >
          <ArrowLeft size={20} />
        </button>
        
        <div className="absolute bottom-4 left-4 right-4">
          <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded mb-2 inline-block shadow-sm">
            {machine.status}
          </span>
          <h1 className="text-2xl font-bold text-white leading-tight drop-shadow-md">{machine.name}</h1>
          <p className="text-gray-200 text-sm mt-1 font-medium">{machine.model} | ID: {machine.id}</p>
        </div>
      </div>

      {/* Verification Badge */}
      <div className="bg-blue-50 px-6 py-3 border-b border-blue-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Activity size={16} className="text-blue-600" />
            <span className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Session Active</span>
        </div>
        <span className="text-xs text-blue-600 font-mono">{formatDate(sessionData.timestamp)}</span>
      </div>

      <div className="p-6 space-y-6">
        
        {/* Description */}
        <div>
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Info size={16} /> Description
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed border-l-2 border-gray-200 pl-3">
                {machine.description}
            </p>
        </div>

        {/* Specifications */}
        <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                <FileText size={16} /> Technical Specifications
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                    <p className="text-gray-500 text-xs">Power Output</p>
                    <p className="font-semibold text-gray-800">{machine.power}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                    <p className="text-gray-500 text-xs">Torque</p>
                    <p className="font-semibold text-gray-800">{machine.torque}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                    <p className="text-gray-500 text-xs">Cooling System</p>
                    <p className="font-semibold text-gray-800">{machine.cooling}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                    <p className="text-gray-500 text-xs">Interface</p>
                    <p className="font-semibold text-gray-800">{machine.interface}</p>
                </div>
            </div>
        </div>

        {/* Cost */}
        <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Pricing & Availability</h3>
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-4 text-white flex flex-col sm:flex-row items-center justify-between shadow-lg gap-4">
                <div>
                    <p className="text-gray-400 text-xs">Unit Price</p>
                    <p className="text-xl font-bold">{machine.price}</p>
                </div>
                <button className="w-full sm:w-auto bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 whitespace-nowrap">
                    <ShoppingCart size={16} className="text-blue-600" />
                    Buy / Book Demo
                </button>
            </div>
        </div>

        {/* Scan Details (Geo/Time) */}
        <div className="border-t border-gray-100 pt-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Scan Context</h3>
            <div className="space-y-3">
                <div className="flex items-start gap-3">
                    <div className="bg-orange-100 p-2 rounded-full text-orange-600 mt-1">
                        <MapPin size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Scan Location</p>
                        <p className="text-sm font-medium text-gray-800">
                            {sessionData.latitude ? 
                                `${sessionData.latitude.toFixed(4)}, ${sessionData.longitude?.toFixed(4)}` : 
                                "Location access denied / Unavailable"}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">IP: {sessionData.ipAddress}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <div className="bg-purple-100 p-2 rounded-full text-purple-600 mt-1">
                        <Clock size={16} />
                    </div>
                    <div>
                        <p className="text-xs text-gray-500">Scan Timestamp</p>
                        <p className="text-sm font-medium text-gray-800">{formatDate(sessionData.timestamp)}</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Contact */}
        <div className="border-t border-gray-100 pt-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Support Contact</h3>
            <div className="flex gap-4">
                <a href="#" className="flex-1 flex items-center justify-center gap-2 border border-gray-200 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors">
                    <Phone size={16} /> Call Sales
                </a>
                <a href="#" className="flex-1 flex items-center justify-center gap-2 border border-gray-200 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 text-gray-700 transition-colors">
                    <Mail size={16} /> Email
                </a>
            </div>
        </div>

      </div>
    </div>
  );
};

export default ProductPage;
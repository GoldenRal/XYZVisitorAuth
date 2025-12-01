import React, { useState, useEffect } from 'react';
import { LogEntry } from '../types';
import * as dataService from '../services/dataService';
import { ArrowLeft, Clock, MapPin, Trash2, History, Smartphone, Building, Download } from 'lucide-react';

interface Props {
  onBack: () => void;
}

const HistoryView: React.FC<Props> = ({ onBack }) => {
  const [history, setHistory] = useState<LogEntry[]>([]);

  useEffect(() => {
    setHistory(dataService.getLocalHistory());
  }, []);

  const handleClear = () => {
    if (confirm('Are you sure you want to clear your visit history?')) {
      dataService.clearLocalHistory();
      setHistory([]);
    }
  };

  const handleExport = () => {
    if (history.length === 0) return;

    // Define CSV Headers
    const headers = [
      "Timestamp", "First Name", "Last Name", "Company", "Mobile", 
      "Source ID", "Latitude", "Longitude", "IP Address"
    ];

    // Map rows
    const rows = history.map(entry => [
      `"${entry.timestamp}"`,
      `"${entry.firstName.replace(/"/g, '""')}"`, // Escape quotes
      `"${entry.lastName.replace(/"/g, '""')}"`,
      `"${(entry.companyName || '').replace(/"/g, '""')}"`,
      `"${entry.mobileNumber}"`,
      `"${entry.sourceId}"`,
      entry.latitude ?? "",
      entry.longitude ?? "",
      `"${entry.ipAddress ?? ""}"`
    ]);

    // Construct CSV String
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Trigger Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `visitor_history_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const formatDate = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-in-up h-[600px] flex flex-col">
      <div className="bg-gray-900 p-4 text-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
            <button onClick={onBack} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                <ArrowLeft size={20} />
            </button>
            <h2 className="text-lg font-bold flex items-center gap-2">
                <History size={20} /> Visit History
            </h2>
        </div>
        {history.length > 0 && (
            <div className="flex items-center">
                <button onClick={handleExport} className="text-gray-400 hover:text-green-400 transition-colors p-2" title="Export CSV">
                    <Download size={18} />
                </button>
                <button onClick={handleClear} className="text-gray-400 hover:text-red-400 transition-colors p-2" title="Clear History">
                    <Trash2 size={18} />
                </button>
            </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
        {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                    <History size={40} className="opacity-20" />
                </div>
                <p>No history records found</p>
            </div>
        ) : (
            history.map((entry, idx) => (
                <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-3">
                        <div>
                            <p className="font-bold text-gray-800 text-base">{entry.firstName} {entry.lastName}</p>
                             <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                                <Building size={10} />
                                {entry.companyName || 'No Company'}
                            </div>
                        </div>
                        <span className="text-[10px] font-mono font-medium bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">
                            {entry.sourceId}
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 border-t border-gray-50 pt-3 mt-1">
                         <div className="flex items-center gap-1.5">
                            <Clock size={12} className="text-gray-400" /> 
                            {formatDate(entry.timestamp)}
                         </div>
                         <div className="flex items-center gap-1.5 overflow-hidden">
                            <Smartphone size={12} className="text-gray-400" /> 
                            +91 {entry.mobileNumber}
                         </div>
                         <div className="flex items-center gap-1.5 col-span-2">
                            <MapPin size={12} className="text-gray-400" /> 
                            {entry.latitude ? 
                                `${entry.latitude.toFixed(4)}, ${entry.longitude?.toFixed(4)}` : 
                                'Location not logged'
                            }
                         </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;
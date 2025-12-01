import React, { useState } from 'react';
import { VisitorData } from '../types';
import { COMPANY_NAME, PRIVACY_TEXT } from '../constants';
import { User, Phone, Briefcase, ChevronRight } from 'lucide-react';

interface Props {
  onSubmit: (data: VisitorData) => void;
  isLoading?: boolean;
}

const VisitorForm: React.FC<Props> = ({ onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState<VisitorData>({
    firstName: '',
    lastName: '',
    companyName: '',
    mobileNumber: '',
    acceptedTerms: false,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof VisitorData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof VisitorData, string>> = {};
    if (!formData.firstName.trim()) newErrors.firstName = "First name is required";
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required";
    
    // Simple 10 digit validation
    const phoneRegex = /^[0-9]{10}$/;
    if (!formData.mobileNumber.match(phoneRegex)) {
      newErrors.mobileNumber = "Please enter a valid 10-digit mobile number";
    }

    if (!formData.acceptedTerms) {
      newErrors.acceptedTerms = "You must agree to continue";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user types
    if (errors[name as keyof VisitorData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white p-6 rounded-2xl shadow-xl animate-fade-in-up">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <User size={32} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Welcome to {COMPANY_NAME} 👋</h2>
        <p className="text-gray-500 mt-2 text-sm">Please verify your identity to access product information.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">First Name</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg border ${errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-blue-500'} outline-none transition-colors text-sm`}
              placeholder="John"
            />
            {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Last Name</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              className={`w-full px-4 py-3 rounded-lg border ${errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-blue-500'} outline-none transition-colors text-sm`}
              placeholder="Doe"
            />
            {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
            <Briefcase size={12} /> Company (Optional)
          </label>
          <input
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 outline-none transition-colors text-sm"
            placeholder="Your Company Ltd."
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-1">
            <Phone size={12} /> Mobile Number
          </label>
          <div className="relative">
            <span className="absolute left-4 top-3.5 text-gray-500 text-sm font-medium">+91</span>
            <input
              type="tel"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={(e) => {
                 // Only allow numbers
                 const val = e.target.value.replace(/\D/g, '');
                 if (val.length <= 10) {
                    handleChange({ ...e, target: { ...e.target, value: val, name: 'mobileNumber' } });
                 }
              }}
              className={`w-full pl-14 pr-4 py-3 rounded-lg border ${errors.mobileNumber ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-blue-500'} outline-none transition-colors text-sm font-medium`}
              placeholder="9876543210"
            />
          </div>
          {errors.mobileNumber && <p className="text-red-500 text-xs mt-1">{errors.mobileNumber}</p>}
        </div>

        <div className="pt-2">
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                name="acceptedTerms"
                checked={formData.acceptedTerms}
                onChange={handleChange}
                className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gray-300 shadow-sm transition-all checked:border-blue-500 checked:bg-blue-500 hover:border-blue-400"
              />
               <svg className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none opacity-0 peer-checked:opacity-100 text-white" viewBox="0 0 14 14" fill="none">
                <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-xs text-gray-500 leading-relaxed group-hover:text-gray-700 transition-colors">
              {PRIVACY_TEXT}
            </span>
          </label>
          {errors.acceptedTerms && <p className="text-red-500 text-xs mt-1 ml-8">{errors.acceptedTerms}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading || !formData.acceptedTerms}
          className="w-full mt-6 bg-gray-900 text-white py-4 rounded-xl font-semibold shadow-lg hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>Proceed <ChevronRight size={18} /></>
          )}
        </button>
      </form>
    </div>
  );
};

export default VisitorForm;
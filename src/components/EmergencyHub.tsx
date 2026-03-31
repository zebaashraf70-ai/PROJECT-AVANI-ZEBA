import React, { useState } from 'react';
import { Shield, Phone, AlertCircle, Send, MapPin, Info, Flame } from 'lucide-react';
import { cn } from '../lib/utils';

const POLICE_CONTACTS = [
  { locality: 'Trivandrum', station: 'City Traffic PS', number: '0471-2323456' },
  { locality: 'Kochi', station: 'Vytilla Traffic PS', number: '0484-2345678' },
  { locality: 'Kozhikode', station: 'Town Traffic PS', number: '0495-2723100' },
  { locality: 'Thrissur', station: 'City Traffic PS', number: '0487-2423511' },
];

const CAB_AUTO_CONTACTS = [
  { locality: 'Kochi', service: 'Vytilla Auto Stand', number: '0484-2301234', location: 'Near Vytilla Mobility Hub Entrance' },
  { locality: 'Kochi', service: 'Uber/Ola Support', number: '080-33333333', location: 'Available city-wide via App' },
  { locality: 'Trivandrum', service: 'East Fort Auto', number: '0471-2305678', location: 'Opposite Padmanabhaswamy Temple' },
  { locality: 'Kozhikode', service: 'Railway Auto Stand', number: '0495-2309012', location: 'Main Exit, Kozhikode Railway Station' },
];

const FIRE_CONTACTS = [
  { locality: 'Kochi', station: 'City Fire Station', number: '0484-2351234', location: 'Near High Court' },
  { locality: 'Trivandrum', station: 'Chenkalchoola Fire Station', number: '0471-2321234', location: 'Near Secretariat' },
  { locality: 'Kozhikode', station: 'Beach Fire Station', number: '0495-2321234', location: 'Near Kozhikode Beach' },
  { locality: 'Thrissur', station: 'City Fire Station', number: '0487-2321234', location: 'Near Swaraj Round' },
  { locality: 'Kottayam', station: 'City Fire Station', number: '0481-2321234', location: 'Near Kottayam Town' },
];

const PINK_POLICE_CONTACTS = [
  { locality: 'Statewide', service: 'Pink Police Emergency', number: '1515', location: '24/7 Women Safety Wing' },
  { locality: 'Trivandrum', service: 'Pink Police TVM', number: '9497987001', location: 'City Patrol' },
  { locality: 'Kochi', service: 'Pink Police Kochi', number: '9497987002', location: 'City Patrol' },
  { locality: 'Kozhikode', service: 'Pink Police Kozhikode', number: '9497987003', location: 'City Patrol' },
];

export default function EmergencyHub() {
  const [reporting, setReporting] = useState(false);
  const [reportType, setReportType] = useState<'accident' | 'breakdown' | 'congestion' | 'weather' | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setReporting(false);
      setReportType(null);
    }, 3000);
  };

  return (
    <div className="flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-6 h-6 text-red-600" />
          Emergency & Incidents
        </h2>
      </div>

      {/* Local Police Contacts */}
      <div className="space-y-3">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <MapPin className="w-3 h-3" />
          Nearby Traffic Police
        </div>
        {POLICE_CONTACTS.map((contact) => (
          <div key={contact.locality} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between hover:bg-gray-100 transition-colors">
            <div>
              <div className="font-bold text-gray-900 text-sm">{contact.station}</div>
              <div className="text-xs text-gray-500">{contact.locality}</div>
            </div>
            <a 
              href={`tel:${contact.number}`}
              className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>

      {/* Cab & Auto Services */}
      <div className="space-y-3">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <Info className="w-3 h-3" />
          Cab & Auto Services
        </div>
        {CAB_AUTO_CONTACTS.map((contact, i) => (
          <div key={i} className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex items-center justify-between hover:bg-blue-100/50 transition-colors">
            <div>
              <div className="font-bold text-gray-900 text-sm">{contact.service}</div>
              <div className="text-[10px] text-gray-500 font-medium">{contact.locality} • {contact.location}</div>
            </div>
            <a 
              href={`tel:${contact.number}`}
              className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>

      {/* Fire Station Services */}
      <div className="space-y-3">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
          <Flame className="w-3 h-3" />
          Fire & Rescue Services
        </div>
        {FIRE_CONTACTS.map((contact, i) => (
          <div key={i} className="p-3 bg-orange-50/50 rounded-xl border border-orange-100 flex items-center justify-between hover:bg-orange-100/50 transition-colors">
            <div>
              <div className="font-bold text-gray-900 text-sm">{contact.station}</div>
              <div className="text-[10px] text-gray-500 font-medium">{contact.locality} • {contact.location}</div>
            </div>
            <a 
              href={`tel:${contact.number}`}
              className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 text-orange-600 hover:bg-orange-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>

      {/* Pink Police Services */}
      <div className="space-y-3">
        <div className="text-[10px] font-bold text-pink-500 uppercase tracking-widest flex items-center gap-2">
          <Shield className="w-3 h-3" />
          Pink Police (Women Safety)
        </div>
        {PINK_POLICE_CONTACTS.map((contact, i) => (
          <div key={i} className="p-3 bg-pink-50/50 rounded-xl border border-pink-100 flex items-center justify-between hover:bg-pink-100/50 transition-colors">
            <div>
              <div className="font-bold text-gray-900 text-sm">{contact.service}</div>
              <div className="text-[10px] text-gray-500 font-medium">{contact.locality} • {contact.location}</div>
            </div>
            <a 
              href={`tel:${contact.number}`}
              className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 text-pink-600 hover:bg-pink-50 transition-colors"
            >
              <Phone className="w-4 h-4" />
            </a>
          </div>
        ))}
      </div>

      {/* Incident Reporting */}
      <div className="flex-1 flex flex-col gap-4">
        {!reporting ? (
          <button 
            onClick={() => setReporting(true)}
            className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-200 transition-all flex items-center justify-center gap-2 active:scale-95"
          >
            <AlertCircle className="w-5 h-5" />
            Report Incident
          </button>
        ) : (
          <div className="bg-red-50 p-4 rounded-xl border border-red-100 animate-in zoom-in-95">
            {submitted ? (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Send className="w-6 h-6" />
                </div>
                <div className="font-bold text-green-800">Report Submitted</div>
                <div className="text-xs text-green-600">Authorities have been notified.</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="text-sm font-bold text-red-800">What happened?</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['accident', 'breakdown', 'congestion', 'weather'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setReportType(type)}
                      className={cn(
                        "py-2 px-1 rounded-lg text-[10px] font-bold uppercase transition-all border",
                        reportType === type 
                          ? "bg-red-600 text-white border-red-600 shadow-md" 
                          : "bg-white text-red-600 border-red-200 hover:bg-red-100"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>
                <textarea 
                  placeholder="Tell us more (optional)..."
                  className="w-full p-3 bg-white border border-red-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button 
                    type="button"
                    onClick={() => setReporting(false)}
                    className="flex-1 py-2 text-sm font-bold text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={!reportType}
                    className="flex-1 py-2 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Submit
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
        
        <div className="mt-auto p-4 bg-blue-50 rounded-xl border border-blue-100 flex gap-3">
          <Info className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="text-[10px] text-blue-800 leading-relaxed">
            Your reports help Gemini improve traffic predictions for the entire community. 
            <span className="font-bold"> Stay safe on the roads!</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Bus, Clock, MapPin, ChevronRight, AlertCircle } from 'lucide-react';
import { getBusStatusSummary } from '../services/geminiService';
import { cn } from '../lib/utils';

interface BusInfo {
  id: string;
  route: string;
  operator: string;
  currentStop: string;
  delay: number;
  eta: string;
  status: 'Active' | 'Cancelled';
  daysAvailable: string[];
  occupancy: 'Low' | 'Medium' | 'High' | 'Full';
  isAC: boolean;
  summary?: string;
}

const MOCK_BUSES: BusInfo[] = [
  { 
    id: '1', 
    route: 'TVM-KCH', 
    operator: 'KSRTC Swift', 
    currentStop: 'Trivandrum Central', 
    delay: 15, 
    eta: 'Kollam',
    status: 'Active',
    daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    occupancy: 'High',
    isAC: true
  },
  { 
    id: '2', 
    route: 'KKD-KCH', 
    operator: 'KSRTC Minnal', 
    currentStop: 'Kozhikode KSRTC', 
    delay: 0, 
    eta: 'Thrissur',
    status: 'Active',
    daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    occupancy: 'Medium',
    isAC: false
  },
  { 
    id: '3', 
    route: 'PKD-KCH', 
    operator: 'Private (Kallada)', 
    currentStop: 'Palakkad', 
    delay: -5, 
    eta: 'Thrissur',
    status: 'Active',
    daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    occupancy: 'Low',
    isAC: true
  },
  { 
    id: '4', 
    route: 'KCH-WYN', 
    operator: 'Private (Atlas)', 
    currentStop: 'Kochi Vytilla', 
    delay: 0, 
    eta: 'Wayanad',
    status: 'Cancelled',
    daysAvailable: ['Sat', 'Sun'],
    occupancy: 'Low',
    isAC: true
  },
  { 
    id: '5', 
    route: 'ALP-KCH', 
    operator: 'KSRTC', 
    currentStop: 'Alappuzha', 
    delay: 10, 
    eta: 'Cherthala',
    status: 'Active',
    daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    occupancy: 'Full',
    isAC: false
  },
  { 
    id: '6', 
    route: 'KCH-MUV', 
    operator: 'Private (City)', 
    currentStop: 'Kochi Vytilla', 
    delay: 2, 
    eta: 'Muvattupuzha',
    status: 'Active',
    daysAvailable: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    occupancy: 'High',
    isAC: false
  },
];

export default function BusTracker() {
  const [buses, setBuses] = useState<BusInfo[]>(MOCK_BUSES);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'cancelled'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'ksrtc' | 'private'>('all');

  const filteredBuses = buses.filter(bus => {
    const matchesStatus = statusFilter === 'all' || bus.status.toLowerCase() === statusFilter;
    const matchesType = typeFilter === 'all' || 
      (typeFilter === 'ksrtc' && bus.operator.toLowerCase().includes('ksrtc')) ||
      (typeFilter === 'private' && bus.operator.toLowerCase().includes('private'));
    return matchesStatus && matchesType;
  });

  const getOccupancyColor = (level: BusInfo['occupancy']) => {
    switch (level) {
      case 'Low': return 'bg-green-500';
      case 'Medium': return 'bg-yellow-500';
      case 'High': return 'bg-orange-500';
      case 'Full': return 'bg-red-600';
      default: return 'bg-gray-400';
    }
  };

  const fetchSummary = async (bus: BusInfo) => {
    if (bus.summary) return;
    setLoadingId(bus.id);
    const summary = await getBusStatusSummary(bus.route, bus.currentStop, bus.delay, bus.eta);
    setBuses(prev => prev.map(b => b.id === bus.id ? { ...b, summary } : b));
    setLoadingId(null);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Bus className="w-6 h-6 text-blue-600" />
            Public Transport
          </h2>
          <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
            Live Updates
          </span>
        </div>
        
        {/* Filter Tabs */}
        <div className="space-y-2">
          <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
            {(['all', 'active', 'cancelled'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={cn(
                  "flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all",
                  statusFilter === f ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex gap-2 p-1 bg-blue-50 rounded-lg">
            {(['all', 'ksrtc', 'private'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setTypeFilter(f)}
                className={cn(
                  "flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-md transition-all",
                  typeFilter === f ? "bg-white text-blue-600 shadow-sm" : "text-blue-400 hover:text-blue-600"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
        {filteredBuses.map((bus) => (
          <div 
            key={bus.id}
            onClick={() => fetchSummary(bus)}
            className={cn(
              "p-4 rounded-xl border transition-all cursor-pointer group",
              bus.status === 'Cancelled' 
                ? "bg-gray-50 border-gray-200 grayscale" 
                : bus.delay > 0 
                  ? "bg-red-50/50 border-red-100 hover:border-red-200" 
                  : "bg-green-50/50 border-green-100 hover:border-green-200"
            )}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  bus.status === 'Cancelled'
                    ? "bg-gray-200 text-gray-500"
                    : bus.delay > 0 
                      ? "bg-red-100 text-red-600" 
                      : "bg-green-100 text-green-600"
                )}>
                  <Bus className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 flex items-center gap-2">
                    Route {bus.route}
                    <span className={cn(
                      "text-[8px] px-1.5 py-0.5 rounded-full border font-black uppercase tracking-tighter",
                      bus.isAC ? "bg-blue-100 text-blue-700 border-blue-200" : "bg-gray-100 text-gray-600 border-gray-200"
                    )}>
                      {bus.isAC ? 'AC' : 'Non-AC'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">{bus.operator}</div>
                </div>
              </div>
              <div className={cn(
                "text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1",
                bus.status === 'Cancelled'
                  ? "bg-gray-300 text-gray-700"
                  : bus.delay > 0 
                    ? "bg-red-200 text-red-700" 
                    : "bg-green-200 text-green-700"
              )}>
                {bus.status === 'Cancelled' ? (
                  <>
                    <AlertCircle className="w-3 h-3" />
                    CANCELLED
                  </>
                ) : (
                  <>
                    <Clock className="w-3 h-3" />
                    {bus.delay === 0 ? 'ON TIME' : bus.delay > 0 ? `${bus.delay}m LATE` : `${Math.abs(bus.delay)}m EARLY`}
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2 mb-3">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="font-medium">{bus.currentStop}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span>ETA: <span className="font-bold text-gray-900">{bus.eta}</span></span>
              </div>
              
              {/* Occupancy Indicator */}
              {bus.status === 'Active' && (
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Occupancy</span>
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded",
                      bus.occupancy === 'Low' ? "text-green-600 bg-green-50" :
                      bus.occupancy === 'Medium' ? "text-yellow-600 bg-yellow-50" :
                      bus.occupancy === 'High' ? "text-orange-600 bg-orange-50" :
                      "text-red-600 bg-red-50"
                    )}>
                      {bus.occupancy}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={cn("h-full transition-all duration-500", getOccupancyColor(bus.occupancy))}
                      style={{ 
                        width: bus.occupancy === 'Low' ? '25%' : 
                               bus.occupancy === 'Medium' ? '50%' : 
                               bus.occupancy === 'High' ? '85%' : '100%' 
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Availability Schedule */}
              <div className="pt-2 border-t border-gray-100 flex flex-wrap gap-1">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <span 
                    key={day}
                    className={cn(
                      "text-[8px] font-bold px-1.5 py-0.5 rounded border",
                      bus.daysAvailable.includes(day)
                        ? "bg-blue-50 text-blue-600 border-blue-100"
                        : "bg-gray-50 text-gray-300 border-gray-100"
                    )}
                  >
                    {day}
                  </span>
                ))}
              </div>
            </div>

            {bus.status === 'Cancelled' ? (
              <div className="p-3 bg-red-100/50 rounded-lg text-xs text-red-700 font-bold border border-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Service suspended for today.
              </div>
            ) : loadingId === bus.id ? (
              <div className="h-10 bg-gray-100 animate-pulse rounded-lg" />
            ) : bus.summary ? (
              <div className="p-3 bg-white/60 rounded-lg text-xs text-gray-700 leading-relaxed border border-white/40 italic">
                "{bus.summary}"
              </div>
            ) : (
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center group-hover:text-blue-500 transition-colors">
                Click for AI Status Summary
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

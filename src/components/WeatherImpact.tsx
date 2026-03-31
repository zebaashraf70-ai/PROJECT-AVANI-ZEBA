import React from 'react';
import { CloudRain, Wind, Thermometer, AlertTriangle, Info, Train } from 'lucide-react';
import { cn } from '../lib/utils';

interface WeatherAlert {
  id: string;
  type: 'Rain' | 'Wind' | 'Heat';
  severity: 'Low' | 'Medium' | 'High';
  location: string;
  impact: string;
  advice: string;
}

const MOCK_ALERTS: WeatherAlert[] = [
  {
    id: '1',
    type: 'Rain',
    severity: 'High',
    location: 'Idukki & Wayanad',
    impact: 'Landslide risk in hilly areas. Traffic restricted on ghat roads.',
    advice: 'Avoid night travel. Check for road closures before starting.'
  },
  {
    id: '2',
    type: 'Wind',
    severity: 'Medium',
    location: 'Coastal Alappuzha',
    impact: 'High waves and strong winds. Ferry services suspended.',
    advice: 'Fishermen advised not to venture into sea. Use land transport.'
  },
  {
    id: '3',
    type: 'Heat',
    severity: 'Medium',
    location: 'Palakkad',
    impact: 'Extreme heat. Increased risk of vehicle overheating.',
    advice: 'Check coolant levels. Avoid travel during peak afternoon hours.'
  }
];

const RAILWAY_GATES = [
  { id: 'rg1', name: 'Aluva Gate', status: 'Closed', waitTime: '8m', nextOpen: '02:15 PM' },
  { id: 'rg2', name: 'Pachalam Gate', status: 'Open', waitTime: '0m', nextOpen: 'N/A' },
  { id: 'rg3', name: 'Kalamassery Gate', status: 'Closed', waitTime: '12m', nextOpen: '02:22 PM' },
];

export default function WeatherImpact() {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <CloudRain className="w-6 h-6 text-blue-500" />
          Weather & Rail
        </h2>
        <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 rounded-full border border-blue-100">
          <Thermometer className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-bold text-blue-700">28°C</span>
        </div>
      </div>

      <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
        {/* Weather Alerts */}
        {MOCK_ALERTS.map((alert) => (
          <div 
            key={alert.id}
            className={cn(
              "p-4 rounded-2xl border transition-all",
              alert.severity === 'High' ? "bg-red-50 border-red-100" : "bg-amber-50 border-amber-100"
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "p-2 rounded-xl",
                  alert.severity === 'High' ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                )}>
                  {alert.type === 'Rain' ? <CloudRain className="w-5 h-5" /> : <Wind className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{alert.type} Alert</div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{alert.location}</div>
                </div>
              </div>
              <div className={cn(
                "text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-tighter",
                alert.severity === 'High' ? "bg-red-600 text-white" : "bg-amber-500 text-white"
              )}>
                {alert.severity} Risk
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex gap-3 items-start">
                <AlertTriangle className={cn(
                  "w-4 h-4 mt-0.5 shrink-0",
                  alert.severity === 'High' ? "text-red-500" : "text-amber-500"
                )} />
                <p className="text-xs text-gray-700 font-medium leading-relaxed">
                  {alert.impact}
                </p>
              </div>
              
              <div className="p-3 bg-white/60 rounded-xl border border-white/40 flex gap-3 items-start">
                <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                <p className="text-[11px] text-gray-600 italic">
                  {alert.advice}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Railway Crossings */}
        <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Train className="w-5 h-5 text-gray-900" />
              <h3 className="text-sm font-black text-gray-900 uppercase tracking-tight">Railway Crossings</h3>
            </div>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Live Status</span>
          </div>
          
          <div className="space-y-3">
            {RAILWAY_GATES.map((gate) => (
              <div key={gate.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center",
                    gate.status === 'Closed' ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
                  )}>
                    {gate.status === 'Closed' ? <AlertTriangle className="w-4 h-4" /> : <Train className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">{gate.name}</div>
                    <div className="text-[10px] text-gray-500">Wait: <span className="font-bold">{gate.waitTime}</span></div>
                  </div>
                </div>
                <div className={cn(
                  "text-[10px] font-black px-2 py-1 rounded-md uppercase",
                  gate.status === 'Closed' ? "bg-red-600 text-white" : "bg-green-600 text-white"
                )}>
                  {gate.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottleneck Summary */}
        <div className="mt-4 p-5 bg-gray-900 rounded-3xl text-white shadow-xl">
          <div className="text-[10px] font-bold text-blue-400 uppercase tracking-[0.2em] mb-2">Traffic Bottlenecks</div>
          <h3 className="text-lg font-black mb-4 leading-tight">Current Critical Points</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-sm font-bold">Vytilla Flyover</div>
                <div className="text-[10px] text-gray-400">Structural Bottleneck</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-red-400">+18m</div>
                <div className="text-[10px] text-gray-500">Delay</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <div className="text-sm font-bold">Edappally Signal</div>
                <div className="text-[10px] text-gray-400">High Volume Flow</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-black text-amber-400">+12m</div>
                <div className="text-[10px] text-gray-500">Delay</div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-3 bg-white/5 rounded-2xl border border-white/10 text-[10px] text-gray-400 leading-relaxed">
            <span className="text-blue-400 font-bold">AI Insight:</span> Weather conditions are currently exacerbating the Vytilla bottleneck due to drainage issues on the service road.
          </div>
        </div>
      </div>
    </div>
  );
}

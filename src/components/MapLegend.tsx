import React from 'react';
import { 
  Car, AlertTriangle, Construction, Train, Bus, Fuel, 
  Hotel, Utensils, Wrench, Zap, Hospital, Camera, Octagon, Info
} from 'lucide-react';

const LEGEND_ITEMS = [
  { icon: <div className="text-lg">🚗</div>, label: 'Congestion Hotspot', description: 'Real-time heavy traffic areas' },
  { icon: <div className="text-lg">⚠️</div>, label: 'Accident Zone', description: 'Recent incidents or high-risk areas' },
  { icon: <div className="text-lg">🚧</div>, label: 'Closed Gate / Work', description: 'Railway gate closed or road construction' },
  { icon: <div className="text-lg">🛤️</div>, label: 'Open Railway Gate', description: 'Railway crossing is currently clear' },
  { icon: <div className="text-lg">🚌</div>, label: 'Transit Station', description: 'KSRTC or private bus terminals' },
  { icon: <div className="text-lg">⛽</div>, label: 'Petrol Pump', description: 'Fuel and gas stations' },
  { icon: <div className="text-lg">🏨</div>, label: 'Hotel', description: 'Lodging and accommodation' },
  { icon: <div className="text-lg">🍴</div>, label: 'Restaurant', description: 'Dining and food outlets' },
  { icon: <div className="text-lg">🔧</div>, label: 'Mechanic', description: 'Vehicle repair and service centers' },
  { icon: <div className="text-lg">⚡</div>, label: 'EV Charging', description: 'Electric vehicle charging points' },
  { icon: <div className="text-lg">🏥</div>, label: 'Healthcare', description: 'Hospitals and medical centers' },
  { icon: <div className="text-lg">📷</div>, label: 'AI Camera', description: 'Traffic monitoring and enforcement' },
  { icon: <div className="text-lg">🛑</div>, label: 'Critical Bottleneck', description: 'Major structural traffic choke points' },
  { icon: <div className="text-lg">🚕</div>, label: 'Auto Stand', description: 'Designated autorickshaw hubs' },
  { icon: <div className="text-lg">🚖</div>, label: 'Cab Point', description: 'Taxi and cab pickup locations' },
  { icon: <div className="text-lg">🔥</div>, label: 'Fire Station', description: 'Fire and Rescue services' },
  { icon: <div className="text-lg">👮‍♀️</div>, label: 'Pink Police', description: 'Women and children safety wing' },
];

export default function MapLegend() {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Info className="w-6 h-6 text-blue-600" />
          Map Legend
        </h2>
      </div>

      <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar">
        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 mb-4">
          <p className="text-[10px] text-blue-800 font-medium leading-relaxed">
            Icons on the map represent real-time data and infrastructure points across Kerala. 
            Click on markers for more details or AI-powered forecasts.
          </p>
          <div className="mt-2 pt-2 border-t border-blue-200 flex items-center gap-2 text-[9px] text-blue-600 font-bold uppercase tracking-tighter">
            <div className="px-1.5 py-0.5 bg-white rounded border border-blue-200">↑ ↓ ← →</div>
            Use arrow keys to pan the map
          </div>
        </div>

        {LEGEND_ITEMS.map((item, index) => (
          <div 
            key={index} 
            className="flex items-center gap-4 p-3 bg-white rounded-xl border border-gray-100 hover:border-blue-200 transition-colors group"
          >
            <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center group-hover:bg-blue-50 transition-colors">
              {item.icon}
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900">{item.label}</div>
              <div className="text-[10px] text-gray-500">{item.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

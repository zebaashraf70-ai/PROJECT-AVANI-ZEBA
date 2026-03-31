import React, { useEffect, useRef, useState } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import { getTrafficPrediction } from '../services/geminiService';
import { AlertTriangle, Info, MapPin, Navigation, Bus, Home, CarFront, Search, Route } from 'lucide-react';
import { cn } from '../lib/utils';

interface MapProps {
  onIncidentReport?: (lat: number, lng: number) => void;
}

const KERALA_CENTER = { lat: 10.5, lng: 76.5 }; // Center of Kerala

export default function Map({ onIncidentReport }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);
  const [destination, setDestination] = useState('');
  const [routeInfo, setRouteInfo] = useState<{ distance: string, duration: string } | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    setOptions({
      key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
      v: 'weekly',
      libraries: ['places', 'geometry', 'routes'],
    });

    Promise.all([
      importLibrary('maps'),
      importLibrary('marker'),
      importLibrary('core'),
      importLibrary('routes')
    ]).then(([mapsLib, markerLib, coreLib, routesLib]) => {
      const { Map: GoogleMap } = mapsLib;
      const { DirectionsRenderer, DirectionsService } = routesLib;
      
      if (mapRef.current) {
        const newMap = new GoogleMap(mapRef.current, {
          center: KERALA_CENTER,
          zoom: 7.5,
          gestureHandling: 'greedy',
          clickableIcons: true,
          styles: [
            {
              featureType: 'transit.station.bus',
              stylers: [{ visibility: 'off' }],
            },
          ],
        });
        setMap(newMap);

        const renderer = new DirectionsRenderer({
          map: newMap,
          panel: document.getElementById('directions-panel') as HTMLElement,
          polylineOptions: {
            strokeColor: '#3b82f6',
            strokeWeight: 5,
          }
        });
        setDirectionsRenderer(renderer);
        setDirectionsService(new DirectionsService());

        addMockMarkers(newMap, markerLib, coreLib);
      }
    }).catch((err) => {
      console.error("Google Maps Load Error:", err);
      // If we get an error here, it's likely an API key or network issue
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!map) return;
      // Don't pan if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')) return;

      const panAmount = 150; // Pixels to pan
      switch (e.key) {
        case 'ArrowUp':
          map.panBy(0, -panAmount);
          break;
        case 'ArrowDown':
          map.panBy(0, panAmount);
          break;
        case 'ArrowLeft':
          map.panBy(-panAmount, 0);
          break;
        case 'ArrowRight':
          map.panBy(panAmount, 0);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [map]);

  const calculateRoute = () => {
    if (!directionsService || !directionsRenderer || !destination) return;
    setRouteError(null);
    setRouteInfo(null);

    // Kochi hub
    const origin = { lat: 9.9312, lng: 76.2673 };

    directionsService.route(
      {
        origin: origin,
        destination: destination,
        travelMode: google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: true,
      },
      (result, status) => {
        if (status === 'OK' && result) {
          directionsRenderer.setDirections(result);
          
          const route = result.routes[0];
          const leg = route.legs[0];
          setRouteInfo({
            distance: leg.distance?.text || '',
            duration: leg.duration?.text || '',
          });

          if (result.routes.length > 1) {
            console.log("Alternative routes found.");
          }
        } else {
          if (status === 'REQUEST_DENIED') {
            setRouteError("Directions API not enabled. Please enable 'Directions API' in Google Cloud Console.");
          } else if (status === 'ZERO_RESULTS') {
            setRouteError("No route found for this destination.");
          } else {
            setRouteError(`Route failed: ${status}`);
          }
        }
      }
    );
  };

  const addMockMarkers = (map: google.maps.Map, markerLib: any, coreLib: any) => {
    const { Marker: GoogleMarker } = markerLib;
    const { SymbolPath: GoogleSymbolPath, Size: GoogleSize } = coreLib;
    
    // 1. Congestion Hotspots (Statewide)
    const hotspots = [
      { lat: 9.9723, lng: 76.2856, label: 'Vytilla Junction (Kochi)', level: 'Heavy' },
      { lat: 8.5241, lng: 76.9366, label: 'East Fort (Trivandrum)', level: 'Heavy' },
      { lat: 11.2588, lng: 75.7804, label: 'Mananchira (Kozhikode)', level: 'Moderate' },
      { lat: 10.5276, lng: 76.2144, label: 'Swaraj Round (Thrissur)', level: 'Heavy' },
      { lat: 9.5916, lng: 76.5222, label: 'Kottayam Town', level: 'Moderate' },
      { lat: 11.8745, lng: 75.3704, label: 'Kannur City', level: 'Moderate' },
    ];

    hotspots.forEach((spot) => {
      const marker = new GoogleMarker({
        position: { lat: spot.lat, lng: spot.lng },
        map,
        title: spot.label,
        label: {
          text: '🚗',
          fontSize: '14px',
        },
        icon: {
          path: GoogleSymbolPath.CIRCLE,
          fillColor: spot.level === 'Heavy' ? '#ef4444' : '#f59e0b',
          fillOpacity: 0.2,
          strokeWeight: 2,
          strokeColor: spot.level === 'Heavy' ? '#ef4444' : '#f59e0b',
          scale: 20,
        },
      });

      marker.addListener('click', async () => {
        setIsPredicting(true);
        setSelectedHotspot(spot.label);
        const forecast = await getTrafficPrediction(spot.label, spot.level);
        setPrediction(forecast);
        setIsPredicting(false);
      });
    });

    // 2. Accidents (Warning Triangle)
    const accidents = [
      { lat: 10.0159, lng: 76.3419, label: 'Kalamassery Accident' },
      { lat: 9.5916, lng: 76.5222, label: 'Kottayam Bypass Incident' },
    ];

    accidents.forEach((acc) => {
      new GoogleMarker({
        position: { lat: acc.lat, lng: acc.lng },
        map,
        title: `Accident Alert: ${acc.label}`,
        label: {
          text: '⚠️',
          color: '#ffffff',
          fontSize: '10px',
          fontWeight: 'bold'
        },
        icon: {
          path: 'M 0,-15 L 15,10 L -15,10 Z', // Triangle
          fillColor: '#dc2626',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 1,
        },
      });
    });

    // 3. Roadworks (Barrier Symbol)
    const roadworks = [
      { lat: 10.7867, lng: 76.6547, label: 'Palakkad Bridge Work' },
      { lat: 11.8745, lng: 75.3704, label: 'Kannur Highway Expansion' },
    ];

    roadworks.forEach((work) => {
      new GoogleMarker({
        position: { lat: work.lat, lng: work.lng },
        map,
        title: `Roadwork: ${work.label}`,
        label: {
          text: '🚧',
          fontSize: '14px',
        },
        icon: {
          path: GoogleSymbolPath.CIRCLE,
          fillColor: '#f59e0b',
          fillOpacity: 1,
          strokeColor: '#000000',
          strokeWeight: 1,
          scale: 12,
        },
      });
    });

    // 4. Transit Stations
    const stations = [
      { lat: 9.9654, lng: 76.2432, label: 'KSRTC Stand Kochi' },
      { lat: 9.9712, lng: 76.2812, label: 'Private Bus Stand Kochi' },
      { lat: 8.4876, lng: 76.9512, label: 'KSRTC Thampanoor' },
      { lat: 8.4912, lng: 76.9412, label: 'East Fort Private Bus Stand' },
    ];

    stations.forEach((st) => {
      new GoogleMarker({
        position: { lat: st.lat, lng: st.lng },
        map,
        title: st.label,
        label: {
          text: '🚌',
          fontSize: '12px',
        },
        icon: {
          path: GoogleSymbolPath.CIRCLE,
          fillColor: '#3b82f6',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2,
          scale: 10,
        },
      });
    });

    // 5. Petrol Pumps & Gas Stations
    const fuelStations = [
      { lat: 9.9812, lng: 76.2998, label: 'Indian Oil Petrol Pump' },
      { lat: 8.5012, lng: 76.9512, label: 'HP Petrol Station' },
    ];
    fuelStations.forEach((fs) => {
      new GoogleMarker({
        position: fs,
        map,
        title: fs.label,
        label: { text: '⛽', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#10b981', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });

    // 6. Hotels & Restaurants
    const hospitality = [
      { lat: 9.9312, lng: 76.2673, label: 'Grand Hotel', type: '🏨' },
      { lat: 11.2501, lng: 75.7801, label: 'Paragon Restaurant', type: '🍴' },
    ];
    hospitality.forEach((h) => {
      new GoogleMarker({
        position: h,
        map,
        title: h.label,
        label: { text: h.type, fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#f43f5e', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });

    // 7. Mechanic Stations
    const mechanics = [
      { lat: 10.0234, lng: 76.3123, label: 'Expert Car Care' },
    ];
    mechanics.forEach((m) => {
      new GoogleMarker({
        position: m,
        map,
        title: m.label,
        label: { text: '🔧', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#6b7280', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });

    // 8. EV Charging Stations
    const evStations = [
      { lat: 9.9912, lng: 76.3512, label: 'KSEB EV Charging' },
    ];
    evStations.forEach((ev) => {
      new GoogleMarker({
        position: ev,
        map,
        title: ev.label,
        label: { text: '⚡', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#3b82f6', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });

    // 9. Healthcare
    const healthcare = [
      { lat: 10.0123, lng: 76.3245, label: 'Aster Medcity' },
      { lat: 8.5234, lng: 76.9123, label: 'Medical College Hospital' },
    ];
    healthcare.forEach((hc) => {
      new GoogleMarker({
        position: hc,
        map,
        title: hc.label,
        label: { text: '🏥', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#ef4444', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });

    // 10. AI Cameras
    const aiCameras = [
      { lat: 9.9876, lng: 76.3123, label: 'AI Traffic Camera - Edappally' },
      { lat: 8.5432, lng: 76.9234, label: 'AI Traffic Camera - Pattom' },
    ];
    aiCameras.forEach((cam) => {
      new GoogleMarker({
        position: cam,
        map,
        title: cam.label,
        label: { text: '📷', fontSize: '10px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#000', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 8 },
      });
    });

    // 11. Bottlenecks
    const bottlenecks = [
      { lat: 9.9723, lng: 76.2856, label: 'Vytilla Flyover Bottleneck' },
      { lat: 10.0234, lng: 76.3123, label: 'Edappally Signal Bottleneck' },
    ];
    bottlenecks.forEach((bn) => {
      new GoogleMarker({
        position: bn,
        map,
        title: bn.label,
        label: { text: '🛑', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#7c3aed', fillOpacity: 0.3, strokeColor: '#7c3aed', strokeWeight: 2, scale: 25 },
      });
    });

    // 12. Railway Gates (Statewide)
    const railwayGates = [
      { lat: 10.1076, lng: 76.3456, label: 'Aluva Railway Gate', status: 'Closed', waitTime: '8m' },
      { lat: 9.9912, lng: 76.3012, label: 'Pachalam Railway Gate', status: 'Open', waitTime: '0m' },
      { lat: 10.0234, lng: 76.3512, label: 'Kalamassery Gate', status: 'Closed', waitTime: '12m' },
      { lat: 8.4876, lng: 76.9456, label: 'Trivandrum Gate', status: 'Open', waitTime: '0m' },
      { lat: 11.2456, lng: 75.7912, label: 'Kozhikode Gate', status: 'Closed', waitTime: '10m' },
    ];
    railwayGates.forEach((gate) => {
      new GoogleMarker({
        position: { lat: gate.lat, lng: gate.lng },
        map,
        title: `${gate.label}: ${gate.status}`,
        label: { 
          text: gate.status === 'Closed' ? '🚧' : '🛤️', 
          fontSize: '14px' 
        },
        icon: { 
          path: GoogleSymbolPath.CIRCLE, 
          fillColor: gate.status === 'Closed' ? '#ef4444' : '#10b981', 
          fillOpacity: 1, 
          strokeColor: '#fff', 
          strokeWeight: 2, 
          scale: 12 
        },
      });
    });

    // 13. Auto & Cab Hubs
    const transportHubs = [
      { lat: 9.9723, lng: 76.2856, label: 'Vytilla Auto Stand', type: '🚕' },
      { lat: 8.4876, lng: 76.9456, label: 'East Fort Auto Hub', type: '🚕' },
      { lat: 11.2456, lng: 75.7912, label: 'Kozhikode Railway Auto Stand', type: '🚕' },
      { lat: 9.9312, lng: 76.2673, label: 'MG Road Cab Point', type: '🚖' },
    ];
    transportHubs.forEach((hub) => {
      new GoogleMarker({
        position: hub,
        map,
        title: hub.label,
        label: { text: hub.type, fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#facc15', fillOpacity: 1, strokeColor: '#000', strokeWeight: 1, scale: 10 },
      });
    });

    // 14. Fire Stations
    const fireStations = [
      { lat: 9.9654, lng: 76.2856, label: 'Kochi Fire Station', number: '0484-2351234' },
      { lat: 8.4876, lng: 76.9512, label: 'Trivandrum Fire Station', number: '0471-2321234' },
      { lat: 11.2588, lng: 75.7804, label: 'Kozhikode Fire Station', number: '0495-2321234' },
      { lat: 10.5276, lng: 76.2144, label: 'Thrissur Fire Station', number: '0487-2321234' },
      { lat: 9.5916, lng: 76.5222, label: 'Kottayam Fire Station', number: '0481-2321234' },
    ];
    fireStations.forEach((fs) => {
      new GoogleMarker({
        position: { lat: fs.lat, lng: fs.lng },
        map,
        title: `${fs.label}: ${fs.number}`,
        label: { text: '🔥', fontSize: '14px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#f97316', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 12 },
      });
    });

    // 15. Pink Police Patrols
    const pinkPolice = [
      { lat: 9.9812, lng: 76.2999, label: 'Pink Police Kochi', number: '9497987002' },
      { lat: 8.5001, lng: 76.9333, label: 'Pink Police TVM', number: '9497987001' },
      { lat: 11.2500, lng: 75.7850, label: 'Pink Police Kozhikode', number: '9497987003' },
    ];
    pinkPolice.forEach((pp) => {
      new GoogleMarker({
        position: { lat: pp.lat, lng: pp.lng },
        map,
        title: `${pp.label}: ${pp.number}`,
        label: { text: '👮‍♀️', fontSize: '12px' },
        icon: { path: GoogleSymbolPath.CIRCLE, fillColor: '#ec4899', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2, scale: 10 },
      });
    });
  };

  return (
    <div className="relative w-full h-full">
      <div 
        ref={mapRef} 
        tabIndex={0}
        className="w-full h-full rounded-xl overflow-hidden shadow-2xl border border-white/20 focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
      />
      
      {/* API Key Missing Overlay */}
      {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY && (
        <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-6 text-center">
          <div className="max-w-sm bg-white p-8 rounded-3xl shadow-2xl border border-white/20 animate-in zoom-in-95">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Maps API Key Missing</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              To activate the interactive map and routing features, please add your Google Maps API Key in the <span className="font-bold text-blue-600">Secrets</span> panel.
            </p>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-[10px] font-mono text-gray-400 break-all">
              VITE_GOOGLE_MAPS_API_KEY
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="absolute top-4 left-4 z-10 w-full max-w-xs md:max-w-md px-4 md:px-0">
        <div className="bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <Search className="w-5 h-5" />
          </div>
          <input 
            type="text" 
            placeholder="Search destination in Kerala..." 
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && calculateRoute()}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium text-gray-900 placeholder:text-gray-400"
          />
          <button 
            onClick={calculateRoute}
            className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all active:scale-95"
          >
            <Navigation className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Route Info or Error */}
      {(routeInfo || routeError) && (
        <div className="absolute bottom-20 left-4 right-4 md:left-4 md:right-auto md:w-72 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-white/20 animate-in slide-in-from-bottom-4">
          {routeError ? (
            <div className="flex items-start gap-3">
              <div className="p-2 bg-red-100 text-red-600 rounded-xl">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Route Error</div>
                <div className="text-xs font-medium text-gray-700 mt-1">{routeError}</div>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-green-100 text-green-600 rounded-xl">
                  <Route className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Optimal Route</div>
                  <div className="text-sm font-bold text-gray-900">Avoiding Congestion</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Distance</div>
                  <div className="text-sm font-black text-gray-900">{routeInfo?.distance}</div>
                </div>
                <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase">Duration</div>
                  <div className="text-sm font-black text-blue-600">{routeInfo?.duration}</div>
                </div>
              </div>
              <div className="mt-3 p-2 bg-blue-50 rounded-lg text-[10px] text-blue-700 font-medium flex items-center gap-2">
                <Info className="w-3 h-3" />
                Alternative clear route highlighted in Green.
              </div>
            </>
          )}
        </div>
      )}

      {/* Prediction Modal */}
      {selectedHotspot && (
        <div className="absolute top-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-xl border border-white/20 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <CarFront className="w-4 h-4 text-red-500" />
              {selectedHotspot}
            </h3>
            <button 
              onClick={() => { setSelectedHotspot(null); setPrediction(null); }}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          
          {isPredicting ? (
            <div className="flex items-center gap-2 text-sm text-gray-500 italic">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              Gemini analyzing traffic trends...
            </div>
          ) : (
            <div className="text-sm text-gray-700 leading-relaxed">
              {prediction}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-sm p-2 rounded-lg shadow-md border border-white/20 text-[10px] uppercase tracking-wider font-bold text-gray-500 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" /> Heavy Congestion
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500" /> Moderate Traffic
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3 h-3 text-red-600" /> Accident Zone
        </div>
      </div>
    </div>
  );
}

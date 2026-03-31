/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Map from './components/Map';
import BusTracker from './components/BusTracker';
import EmergencyHub from './components/EmergencyHub';
import WeatherImpact from './components/WeatherImpact';
import MapLegend from './components/MapLegend';
import AIChatBot from './components/AIChatBot';
import { Navigation, Bus, Shield, Menu, X, Info, CloudRain, HelpCircle } from 'lucide-react';
import { cn } from './lib/utils';

type Tab = 'bus' | 'emergency' | 'weather' | 'legend';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('bus');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden font-sans relative">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200">
            <Navigation className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight">SMART <span className="text-blue-600">YATHRA</span></h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">making keralas yathra smart,safe and simple</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <nav className="flex items-center gap-4">
            <button className="text-sm font-bold text-blue-600 border-b-2 border-blue-600 pb-1">Dashboard</button>
            <button className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Route Planner</button>
            <button className="text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors">Analytics</button>
          </nav>
          <div className="h-8 w-px bg-gray-200" />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-bold text-gray-900">Kerala, India</div>
              <div className="text-[10px] text-green-600 font-bold">Live Status: All Districts Stable</div>
            </div>
            <div className="w-8 h-8 bg-gray-100 rounded-full border border-gray-200" />
          </div>
        </div>

        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
        >
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex relative overflow-hidden">
        {/* Map Area */}
        <div className={cn(
          "flex-1 relative transition-all duration-300 ease-in-out",
          isSidebarOpen ? "md:mr-96" : "mr-0"
        )}>
          <Map />
          
          {/* Floating Mobile Toggle */}
          {!isSidebarOpen && (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="absolute top-4 right-4 p-3 bg-white shadow-xl rounded-full text-blue-600 border border-gray-200 md:hidden animate-bounce"
            >
              <Info className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Sidebar */}
        <aside className={cn(
          "fixed md:absolute top-0 right-0 h-full w-full md:w-96 bg-white border-l border-gray-200 z-40 transition-transform duration-300 ease-in-out shadow-2xl md:shadow-none flex flex-col",
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        )}>
          {/* Sidebar Header / Tabs */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex p-1 bg-gray-100 rounded-xl">
              <button 
                onClick={() => setActiveTab('bus')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                  activeTab === 'bus' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <Bus className="w-4 h-4" />
                Bus
              </button>
              <button 
                onClick={() => setActiveTab('weather')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                  activeTab === 'weather' ? "bg-white text-blue-500 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <CloudRain className="w-4 h-4" />
                Weather
              </button>
              <button 
                onClick={() => setActiveTab('emergency')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                  activeTab === 'emergency' ? "bg-white text-red-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <Shield className="w-4 h-4" />
                Help
              </button>
              <button 
                onClick={() => setActiveTab('legend')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all",
                  activeTab === 'legend' ? "bg-white text-purple-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                )}
              >
                <HelpCircle className="w-4 h-4" />
                Legend
              </button>
            </div>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-hidden p-6">
            {activeTab === 'bus' && <BusTracker />}
            {activeTab === 'weather' && <WeatherImpact />}
            {activeTab === 'emergency' && <EmergencyHub />}
            {activeTab === 'legend' && <MapLegend />}
          </div>

          {/* Sidebar Footer */}
          <div className="p-6 bg-gray-50 border-t border-gray-100 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              <span>System Status</span>
              <span className="flex items-center gap-1 text-green-600">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse" />
                Operational
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              <span>Maps API</span>
              {import.meta.env.VITE_GOOGLE_MAPS_API_KEY ? (
                <span className="text-blue-600">Configured</span>
              ) : (
                <span className="text-amber-600">Missing Key</span>
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* AI Chat Bot */}
      <AIChatBot />

      {/* Global Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

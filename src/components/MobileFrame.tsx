import React, { useState, useEffect } from "react";
import { Battery, Wifi, Signal, Smartphone, Monitor } from "lucide-react";

interface MobileFrameProps {
  children: React.ReactNode;
  activeView: "mobile" | "web";
  onViewToggle: (view: "mobile" | "web") => void;
}

export default function MobileFrame({
  children,
  activeView,
  onViewToggle,
}: MobileFrameProps) {
  const [timeStr, setTimeStr] = useState("12:00 PM");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  if (activeView === "web") {
    return (
      <div className="w-full min-h-screen bg-slate-50 text-slate-800 font-sans">
        {/* Simple top info rail for switching back to simulation */}
        <div className="bg-emerald-900 text-white px-4 py-2 text-xs flex justify-between items-center shadow-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-mono font-semibold tracking-wider text-[10px]">MEDILINK WEB PORTAL ACTIVE</span>
          </div>
          <button
            onClick={() => onViewToggle("mobile")}
            className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded transition-colors text-white font-medium"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Switch to Mobile Simulator
          </button>
        </div>
        {children}
      </div>
    );
  }

  // Mobile Simulator View (Standard smartphone mockup container)
  return (
    <div className="min-h-screen w-full bg-slate-100 flex flex-col items-center justify-center py-6 px-4 sm:px-6">
      <div className="max-w-4xl w-full text-center mb-4 flex flex-col sm:flex-row justify-between items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">MediLink Mobile Mockup</h2>
          <p className="text-xs text-slate-500">Preview the clinical mobile application installable (PWA) on your phone</p>
        </div>
        <button
          onClick={() => onViewToggle("web")}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow transition-colors"
        >
          <Monitor className="w-3.5 h-3.5" />
          Switch to Desktop Web Dashboard
        </button>
      </div>

      {/* Realistic Bezel Device */}
      <div className="relative mx-auto w-[360px] h-[740px] bg-slate-950 rounded-[48px] shadow-2xl border-[10px] border-slate-900 flex flex-col overflow-hidden ring-12 ring-slate-900 select-none">
        {/* Dynamic Island / Notch */}
        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-slate-950 rounded-b-2xl z-50 flex items-center justify-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800"></span>
          <span className="w-4 h-1 bg-slate-900 rounded-full"></span>
        </div>

        {/* Mobile Status Bar */}
        <div className="bg-slate-900 text-white px-6 pt-3 pb-1.5 text-xs flex justify-between items-center font-semibold font-sans z-40">
          <span className="text-[11px] select-none text-slate-300">{timeStr}</span>
          <div className="flex items-center gap-1.5 text-slate-300">
            <Signal className="w-3 h-3" />
            <span className="text-[9px]">5G</span>
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4 text-emerald-400" />
          </div>
        </div>

        {/* Inner App Canvas */}
        <div className="flex-1 bg-white relative overflow-y-auto overflow-x-hidden flex flex-col">
          {children}
        </div>

        {/* Mobile Bottom Home Bar */}
        <div className="bg-slate-900 py-2.5 w-full flex justify-center items-center z-40 border-t border-slate-950">
          <span className="w-28 h-1.5 bg-slate-700 rounded-full hover:bg-slate-600 cursor-pointer transition-colors"></span>
        </div>
      </div>
    </div>
  );
}

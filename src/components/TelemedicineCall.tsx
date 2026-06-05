import React, { useState, useEffect, useRef } from "react";
import { Camera, Video, VideoOff, Mic, MicOff, PhoneOff, Stethoscope, Play, AlertCircle, Volume2, Shield } from "lucide-react";

interface TelemedicineCallProps {
  onBack?: () => void;
}

export default function TelemedicineCall({ onBack }: TelemedicineCallProps) {
  const [callState, setCallState] = useState<"idle" | "connecting" | "active" | "ended">("idle");
  const [videoAllowed, setVideoAllowed] = useState<boolean | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [duration, setDuration] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Awaiting call initiation...");
  const [doctorSubtitles, setDoctorSubtitles] = useState("");

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Doctor response script timeline
  const doctorScript = [
    { time: 3, text: "Hello Pasindu! I'm Prof. Namal Wijesinghe. I received your vitals packet." },
    { time: 10, text: "Your recent home blood pressure check shows 118 over 76. That is excellent." },
    { time: 18, text: "Are you feeling any scratchy throat, or is this just a routine check?" },
    { time: 26, text: "Got it. Make sure you finish the Amoxicillin routine prescribed on June 5th." },
    { time: 35, text: "Stay hydrated. Let me know if any allergic skin reactions persist!" },
    { time: 42, text: "Have a wonderful rest of your day, Pasindu!" },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callState === "active") {
      interval = setInterval(() => {
        setDuration((prev) => {
          const nextTime = prev + 1;
          // Find matching subtitle
          const scriptItem = doctorScript.find((item) => item.time === nextTime);
          if (scriptItem) {
            setDoctorSubtitles(scriptItem.text);
          } else if (nextTime % 15 === 0) {
            setDoctorSubtitles("I am reviewing your chart. Let me know if you notice anything else.");
          }
          return nextTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Request Camera Stream helper
  const acquireCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      streamRef.current = stream;
      setVideoAllowed(true);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Camera hardware access deferred or blocked:", err);
      setVideoAllowed(false);
    }
  };

  const handleStartCall = async () => {
    setCallState("connecting");
    setStatusMessage("Searching for nearest clinical oncologist or cardiologist on-call...");
    await acquireCamera();

    setTimeout(() => {
      setCallState("active");
      setDoctorSubtitles("Hello Pasindu! Welcome to MediLink video care. Connecting securely...");
    }, 3000);
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setCallState("ended");
    setDuration(0);
    setDoctorSubtitles("");
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const formatDuration = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white select-none">
      {/* Top Header info */}
      <div className="bg-slate-950 px-4 py-3 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-emerald-400" />
          <div>
            <h3 className="text-xs font-bold leading-tight">Telemedicine Video Consult</h3>
            <p className="text-[9px] text-slate-400">HIPAA Encrypted Portal</p>
          </div>
        </div>
        {callState === "active" && (
          <span className="bg-rose-600/90 text-white font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            LIVE: {formatDuration(duration)}
          </span>
        )}
      </div>

      {/* Main Video stage container */}
      <div className="flex-1 relative bg-slate-950 flex flex-col justify-center items-center overflow-hidden">
        {callState === "idle" && (
          <div className="p-6 text-center max-w-sm space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
              <Video className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-200">Connect to Prof. Namal Wijesinghe</h2>
              <p className="text-[11px] text-slate-400 mt-1">
                You will initialize a high-definition encrypted link. The system will optionally request microphone & camera permissions.
              </p>
            </div>
            <button
              onClick={handleStartCall}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Begin Diagnostic Consult
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-500">
              <Shield className="w-3 h-3 text-emerald-500/70" />
              <span>Full compliance protocols active</span>
            </div>
          </div>
        )}

        {callState === "connecting" && (
          <div className="text-center space-y-3">
            <div className="relative">
              <div className="w-14 h-14 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mx-auto"></div>
              <Stethoscope className="w-5 h-5 text-emerald-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-xs text-slate-300 font-semibold">{statusMessage}</p>
          </div>
        )}

        {callState === "active" && (
          <div className="w-full h-full relative flex flex-col justify-between">
            {/* Main Remote Feed: Simulated Doctor webcam */}
            <div className="absolute inset-0 bg-slate-950 flex justify-center items-center overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600"
                alt="Prof. Namal Wijesinghe on-screen consultation"
                className="w-full h-full object-cover brightness-95 opacity-80"
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] flex items-center gap-1.5 border border-slate-700/50">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Prof. Namal Wijesinghe, MBBS, MD</span>
              </div>
            </div>

            {/* Local Feed: Inside Picture-in-Picture Card */}
            <div className="absolute bottom-16 right-3 w-24 h-36 bg-slate-900 rounded-xl overflow-hidden border-2 border-slate-700/80 shadow-lg z-20">
              {videoAllowed && !videoOff ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="w-full h-full bg-slate-800 flex flex-col justify-center items-center text-slate-500">
                  <VideoOff className="w-5 h-5" />
                  <span className="text-[8px] mt-1">No Video</span>
                </div>
              )}
              <div className="absolute bottom-1 left-1.5 text-[8px] bg-slate-950/80 px-1 py-0.5 rounded text-slate-300">
                You
              </div>
            </div>

            {/* Simulated Live Subtitles */}
            {doctorSubtitles && (
              <div className="absolute bottom-4 left-4 right-4 bg-slate-950/90 backdrop-blur-sm p-2.5 rounded-xl border border-slate-800 text-center text-xs text-slate-100 font-medium tracking-wide z-10">
                <span className="text-emerald-400 font-semibold block text-[9px] uppercase tracking-wider mb-0.5">Prof. Namal</span>
                "{doctorSubtitles}"
              </div>
            )}
          </div>
        )}

        {callState === "ended" && (
          <div className="p-6 text-center max-w-sm space-y-4">
            <div className="w-14 h-14 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <PhoneOff className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-200">Consultation Completed</h2>
              <p className="text-[11px] text-slate-400 mt-1">
                Thank you for utilizing MediLink smart virtual consults. Your physician has synced notes into your records.
              </p>
            </div>
            <button
              onClick={() => setCallState("idle")}
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-xl text-xs font-semibold border border-slate-700 cursor-pointer"
            >
              Consult Again
            </button>
          </div>
        )}
      </div>

      {/* Control overlay toolbar at the bottom */}
      {callState === "active" && (
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-around items-center z-30">
          <button
            onClick={() => setMicMuted(!micMuted)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              micMuted ? "bg-amber-600 hover:bg-amber-700" : "bg-slate-800 hover:bg-slate-700"
            }`}
          >
            {micMuted ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-slate-300" />}
          </button>

          <button
            onClick={handleEndCall}
            className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <PhoneOff className="w-5 h-5 text-white" />
          </button>

          <button
            onClick={() => setVideoOff(!videoOff)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              videoOff ? "bg-amber-600 hover:bg-amber-700" : "bg-slate-800 hover:bg-slate-700"
            }`}
          >
            {videoOff ? <VideoOff className="w-4 h-4 text-white" /> : <Video className="w-4 h-4 text-slate-300" />}
          </button>
        </div>
      )}

      {onBack && callState === "idle" && (
        <div className="bg-slate-950 p-4 border-t border-slate-800">
          <button
            onClick={onBack}
            className="w-full bg-slate-850 text-slate-300 py-2 rounded-xl text-xs font-medium text-center hover:bg-slate-800 cursor-pointer"
          >
            Go Back
          </button>
        </div>
      )}
    </div>
  );
}

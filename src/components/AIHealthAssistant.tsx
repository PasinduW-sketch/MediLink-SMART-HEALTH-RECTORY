import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, Stethoscope, ArrowLeft, Bot, AlertTriangle, RefreshCw, Check, Info } from "lucide-react";

interface AIHealthAssistantProps {
  onBack?: () => void;
  compactMode?: boolean;
}

type ChatMessage = {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
};

// Helper to format simple markdown-like syntax down to JSX
function formatAdvisorMessage(text: string) {
  const lines = text.split("\n");
  return lines.map((line, idx) => {
    // Bold parsing: **some text**
    let formattedLine: React.ReactNode = line;
    const boldRegex = /\*\*(.*?)\*\//g; // standard regex fix for safety
    const parts = line.split(/\*\*(.*?)\*\*/g);
    if (parts.length > 1) {
      formattedLine = parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-emerald-850">
            {part}
          </strong>
        ) : (
          part
        )
      );
    }

    // Bullet points: - some point or * some point
    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      return (
        <li key={idx} className="ml-4 list-disc text-slate-700 text-xs py-0.5 leading-relaxed">
          {line.replace(/^([-*]\s*)/, "")}
        </li>
      );
    }

    // Section headings: ### Section Name
    if (line.trim().startsWith("###")) {
      return (
        <h4 key={idx} className="text-sm font-bold text-emerald-900 mt-3 mb-1.5 flex items-center gap-1.5">
          <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
          {line.replace(/^###\s*/, "")}
        </h4>
      );
    }

    // Standard paragraph
    if (line.trim() === "") {
      return <div key={idx} className="h-2"></div>;
    }

    return (
      <p key={idx} className="text-slate-700 text-xs py-0.5 leading-relaxed">
        {formattedLine}
      </p>
    );
  });
}

const STARTING_SUGGESTIONS = [
  "Check symptoms: I have a mild scratchy throat and congestion",
  "Ask about medications: When should I take Amoxicillin?",
  "Allergy Advice: Managing skin hives and rashes",
  "General wellness: Heart-healthy routine tips for 2026",
];

const BODY_PARTS_SYMPTOMS: Record<string, string[]> = {
  Head: ["Headache", "Dizziness", "Migraine", "Brain Fog", "Scratchy Throat", "Dry Cough"],
  Chest: ["Shortness of Breath", "Coughing", "Chest tightness", "Mild Congestion", "Palpitations"],
  Abdomen: ["Stomach Ache", "Nausea", "Bloating", "Indigestion", "Cramping"],
  Arms: ["Joint Stiffness", "Numbness", "Muscle Fatigue", "Tremor"],
  Legs: ["Muscle Cramp", "Swelling", "Leg Weakness", "Joint Pain", "Stiffness"]
};

export default function AIHealthAssistant({
  onBack,
  compactMode = false,
}: AIHealthAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-ai",
      sender: "ai",
      text: "Hello! I am your **MediLink Clinical AI Advisor**.\n\nPlease describe any symptoms you're feeling, or ask questions about medications, lifestyle habits, or wellness goals. I can analyze inputs and suggest appropriate clinic specialist coordinates.\n\n*Reminder: I am an educational health assistant. For primary clinical diagnosis, please consult our licensed medical doctors.*",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [assistantTab, setAssistantTab] = useState<"chat" | "symptomMap">("chat");
  
  // Visual body part mapping states
  const [selectedBodyPart, setSelectedBodyPart] = useState<string>("Head");
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, assistantTab]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsgId = `usr-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);
    setApiError(null);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with medical gateway.");
      }

      const data = await response.json();
      const aiResponse: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: data.reply || "No response received.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (err: any) {
      console.error(err);
      setApiError("Connection to Medical AI Engine failed. Using sandbox response instead.");
      // Fallback sandbox response to keep application unbreakable
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: "ai",
        text: `[Clinical Sandbox Route] Based on your query "${textToSend}":\n\n1. Please verify your internet connection.\n2. **Immediate Vitals check**: Ensure blood pressure and temperature match recommended bounds (e.g. 120/80 BP, 98.6°F temp).\n3. Consult MediLink GP specialists (**Dr. Ruwan Perera**) or Cardiology expert (**Prof. Namal Wijesinghe**) for professional secondary consultations.`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleSymptom = (symptom: string) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms((prev) => prev.filter((s) => s !== symptom));
    } else {
      setSelectedSymptoms((prev) => [...prev, symptom]);
    }
  };

  const handleConsultSelectedSymptoms = () => {
    if (selectedSymptoms.length === 0) return;
    
    // Group symptoms by selected body part for prompt context
    const promptText = `I have selected specific symptoms from the Visual Body Map:
Selected Body focus: ${selectedBodyPart}
Symptom details: ${selectedSymptoms.join(", ")}

Please analyze these symptoms and let me know typical causes, reassuring self-care protocols, and which Sri Lankan specialists to schedule a clinical consultation with.`;

    // Clear selected and switch tab
    setSelectedSymptoms([]);
    setAssistantTab("chat");
    handleSendMessage(promptText);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-emerald-800 text-white px-4 py-3 flex items-center gap-3 shadow-md border-b border-emerald-950">
        {onBack && (
          <button
            onClick={onBack}
            className="p-1 hover:bg-emerald-700/60 rounded-full transition-colors cursor-pointer text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <h1 className="text-sm font-bold tracking-tight">AI Health Assistant</h1>
          </div>
          <p className="text-[10px] text-emerald-100">MediLink Clinical AI Advisor</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="text-[9px] font-semibold text-emerald-200">GEMINI ACTIVE</span>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="bg-white border-b border-slate-200 p-1 flex">
        <button
          onClick={() => setAssistantTab("chat")}
          className={`flex-1 text-center py-2 text-xs font-bold transition-all rounded-lg cursor-pointer ${
            assistantTab === "chat"
              ? "bg-slate-100 text-emerald-800"
              : "text-slate-500 hover:text-slate-850 hover:bg-slate-50"
          }`}
        >
          💬 Chat Advisor
        </button>
        <button
          onClick={() => setAssistantTab("symptomMap")}
          className={`flex-1 text-center py-2 text-xs font-bold transition-all rounded-lg cursor-pointer ${
            assistantTab === "symptomMap"
              ? "bg-slate-100 text-emerald-800"
              : "text-slate-500 hover:text-slate-850 hover:bg-slate-50"
          }`}
        >
          🧍 Body Symptom Map
        </button>
      </div>

      {/* Tab Contents: Chat Advisor */}
      {assistantTab === "chat" ? (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 max-w-[85%] ${
                  msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                    msg.sender === "user" ? "bg-emerald-600 text-white" : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {msg.sender === "user" ? (
                    <span className="text-xs font-bold font-mono">P</span>
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                {/* Bubble */}
                <div className="flex flex-col">
                  <div
                    className={`rounded-2xl px-3 py-2 text-xs shadow-sm ${
                      msg.sender === "user"
                        ? "bg-emerald-600 text-white rounded-tr-none"
                        : "bg-white text-slate-800 border border-slate-200/85 rounded-tl-none whitespace-pre-wrap"
                    }`}
                  >
                    {msg.sender === "user" ? (
                      <p className="leading-relaxed">{msg.text}</p>
                    ) : (
                      <div className="space-y-1.5">{formatAdvisorMessage(msg.text)}</div>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.time}</span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2.5 max-w-[85%]">
                <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 border border-emerald-200 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <div className="bg-white border border-slate-200/85 rounded-2xl rounded-tl-none px-3.5 py-3 shadow-sm flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-600 animate-spin" />
                    <span className="text-xs text-slate-500 font-medium">AI advisor is reasoning clinical data...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Suggestion Starter Rails */}
            {messages.length === 1 && !isLoading && (
              <div className="space-y-2 pt-2">
                <h3 className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Suggested Questions</h3>
                <div className="grid grid-cols-1 gap-1.5">
                  {STARTING_SUGGESTIONS.map((s, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(s)}
                      className="w-full text-left bg-white hover:bg-slate-100 text-[11px] text-slate-700 px-3 py-2 rounded-xl border border-slate-200/80 shadow-xs transition-colors hover:border-emerald-200 font-medium cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {apiError && (
            <div className="bg-amber-50 text-amber-800 px-3 py-1.5 text-[10px] flex items-center gap-1.5 border-t border-amber-100 select-none">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}

          {/* Input Tray */}
          <div className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2">
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
              type="text"
              placeholder="Ask MediLink Advisor about symptoms..."
              className="flex-1 bg-slate-100 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs px-3 py-2 rounded-xl outline-hidden text-slate-800 placeholder:text-slate-400"
              disabled={isLoading}
            />
            <button
              onClick={() => handleSendMessage(inputValue)}
              className={`h-8 w-8 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                inputValue.trim()
                  ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
              disabled={isLoading}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </>
      ) : (
        /* Visual Symptom Map Tab Contents */
        <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl">
              <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">Guide</span>
              <p className="text-[10px] text-slate-700 mt-1.5 leading-relaxed">
                Step-1: Click any active anatomical sector on the body map card. <br/>
                Step-2: Check the symptoms you are experiencing. <br/>
                Step-3: Click Consult Gemini to pipe data into clinical context.
              </p>
            </div>

            {/* Interactive Body Frame schematic bento block */}
            <div className="grid grid-cols-5 gap-3.5 items-center bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
              
              {/* Left Column: Body part selection buttons */}
              <div className="col-span-2 space-y-1.5">
                <span className="text-[8px] font-black tracking-wider uppercase text-slate-400 block mb-1">Body Sector</span>
                {Object.keys(BODY_PARTS_SYMPTOMS).map((part) => (
                  <button
                    key={part}
                    onClick={() => {
                      setSelectedBodyPart(part);
                      setSelectedSymptoms([]); // reset current symptoms
                    }}
                    className={`w-full text-left py-2 px-2.5 rounded-xl text-xs font-extrabold transition-all border flex items-center justify-between cursor-pointer ${
                      selectedBodyPart === part
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                        : "bg-slate-50 border-slate-100 text-slate-650 hover:bg-slate-100"
                    }`}
                  >
                    <span>{part}</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${selectedBodyPart === part ? "bg-white" : "bg-slate-350"}`}></span>
                  </button>
                ))}
              </div>

              {/* Center Column: Symmetrical Body visual schematic drawing vector */}
              <div className="col-span-3 h-52 relative border-l border-slate-100 pl-3 flex justify-center">
                <svg className="w-full h-full max-w-[120px] text-slate-300" viewBox="0 0 100 200" xmlns="http://www.w3.org/2000/svg">
                  {/* Subtle shadows under feet */}
                  <ellipse cx="50" cy="192" rx="18" ry="4" fill="#e2e8f0" />
                  
                  {/* Human shape silhouette pathways with conditional glows */}
                  {/* Head */}
                  <g
                    onClick={() => { setSelectedBodyPart("Head"); setSelectedSymptoms([]); }}
                    className="cursor-pointer group"
                  >
                    <circle
                      cx="50"
                      cy="25"
                      r="13"
                      fill={selectedBodyPart === "Head" ? "#10b981" : "#cbd5e1"}
                      className="transition-colors duration-150"
                    />
                    {selectedBodyPart === "Head" && (
                      <circle cx="50" cy="25" r="17" fill="none" stroke="#10b981" strokeWidth="1.5" className="animate-ping" />
                    )}
                    <text x="50" y="27" textAnchor="middle" fill="#fff" className="text-[7px] font-extrabold select-none">H</text>
                  </g>

                  {/* Neck joiner */}
                  <rect x="47" y="36" width="6" height="8" fill="#e2e8f0" />

                  {/* Chest */}
                  <g
                    onClick={() => { setSelectedBodyPart("Chest"); setSelectedSymptoms([]); }}
                    className="cursor-pointer group"
                  >
                    <path
                      d="M 33 44 L 67 44 L 62 85 L 38 85 Z"
                      fill={selectedBodyPart === "Chest" ? "#10b981" : "#94a3b8"}
                      className="transition-all duration-150"
                    />
                    {selectedBodyPart === "Chest" && (
                      <path d="M 31 42 L 69 42 L 64 87 L 36 87 Z" fill="none" stroke="#10b981" strokeWidth="1" className="animate-pulse" />
                    )}
                    <text x="50" y="65" textAnchor="middle" fill="#fff" className="text-[8px] font-black select-none">C</text>
                  </g>

                  {/* Abdomen */}
                  <g
                    onClick={() => { setSelectedBodyPart("Abdomen"); setSelectedSymptoms([]); }}
                    className="cursor-pointer group"
                  >
                    <rect
                      x="38"
                      y="87"
                      width="24"
                      height="23"
                      rx="3"
                      fill={selectedBodyPart === "Abdomen" ? "#10b981" : "#cbd5e1"}
                      className="transition-colors duration-150"
                    />
                    <text x="50" y="101" textAnchor="middle" fill="#fff" className="text-[8px] font-black select-none">A</text>
                  </g>

                  {/* Left Arm & Right Arm */}
                  <g
                    onClick={() => { setSelectedBodyPart("Arms"); setSelectedSymptoms([]); }}
                    className="cursor-pointer group"
                  >
                    {/* Left Arm */}
                    <path
                      d="M 28 44 Q 15 80 20 110"
                      fill="none"
                      stroke={selectedBodyPart === "Arms" ? "#10b981" : "#94a3b8"}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                    {/* Right Arm */}
                    <path
                      d="M 72 44 Q 85 80 80 110"
                      fill="none"
                      stroke={selectedBodyPart === "Arms" ? "#10b981" : "#94a3b8"}
                      strokeWidth="6.5"
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Left Leg & Right Leg */}
                  <g
                    onClick={() => { setSelectedBodyPart("Legs"); setSelectedSymptoms([]); }}
                    className="cursor-pointer group"
                  >
                    {/* Left Leg */}
                    <path
                      d="M 42 112 L 38 185"
                      fill="none"
                      stroke={selectedBodyPart === "Legs" ? "#10b981" : "#94a3b8"}
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    {/* Right Leg */}
                    <path
                      d="M 58 112 L 62 185"
                      fill="none"
                      stroke={selectedBodyPart === "Legs" ? "#10b981" : "#94a3b8"}
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <text x="50" y="150" textAnchor="middle" fill="#fff" className="text-[7.5px] font-black select-none">L</text>
                  </g>
                </svg>

                {/* Animated Scanner Radar backdrop overlay */}
                <span className="absolute top-2 right-2 text-[8px] font-mono text-emerald-600 bg-emerald-50 px-1 border border-emerald-100 rounded leading-none select-none uppercase tracking-wider">
                  Select Hub Active
                </span>
              </div>

            </div>

            {/* Checklist of symptoms corresponding to body sector */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <span className="text-[9px] font-black uppercase text-slate-450 tracking-wider block">
                Describe {selectedBodyPart} Symptoms
              </span>

              <div className="grid grid-cols-2 gap-2">
                {BODY_PARTS_SYMPTOMS[selectedBodyPart].map((symptom) => {
                  const isChecked = selectedSymptoms.includes(symptom);
                  return (
                    <div
                      key={symptom}
                      onClick={() => handleToggleSymptom(symptom)}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border transition-all cursor-pointer ${
                        isChecked
                          ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-semibold"
                          : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <div
                        className={`w-4.5 h-4.5 rounded flex items-center justify-center transition-colors border shrink-0 ${
                          isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-300"
                        }`}
                      >
                        <Check className={`w-3 h-3 ${isChecked ? "block" : "hidden"}`} />
                      </div>
                      <span className="text-xs truncate">{symptom}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-250/50 pt-5 mt-5 space-y-2">
            <button
              onClick={handleConsultSelectedSymptoms}
              disabled={selectedSymptoms.length === 0}
              className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${
                selectedSymptoms.length > 0
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white hover:scale-[1.01]"
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Consult Gemini on Selected Symptoms ({selectedSymptoms.length})
            </button>
            <p className="text-[9px] text-slate-400 text-center">
              The selected symptoms will be structured and passed instantly to the secure clinical model gateway.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Flame,
  ShieldCheck,
  RotateCcw,
  Play,
  Pause,
  Clock,
  CheckCircle2,
  Trash2,
  Send,
  AlertCircle,
  Copy,
  Check,
  Volume2,
  ListTodo,
  Bot,
  Heart,
  HelpCircle,
  TrendingDown,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  User,
  Activity,
  Maximize2
} from "lucide-react";
import { CrisisTemplate, SurvivalBlueprint, PrioritizedTask, ChatMessage } from "./types";
import { CRISIS_TEMPLATES } from "./data/templates";
import PomodoroTimer from "./components/PomodoroTimer";
import CrisisTemplatesBlock from "./components/CrisisTemplatesBlock";

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"blueprint" | "triage" | "buddy" | "drafter">("blueprint");

  // Core User Information
  const [userName, setUserName] = useState("Ishan");
  const [userContext, setUserContext] = useState<"student" | "professional" | "entrepreneur" | "general">("student");

  // --- Breath Anchor State ---
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Hold Empty">("Inhale");
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [isBreathingActive, setIsBreathingActive] = useState(true);

  // --- Survival Blueprint States ---
  const [selectedTemplate, setSelectedTemplate] = useState<CrisisTemplate | null>(CRISIS_TEMPLATES[0]);
  const [customCrisisTitle, setCustomCrisisTitle] = useState("");
  const [customCrisisDetails, setCustomCrisisDetails] = useState("");
  const [availableTimeHours, setAvailableTimeHours] = useState(4);
  const [isGeneratingBlueprint, setIsGeneratingBlueprint] = useState(false);
  const [blueprint, setBlueprint] = useState<SurvivalBlueprint | null>(null);
  const [blueprintError, setBlueprintError] = useState<string | null>(null);

  // --- Mind Dump Triage States ---
  const [rawTasksDump, setRawTasksDump] = useState(
    "1. Need to complete 5 slides for morning pitch.\n2. Buy food before supermarket closes.\n3. Pay phone bill of 400 INR before penalty.\n4. Complete database configuration task.\n5. Answer client email on delays."
  );
  const [isTriaging, setIsTriaging] = useState(false);
  const [prioritizedTasks, setPrioritizedTasks] = useState<PrioritizedTask[]>([]);
  const [triageAdvice, setTriageAdvice] = useState<string>("");
  const [triageError, setTriageError] = useState<string | null>(null);

  // --- Saviour Buddy Chat States ---
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      role: "model",
      content: "Hello Ishan. I am here for you. Whether you are panicking about an exam, facing a tight client deadline, or just feeling completely frozen and overwhelmed—let's tackle it. Tell me what's going on, or take a deep breath with our breathing circle above.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // --- Emergency Drafter States ---
  const [drafterType, setDrafterType] = useState<"extension" | "absence" | "apology">("extension");
  const [recipientName, setRecipientName] = useState("Professor Sharma");
  const [taskName, setTaskName] = useState("Advanced Machine Learning Assignment");
  const [timeNeeded, setTimeNeeded] = useState("24 hours");
  const [customReason, setCustomReason] = useState("unexpected health complication / technical issues");
  const [draftedCopy, setDraftedCopy] = useState("");
  const [isCopying, setIsCopying] = useState(false);

  // --- Heart Rate & Calm Simulator Stats ---
  const [calmIndex, setCalmIndex] = useState(68);
  const [tasksSavedCount, setTasksSavedCount] = useState(4);

  // Box Breathing Loop (4s Inhale, 4s Hold, 4s Exhale, 4s Hold)
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isBreathingActive) {
      interval = setInterval(() => {
        setBreathSeconds((prev) => {
          if (prev <= 1) {
            // Cycle phase
            setBreathPhase((currentPhase) => {
              switch (currentPhase) {
                case "Inhale":
                  setCalmIndex(c => Math.min(c + 2, 98));
                  return "Hold";
                case "Hold":
                  return "Exhale";
                case "Exhale":
                  setCalmIndex(c => Math.min(c + 1, 98));
                  return "Hold Empty";
                case "Hold Empty":
                  return "Inhale";
                default:
                  return "Inhale";
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBreathingActive]);

  // Scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Pre-load a default drafted copy
  useEffect(() => {
    generateEmergencyDraft();
  }, [drafterType, recipientName, taskName, timeNeeded, customReason]);

  // Handle Scenario Template click
  const selectTemplateHandler = (tpl: CrisisTemplate) => {
    setSelectedTemplate(tpl);
    setCustomCrisisTitle(tpl.title);
    setCustomCrisisDetails(tpl.promptTemplate);
    setAvailableTimeHours(tpl.defaultTimeHours);
    setUserContext(tpl.context);
  };

  // 1. Survival Blueprint Creator
  const handleGenerateBlueprint = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingBlueprint(true);
    setBlueprintError(null);
    setBlueprint(null);

    const title = customCrisisTitle || selectedTemplate?.title || "My Panic Situation";
    const details = customCrisisDetails || selectedTemplate?.promptTemplate || "Unstructured panic.";

    try {
      const res = await fetch("/api/survival-blueprint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crisisTitle: title,
          crisisDetails: details,
          templateId: selectedTemplate?.id || "custom",
          timeAvailableHours: availableTimeHours,
          currentContext: userContext
        })
      });

      if (!res.ok) {
        throw new Error("The emergency server encountered an error. Please verify your Gemini API key.");
      }

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setBlueprint(data);
      setCalmIndex(c => Math.min(c + 15, 95));
      // Log interaction in chat too
      setChatMessages(prev => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: "model",
          content: `🚨 **Blueprint Active**: I've processed your situation *"${title}"* and created a highly structured, battle-tested chronological blueprint. Check the steps below and follow the Pomodoro focus clock!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setBlueprintError(err.message || "Something went wrong.");
    } finally {
      setIsGeneratingBlueprint(false);
    }
  };

  // Toggle checklist item in blueprint
  const toggleStepCompleted = (index: number) => {
    if (!blueprint) return;
    const updatedSteps = [...blueprint.survivalSteps];
    updatedSteps[index].completed = !updatedSteps[index].completed;
    setBlueprint({
      ...blueprint,
      survivalSteps: updatedSteps
    });
    
    // Increment stats
    if (updatedSteps[index].completed) {
      setTasksSavedCount(s => s + 1);
      setCalmIndex(c => Math.min(c + 4, 100));
    } else {
      setTasksSavedCount(s => Math.max(0, s - 1));
      setCalmIndex(c => Math.max(40, c - 4));
    }
  };

  // 2. Chaotic Mind Dump Priority Triager
  const handleTriageTasks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawTasksDump.trim()) return;

    setIsTriaging(true);
    setTriageError(null);

    try {
      const res = await fetch("/api/prioritize-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawTasksText: rawTasksDump,
          context: userContext
        })
      });

      if (!res.ok) {
        throw new Error("Could not prioritize. Check server logs or your Gemini key.");
      }

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      // Add IDs to parsed tasks for front-end control
      const formattedTasks = (data.prioritizedTasks || []).map((t: any, idx: number) => ({
        ...t,
        id: `triage-task-${idx}-${Date.now()}`,
        completed: false
      }));

      setPrioritizedTasks(formattedTasks);
      setTriageAdvice(data.companionAdvice || "Here are your streamlined action steps.");
      setCalmIndex(c => Math.min(c + 12, 92));
    } catch (err: any) {
      console.error(err);
      setTriageError(err.message || "Failed to sort tasks.");
    } finally {
      setIsTriaging(false);
    }
  };

  const toggleTriageTaskCompleted = (taskId: string) => {
    setPrioritizedTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextState = !t.completed;
        if (nextState) {
          setTasksSavedCount(s => s + 1);
          setCalmIndex(c => Math.min(c + 5, 99));
        } else {
          setTasksSavedCount(s => Math.max(0, s - 1));
        }
        return { ...t, completed: nextState };
      }
      return t;
    }));
  };

  // 3. Saviour Buddy Chat Send
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput("");

    const newMessages: ChatMessage[] = [
      ...chatMessages,
      {
        id: `user-${Date.now()}`,
        role: "user",
        content: userMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    setChatMessages(newMessages);
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat-buddy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!res.ok) {
        throw new Error("Failed to get response from chat partner.");
      }

      const data = await res.json();
      setChatMessages(prev => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: "model",
          content: data.reply || "I am right here with you. Take another deep breath.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setCalmIndex(c => Math.min(c + 4, 95));
    } catch (err: any) {
      console.error(err);
      setChatMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          content: "I'm having a small connection delay, but I am still here. Keep breathing in for 4 seconds, and out for 4 seconds. Let's regain control together.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // 4. Emergency Drafter Copier Utility
  const generateEmergencyDraft = () => {
    if (drafterType === "extension") {
      setDraftedCopy(
        `Subject: Extension Request / Schedule Sync - ${taskName}\n\nDear ${recipientName},\n\nI hope you are having a productive week. \n\nI am writing to sincerely request a brief extension of ${timeNeeded} on the upcoming deadline for the "${taskName}". Due to some unexpected ${customReason}, I am slightly behind on completing the final polished documentation to the standard I always aim for.\n\nI am fully committed to delivering high-quality work and want to make sure no corners are cut. If granted, I will have the complete deliverable sent directly to you by tomorrow. \n\nThank you very much for your understanding and flexibility.\n\nWarm regards,\n${userName}`
      );
    } else if (drafterType === "absence") {
      setDraftedCopy(
        `Subject: Sincere Apology & Meeting Sync Assistance\n\nDear ${recipientName},\n\nPlease accept my sincere apologies, but due to an urgent and unexpected conflict (${customReason}), I am unfortunately unable to attend our scheduled discussion today regarding "${taskName}".\n\nI understand how important this meeting is. If the session is being recorded, I will review the video as soon as it's available. Alternatively, I've asked a colleague to share key takeaways, and I'll follow up on all actionable items immediately.\n\nIf required, I am happy to reschedule at your earliest convenience to sync up on my pending updates.\n\nThank you for your patience and support.\n\nBest regards,\n${userName}`
      );
    } else {
      setDraftedCopy(
        `Subject: Urgent Update: Delay Notification & Recovery Plan\n\nDear ${recipientName},\n\nI want to provide an honest and immediate status update regarding the "${taskName}". \n\nUnfortunately, we have encountered some unexpected bottlenecks related to ${customReason}. Consequently, the final delivery will be delayed by approximately ${timeNeeded}.\n\nTo ensure we recover quickly, I have already prioritized the core functionalities and am fast-tracking the remaining aspects. I take full responsibility for the delay and am doing everything possible to minimize the impact on your workflow.\n\nI will keep you updated with progress reports every few hours. Thank you for your continued trust and understanding.\n\nSincerely,\n${userName}`
      );
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(draftedCopy);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* HEADER BANNER */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-600/10">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              The Last-Minute Life Saver <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-200">Hackathon Edition</span>
            </h1>
            <p className="text-xs text-slate-500">
              Calm, supportive AI companion to salvage deadlines and turn chaos into focused progress.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Quick Context Picker */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <span className="text-[10px] font-semibold text-slate-500 px-2 uppercase">Role:</span>
            {(["student", "professional", "entrepreneur"] as const).map((ctx) => (
              <button
                key={ctx}
                id={`btn-role-${ctx}`}
                onClick={() => setUserContext(ctx)}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-all capitalize ${
                  userContext === ctx
                    ? "bg-white text-indigo-950 shadow-sm font-semibold"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {ctx}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold border border-indigo-200">
              {userName.substring(0, 2).toUpperCase()}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-slate-800">Hi, {userName}!</div>
              <div className="text-[10px] text-slate-400">Emergency Shield On</div>
            </div>
          </div>
        </div>
      </header>

      {/* EMERGENCY BREATHING ANCHOR (De-escalation Banner) */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-950 text-white py-5 px-6 relative overflow-hidden shadow-inner border-b border-indigo-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(99,102,241,0.15),transparent)] pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {/* Animated breathing visualizer */}
            <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
              <div 
                className={`absolute inset-0 rounded-full bg-indigo-500/30 transition-all duration-1000 ${
                  breathPhase === "Inhale" 
                    ? "scale-110 opacity-70 bg-indigo-400/40" 
                    : breathPhase === "Hold"
                      ? "scale-115 opacity-90 bg-violet-400/50"
                      : breathPhase === "Exhale"
                        ? "scale-95 opacity-50 bg-amber-400/30"
                        : "scale-90 opacity-40 bg-teal-400/20"
                }`}
              ></div>
              <div className="w-10 h-10 rounded-full bg-slate-900 border border-indigo-400/40 flex items-center justify-center z-10 shadow-lg">
                <span className="text-xs font-mono font-bold text-indigo-200">{breathSeconds}s</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-mono tracking-widest text-indigo-400 uppercase font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Physiological Breathing Anchor
              </div>
              <h2 className="text-lg font-display font-medium text-white tracking-tight mt-0.5">
                Phase: <span className="text-indigo-300 font-bold underline decoration-indigo-500">{breathPhase}</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-lg mt-0.5">
                {breathPhase === "Inhale" && "Gently breathe deep down to your stomach. Expand your chest."}
                {breathPhase === "Hold" && "Suspend the air. Feel the silent calm filling your head."}
                {breathPhase === "Exhale" && "Sigh it out smoothly through your mouth. Drop your shoulders."}
                {breathPhase === "Hold Empty" && "Wait patiently. Your nervous system is recalibrating."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="text-center bg-slate-900/60 border border-white/5 rounded-2xl px-4 py-2 min-w-28">
              <div className="text-2xl font-mono font-bold text-emerald-400">{calmIndex}%</div>
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Calmness Level</div>
            </div>
            
            <div className="text-center bg-slate-900/60 border border-white/5 rounded-2xl px-4 py-2 min-w-28">
              <div className="text-2xl font-mono font-bold text-amber-400">{tasksSavedCount}</div>
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Items Salvaged</div>
            </div>

            <button
              id="btn-toggle-breathing"
              onClick={() => setIsBreathingActive(!isBreathingActive)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md transition-all flex items-center gap-2"
            >
              {isBreathingActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isBreathingActive ? "Pause Anchor" : "Resume Anchor"}
            </button>
          </div>
        </div>
      </section>

      {/* MAIN LAYOUT */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR NAVIGATION / CONTROLS */}
        <aside className="lg:col-span-3 flex flex-col gap-5">
          
          {/* Main Action Selection */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest mb-4">
              Crisis Action Center
            </h3>
            <nav className="space-y-2">
              <button
                id="tab-btn-blueprint"
                onClick={() => setActiveTab("blueprint")}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "blueprint"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Flame className="w-4.5 h-4.5" /> Emergency Blueprint
                </span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>

              <button
                id="tab-btn-triage"
                onClick={() => setActiveTab("triage")}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "triage"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ListTodo className="w-4.5 h-4.5" /> Mind-Dump Triager
                </span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>

              <button
                id="tab-btn-buddy"
                onClick={() => setActiveTab("buddy")}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "buddy"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Bot className="w-4.5 h-4.5" /> Saviour Buddy Chat
                </span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>

              <button
                id="tab-btn-drafter"
                onClick={() => setActiveTab("drafter")}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                  activeTab === "drafter"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4.5 h-4.5" /> Extension Drafter
                </span>
                <ChevronRight className="w-4 h-4 opacity-70" />
              </button>
            </nav>
          </div>

          {/* INTEGRATED POMODORO TIMER AND WEB AUDIO SOUNDS */}
          <PomodoroTimer 
            initialWorkMinutes={blueprint ? blueprint.recommendedPomodoro.workDurationMinutes : 25}
            initialBreakMinutes={blueprint ? blueprint.recommendedPomodoro.breakDurationMinutes : 5}
          />

          {/* QUICK PROACTIVE INTUITIVE BANNER */}
          <div className="bg-gradient-to-br from-indigo-50 to-slate-100 border border-indigo-100/60 p-5 rounded-2xl relative overflow-hidden">
            <div className="absolute right-0 bottom-0 w-24 h-24 bg-indigo-400/10 rounded-full filter blur-xl pointer-events-none"></div>
            <h4 className="text-xs font-mono font-bold text-indigo-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Proactive Insight
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Feeling frozen? Procrastination is often a subconscious response to negative emotions, not laziness. Choose a template or talk to Saviour Buddy to unlock the paralysis state.
            </p>
          </div>

        </aside>

        {/* MAIN INTERACTIVE WORKSPACE */}
        <main className="lg:col-span-9 flex flex-col gap-6">

          {/* TAB 1: EMERGENCY ROADMAP & TEMPLATES */}
          {activeTab === "blueprint" && (
            <div className="space-y-6">
              
              {/* CRISIS TEMPLATES PRE-LOAD */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <CrisisTemplatesBlock 
                  onSelectTemplate={selectTemplateHandler} 
                  selectedTemplateId={selectedTemplate?.id}
                />
              </div>

              {/* SURVIVAL BLUEPRINT CONTROLS */}
              <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <h3 className="text-base font-display font-semibold text-slate-800 mb-2 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-indigo-600" /> Construct Your Real-Time Survival Blueprint
                </h3>
                <p className="text-xs text-slate-500 mb-5">
                  Customize the parameters below to draft an optimized sequence directly via Gemini 3.5.
                </p>

                <form onSubmit={handleGenerateBlueprint} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Crisis Name / Event Title
                      </label>
                      <input
                        id="input-crisis-title"
                        type="text"
                        value={customCrisisTitle}
                        onChange={(e) => setCustomCrisisTitle(e.target.value)}
                        placeholder="e.g., Unprepared presentation to VCs, Python assignment"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Panic Level & Hours Remaining
                      </label>
                      <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 p-2 rounded-xl">
                        <input
                          id="range-time-hours"
                          type="range"
                          min="1"
                          max="24"
                          value={availableTimeHours}
                          onChange={(e) => setAvailableTimeHours(parseInt(e.target.value))}
                          className="flex-1 accent-indigo-600 cursor-pointer"
                        />
                        <span className="text-sm font-mono font-bold text-slate-800 w-16 text-right shrink-0">
                          {availableTimeHours} Hours
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Crisis Specifics / Stress Points
                    </label>
                    <textarea
                      id="input-crisis-details"
                      rows={3}
                      value={customCrisisDetails}
                      onChange={(e) => setCustomCrisisDetails(e.target.value)}
                      placeholder="e.g., I have 10 slides to build, zero code written. The code was supposed to connect to PostgreSQL but I am seeing authentication bugs..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all font-sans"
                      required
                    ></textarea>
                  </div>

                  <div className="flex justify-between items-center gap-4 pt-2">
                    <div className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Powered by Gemini 3.5 Triage Engine
                    </div>
                    <button
                      id="btn-submit-blueprint"
                      type="submit"
                      disabled={isGeneratingBlueprint}
                      className={`px-6 py-3 rounded-xl font-semibold tracking-wide shadow-lg flex items-center gap-2 transition-all ${
                        isGeneratingBlueprint
                          ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                          : "bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-[1.01]"
                      }`}
                    >
                      {isGeneratingBlueprint ? (
                        <>
                          <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                          Calming the chaos...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300 fill-current" /> Formulate Survival Plan
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {blueprintError && (
                  <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Unable to reach safety core.</p>
                      <p className="opacity-90">{blueprintError}. Please check your internet connection or Gemini API secrets.</p>
                    </div>
                  </div>
                )}
              </div>

              {/* GENERATED SURVIVAL BLUEPRINT SHOWCASE */}
              {blueprint && (
                <div className="space-y-6">
                  
                  {/* AI EMPATHETIC REASSURANCE HEADER */}
                  <div className="bg-gradient-to-r from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute right-0 bottom-0 w-36 h-36 bg-white/5 rounded-full filter blur-xl pointer-events-none"></div>
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white shrink-0">
                        <Heart className="w-6 h-6 fill-current" />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-mono tracking-widest text-indigo-200 font-bold mb-1">
                          Crisis Advisor Assessment
                        </h4>
                        <p className="text-sm font-medium leading-relaxed opacity-95">
                          "{blueprint.empatheticReassurance}"
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* VITAL GOAL & WHAT TO IGNORE */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* VITAL GOAL CARD */}
                    <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-indigo-700 mb-3">
                          <CheckCircle2 className="w-5 h-5" />
                          <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
                            The Single Vital Goal
                          </h4>
                        </div>
                        <p className="text-base font-semibold text-slate-900 leading-relaxed">
                          {blueprint.vitalGoal}
                        </p>
                      </div>
                      <div className="mt-4 bg-slate-50 p-2.5 rounded-lg text-[11px] text-slate-500 leading-relaxed border border-slate-200">
                        <strong>Advice:</strong> Block out all secondary feature requests and aesthetics. Complete this goal first.
                      </div>
                    </div>

                    {/* THINGS TO DISCARD/IGNORE */}
                    <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                      <div className="flex items-center gap-2 text-rose-600 mb-3">
                        <Trash2 className="w-5 h-5" />
                        <h4 className="text-xs font-mono font-bold uppercase tracking-wider">
                          Things You MUST Ignore / Cut Out
                        </h4>
                      </div>
                      <ul className="space-y-2.5">
                        {blueprint.thingsToIgnore.map((thing, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0"></span>
                            <span className="line-through decoration-rose-300">{thing}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* TIMELINE STEPS */}
                  <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                    <h3 className="text-base font-display font-semibold text-slate-800 mb-1">
                      Chronological Survival Guide
                    </h3>
                    <p className="text-xs text-slate-400 mb-6">
                      Chronological micro-stages tailored to your {availableTimeHours}-hour remaining period. Check them off as you execute.
                    </p>

                    <div className="space-y-4 relative before:absolute before:left-[19px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                      {blueprint.survivalSteps.map((step, idx) => (
                        <div 
                          key={idx} 
                          className={`flex gap-4 relative transition-all duration-300 ${
                            step.completed ? "opacity-60" : ""
                          }`}
                        >
                          <button
                            id={`btn-toggle-step-${idx}`}
                            onClick={() => toggleStepCompleted(idx)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border z-10 transition-all ${
                              step.completed
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : "bg-white border-slate-200 text-slate-400 hover:border-indigo-400 hover:bg-slate-50"
                            }`}
                          >
                            {step.completed ? (
                              <Check className="w-5 h-5 stroke-[3px]" />
                            ) : (
                              <span className="text-xs font-mono font-bold">{idx + 1}</span>
                            )}
                          </button>

                          <div className="flex-1 bg-slate-50 hover:bg-slate-100/60 p-4 rounded-xl border border-slate-200 transition-all">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                              <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-200/50 px-2 py-0.5 rounded-full">
                                {step.timeframe} ({step.estimatedDurationMinutes} mins)
                              </span>
                              <span className="text-[10px] text-amber-600 font-mono flex items-center gap-1 font-bold">
                                💡 SURVIVAL SHORTCUT
                              </span>
                            </div>

                            <h4 className={`text-sm font-bold text-slate-900 ${step.completed ? "line-through text-slate-400" : ""}`}>
                              {step.title}
                            </h4>
                            
                            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                              {step.description}
                            </p>

                            <div className="mt-3 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg">
                              <p className="text-[11px] text-amber-800 leading-normal">
                                <strong className="font-bold">Focus Hack:</strong> {step.survivalHack}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* PSYCHOLOGICAL FOCUS COGNITIVE HACKS */}
                  <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                    <h3 className="text-sm font-mono font-bold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                      🧠 Essential Panic Focus Hacks
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {blueprint.focusHacks.map((hack, idx) => (
                        <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100/50 rounded-xl flex items-start gap-3">
                          <span className="w-5 h-5 bg-indigo-100 text-indigo-700 font-mono font-bold text-xs rounded-full flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {hack}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 2: MIND DUMP TRIAGER */}
          {activeTab === "triage" && (
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6">
              
              <div>
                <h3 className="text-lg font-display font-bold text-slate-800 flex items-center gap-2">
                  <ListTodo className="w-5 h-5 text-indigo-600" /> Chaotic Mind-Dump Triage Queue
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Type or paste everything causing noise in your head below. We will filter out the unimportant tasks, reframe the rest into action steps, and organize them dynamically.
                </p>
              </div>

              <form onSubmit={handleTriageTasks} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Raw Thought/Task Dump
                  </label>
                  <textarea
                    id="textarea-raw-dump"
                    rows={5}
                    value={rawTasksDump}
                    onChange={(e) => setRawTasksDump(e.target.value)}
                    placeholder="e.g. build python slide, call mom, clean up dishes, read chapter 4 of ML book, update tax billing, respond to boss"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-mono focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all"
                    required
                  ></textarea>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-400">
                    Pressing triage will sort by impact & calculate required minutes.
                  </span>
                  
                  <button
                    id="btn-trigger-triage"
                    type="submit"
                    disabled={isTriaging}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide shadow-md flex items-center gap-2 transition-all ${
                      isTriaging
                        ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                        : "bg-indigo-600 text-white hover:bg-indigo-500"
                    }`}
                  >
                    {isTriaging ? (
                      <>
                        <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                        Categorizing your chaos...
                      </>
                    ) : (
                      <>
                        <ListTodo className="w-4 h-4" /> Sort My Brain Dump
                      </>
                    )}
                  </button>
                </div>
              </form>

              {triageError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                  {triageError}
                </div>
              )}

              {/* TRIAGED TASKS DISPLAY */}
              {prioritizedTasks.length > 0 && (
                <div className="space-y-6 border-t border-slate-100 pt-6">
                  
                  {/* Companion comforting feedback */}
                  {triageAdvice && (
                    <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-5 rounded-xl border border-slate-800 text-slate-100">
                      <div className="flex gap-3">
                        <Bot className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-mono font-bold text-indigo-300 uppercase tracking-widest mb-1">
                            Companion Reassuring Assessment
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{triageAdvice}"
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">
                      Triaged Queue (Most Crucial First)
                    </h3>

                    <div className="grid grid-cols-1 gap-3">
                      {prioritizedTasks.map((task) => {
                        const isHighUrgency = task.urgencyScore >= 7;
                        
                        return (
                          <div 
                            key={task.id}
                            className={`p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-start justify-between gap-4 ${
                              task.completed
                                ? "bg-slate-100/75 border-slate-200 opacity-60"
                                : isHighUrgency
                                  ? "bg-rose-50/40 border-rose-200/60 hover:bg-rose-50/80"
                                  : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                            }`}
                          >
                            <div className="flex items-start gap-3 flex-1">
                              <button
                                id={`btn-check-task-${task.id}`}
                                onClick={() => toggleTriageTaskCompleted(task.id)}
                                className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-1 transition-all ${
                                  task.completed
                                    ? "bg-emerald-500 border-emerald-500 text-white"
                                    : "bg-slate-50 border-slate-300 hover:border-indigo-400"
                                }`}
                              >
                                {task.completed && <Check className="w-4 h-4 stroke-[3px]" />}
                              </button>

                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className={`text-sm font-semibold tracking-tight text-slate-900 ${
                                    task.completed ? "line-through text-slate-400" : ""
                                  }`}>
                                    {task.cleanTitle}
                                  </h4>
                                  <span className="text-[10px] font-mono bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.5 rounded">
                                    {task.category}
                                  </span>
                                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                    isHighUrgency
                                      ? "bg-rose-100 text-rose-700 border-rose-200"
                                      : "bg-indigo-50 text-indigo-700 border-indigo-100"
                                  }`}>
                                    Score: {task.urgencyScore}/10
                                  </span>
                                </div>

                                <p className="text-xs text-slate-500">
                                  Original: <span className="italic">"{task.originalTitle}"</span>
                                </p>

                                <div className="mt-3">
                                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                                    🚀 Emergency Micro Steps:
                                  </p>
                                  <ul className="space-y-1">
                                    {task.actionSteps.map((step, sIdx) => (
                                      <li key={sIdx} className="text-xs text-slate-600 flex items-center gap-2">
                                        <span className="text-indigo-500 font-mono font-bold text-[10px]">{sIdx + 1}.</span>
                                        <span>{step}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="bg-slate-100/50 p-2 rounded-lg text-[10px] text-slate-500 mt-2">
                                  <strong>Reasoning:</strong> {task.reasoning}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end justify-between self-stretch text-right min-w-28 shrink-0">
                              <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">
                                ⏱️ {task.timeNeededMinutes} mins
                              </span>
                              <span className={`text-xs font-bold uppercase tracking-wider ${
                                task.impact === "High" ? "text-orange-600" : "text-slate-400"
                              }`}>
                                {task.impact} Impact
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 3: EMOTIONAL SUPPORT CHAT BUDDY */}
          {activeTab === "buddy" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col h-[520px] overflow-hidden">
              
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 border-b border-slate-800 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-indigo-500/20 rounded-xl flex items-center justify-center border border-indigo-500/30 text-indigo-300">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">Saviour Buddy Companion</h4>
                    <p className="text-[10px] text-slate-400">Deep Venting • Non-Judgmental • Immediate Comfort</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-xs font-mono text-slate-300">Companion Listening</span>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
                {chatMessages.map((msg) => {
                  const isModel = msg.role === "model";
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 max-w-[85%] ${
                        isModel ? "self-start" : "self-end ml-auto flex-row-reverse"
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                        isModel 
                          ? "bg-indigo-100 text-indigo-700 border border-indigo-200" 
                          : "bg-slate-800 text-white"
                      }`}>
                        {isModel ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                      </div>

                      <div className="space-y-1">
                        <div className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                          isModel
                            ? "bg-white border border-slate-200 text-slate-800 shadow-sm rounded-tl-none"
                            : "bg-indigo-600 text-white rounded-tr-none"
                        }`}>
                          {msg.content}
                        </div>
                        <div className="text-[9px] text-slate-400 font-mono px-1">
                          {msg.timestamp}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isChatLoading && (
                  <div className="flex gap-3 max-w-[80%] self-start">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold border border-indigo-200 animate-pulse">
                      <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-white border border-slate-200 p-3.5 rounded-2xl text-xs text-slate-500 shadow-sm rounded-tl-none flex items-center gap-2">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                      Companion is drafting thoughts...
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input Footer */}
              <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                <input
                  id="input-chat-msg"
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Tell me what's causing panic, or type 'I feel overwhelmed'..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition-all"
                  disabled={isChatLoading}
                  required
                />
                <button
                  id="btn-chat-send"
                  type="submit"
                  disabled={isChatLoading || !chatInput.trim()}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow transition-all flex items-center justify-center disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>
          )}

          {/* TAB 4: THE EXTENSION / DAMAGE CONTROL DRAFTER */}
          {activeTab === "drafter" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* CONTROLS COLUMN */}
              <div className="md:col-span-5 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Damage Control Drafter
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Secure an extension or politely explain a meeting absence without burning professional bridges.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Draft Category / Strategy
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
                      {(["extension", "absence", "apology"] as const).map((type) => (
                        <button
                          key={type}
                          id={`btn-drafter-${type}`}
                          onClick={() => setDrafterType(type)}
                          className={`py-1.5 text-center text-[10px] font-bold rounded-md transition-all uppercase ${
                            drafterType === type
                              ? "bg-white text-indigo-700 shadow-sm"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {type === "extension" ? "Delay" : type === "absence" ? "Skip Sync" : "Bottleneck"}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Your Name (Sender)
                    </label>
                    <input
                      id="input-sender-name"
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Recipient (e.g., Prof, Boss, Client)
                    </label>
                    <input
                      id="input-recipient-name"
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Assignment or Meeting Title
                    </label>
                    <input
                      id="input-target-task"
                      type="text"
                      value={taskName}
                      onChange={(e) => setTaskName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Time Buffer Needed (e.g., 24 hours, EOD)
                    </label>
                    <input
                      id="input-time-buffer"
                      type="text"
                      value={timeNeeded}
                      onChange={(e) => setTimeNeeded(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Professional Reason (Vague & Validating)
                    </label>
                    <input
                      id="input-delay-reason"
                      type="text"
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* OUPUT TEXT DISPLAY PANEL */}
              <div className="md:col-span-7 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
                    <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                      Live Draft Output
                    </h4>
                    
                    <button
                      id="btn-copy-draft"
                      onClick={copyToClipboard}
                      className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-all"
                    >
                      {isCopying ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Copied Draft
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Message
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-150 font-mono text-[11px] leading-relaxed text-slate-800 whitespace-pre-wrap select-all min-h-80">
                    {draftedCopy}
                  </div>
                </div>

                <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl">
                  <p className="text-[10px] text-emerald-800 leading-normal">
                    💡 <strong className="font-bold">Empathy Hack:</strong> Keep the draft professional, brief, and take ownership. Avoid over-explaining detailed personal problems; professional contexts prefer accountability and a recovery timeline over long stories.
                  </p>
                </div>
              </div>

            </div>
          )}

        </main>

      </div>

      {/* SOOTHING CALMING FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 px-4 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-xs">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-500 fill-current" />
            <span>Built offline-first with <strong>Zero Judgment</strong>. We are in this together.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px]">UTC Time: 2026-06-30 07:48 UTC</span>
            <span className="font-mono text-[10px]">Calm Monitor Shield Active</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

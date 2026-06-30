import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Eye, Flame, ShieldAlert, Check } from "lucide-react";

interface PomodoroProps {
  initialWorkMinutes?: number;
  initialBreakMinutes?: number;
  onSessionComplete?: (type: "work" | "break") => void;
}

export default function PomodoroTimer({
  initialWorkMinutes = 25,
  initialBreakMinutes = 5,
  onSessionComplete
}: PomodoroProps) {
  const [workMinutes, setWorkMinutes] = useState(initialWorkMinutes);
  const [breakMinutes, setBreakMinutes] = useState(initialBreakMinutes);
  
  const [minutes, setMinutes] = useState(initialWorkMinutes);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  
  // Audio state
  const [ambientSound, setAmbientSound] = useState<"none" | "binaural" | "ocean">("none");
  const [isMuted, setIsMuted] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Web Audio Context refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ambientNodesRef = useRef<{
    sources: AudioNode[];
    gainNode: GainNode | null;
  }>({ sources: [], gainNode: null });

  // Update minutes if initial minutes changes (e.g. from AI blueprint)
  useEffect(() => {
    setWorkMinutes(initialWorkMinutes);
    setBreakMinutes(initialBreakMinutes);
    setMinutes(isBreak ? initialBreakMinutes : initialWorkMinutes);
    setSeconds(0);
    setIsActive(false);
  }, [initialWorkMinutes, initialBreakMinutes]);

  // Main countdown tick
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            // Timer complete!
            handleTimerExpiry();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, minutes, seconds, isBreak]);

  // Handle ambient sound changes
  useEffect(() => {
    stopAmbientSound();
    if (isActive && !isBreak && ambientSound !== "none" && !isMuted) {
      startAmbientSound();
    }
  }, [ambientSound, isActive, isBreak, isMuted]);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      // @ts-ignore
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      audioCtxRef.current = new AudioContextClass();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  // Synthesize Tibetan Singing Bowl metal bell
  const playBellSound = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const now = ctx.currentTime;
      const gainNode = ctx.createGain();
      gainNode.connect(ctx.destination);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.5, now + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 5.0); // Rings out for 5 seconds

      // Fondamental overtone combinations for metal singing bowl
      const frequencies = [150, 300, 452, 604, 755];
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        
        // Add subtle vibrato
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 4 + idx; // Vibrato frequency
        lfoGain.gain.value = 1.5; // Vibrato depth
        
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        
        // Connect and decay
        const oscGain = ctx.createGain();
        // Give higher harmonics lower volume
        const volumeFactor = 1 / (idx + 1);
        oscGain.gain.setValueAtTime(volumeFactor, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 4.5);
        
        osc.connect(oscGain);
        oscGain.connect(gainNode);
        
        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 5.0);
        osc.stop(now + 5.0);
      });
    } catch (e) {
      console.error("Web Audio failed to play bell:", e);
    }
  };

  const startAmbientSound = () => {
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const now = ctx.currentTime;
      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0, now);
      mainGain.gain.linearRampToValueAtTime(0.15, now + 2.0); // Gentle fade-in
      mainGain.connect(ctx.destination);

      const sources: AudioNode[] = [];

      if (ambientSound === "binaural") {
        // Binaural Beat: Left Ear 150Hz, Right Ear 158Hz (8Hz Alpha state waves for focusing)
        const oscL = ctx.createOscillator();
        oscL.frequency.value = 150;
        const pannerL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (pannerL) pannerL.pan.value = -1;

        const oscR = ctx.createOscillator();
        oscR.frequency.value = 158;
        const pannerR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (pannerR) pannerR.pan.value = 1;

        const subGain = ctx.createGain();
        subGain.gain.value = 0.5; // Soft sub tone

        if (pannerL && pannerR) {
          oscL.connect(pannerL).connect(subGain);
          oscR.connect(pannerR).connect(subGain);
        } else {
          oscL.connect(subGain);
          oscR.connect(subGain);
        }

        subGain.connect(mainGain);
        oscL.start();
        oscR.start();

        sources.push(oscL, oscR, subGain);
      } else if (ambientSound === "ocean") {
        // Synthesizing Ocean Swells with dynamic filtered white noise
        const bufferSize = ctx.sampleRate * 2; // 2 seconds
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(300, now);

        // Slow modulator (LFO) to swell ocean waves up and down
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.08; // One swell cycle every ~12 seconds
        
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 250; // Modulate lowpass frequency by +/- 250Hz

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        noiseNode.connect(filter);
        filter.connect(mainGain);

        lfo.start();
        noiseNode.start();

        sources.push(lfo, lfoGain, noiseNode, filter);
      }

      ambientNodesRef.current = {
        sources,
        gainNode: mainGain
      };
    } catch (e) {
      console.error("Web Audio failed to start ambient:", e);
    }
  };

  const stopAmbientSound = () => {
    try {
      const { sources, gainNode } = ambientNodesRef.current;
      if (gainNode) {
        // Quick fade-out to prevent pops
        const ctx = audioCtxRef.current;
        if (ctx) {
          const now = ctx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(gainNode.gain.value, now);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
        }
      }
      setTimeout(() => {
        sources.forEach((s: any) => {
          try { s.stop(); } catch(err) {}
          try { s.disconnect(); } catch(err) {}
        });
      }, 350);
      ambientNodesRef.current = { sources: [], gainNode: null };
    } catch (e) {
      // ignore
    }
  };

  const handleTimerExpiry = () => {
    setIsActive(false);
    playBellSound();
    stopAmbientSound();

    if (!isBreak) {
      // Finished Work Session
      setIsBreak(true);
      setMinutes(breakMinutes);
      setSeconds(0);
      if (onSessionComplete) onSessionComplete("work");
    } else {
      // Finished Break Session
      setIsBreak(false);
      setMinutes(workMinutes);
      setSeconds(0);
      if (onSessionComplete) onSessionComplete("break");
    }
  };

  const toggleTimer = () => {
    initAudio();
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(workMinutes);
    setSeconds(0);
    stopAmbientSound();
  };

  const skipTimer = () => {
    setIsActive(false);
    stopAmbientSound();
    handleTimerExpiry();
  };

  const formatTime = (m: number, s: number) => {
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const progressPercent = () => {
    const totalSeconds = (isBreak ? breakMinutes : workMinutes) * 60;
    const currentSeconds = minutes * 60 + seconds;
    return ((totalSeconds - currentSeconds) / totalSeconds) * 100;
  };

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden flex flex-col items-center">
      {/* Decorative pulse blur glow */}
      <div className={`absolute -right-16 -top-16 w-32 h-32 rounded-full filter blur-2xl transition-colors duration-1000 ${
        isBreak ? "bg-emerald-500/20" : "bg-amber-500/20"
      }`}></div>

      <div className="flex items-center gap-2 mb-2">
        {isBreak ? (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-medium border border-emerald-500/20">
            <Eye className="w-3.5 h-3.5 animate-pulse" /> Recharging Mind
          </span>
        ) : (
          <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs font-medium border border-amber-500/20">
            <Flame className="w-3.5 h-3.5" /> High-Focus Wave
          </span>
        )}
      </div>

      <h3 className="text-lg font-display font-medium text-slate-100 mb-6">
        {isBreak ? "Break Countdown" : "Deep Focus Block"}
      </h3>

      {/* Main Countdown Display */}
      <div className="relative w-44 h-44 flex items-center justify-center mb-6">
        {/* SVG Circular Progress Track */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle
            cx="88"
            cy="88"
            r="80"
            className="stroke-slate-800"
            strokeWidth="6"
            fill="transparent"
          />
          <circle
            cx="88"
            cy="88"
            r="80"
            className={`transition-all duration-300 ${
              isBreak ? "stroke-emerald-400" : "stroke-amber-400"
            }`}
            strokeWidth="6"
            fill="transparent"
            strokeDasharray={502} // 2 * PI * 80 approx
            strokeDashoffset={502 - (502 * progressPercent()) / 100}
            strokeLinecap="round"
          />
        </svg>

        {/* Live Timer Text */}
        <div className="text-center z-10">
          <div className="text-4xl font-mono font-bold tracking-tight text-white select-none">
            {formatTime(minutes, seconds)}
          </div>
          <div className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mt-1">
            {isBreak ? "Breath & Rest" : "Tunnel Vision"}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <button
          id="btn-reset-timer"
          onClick={resetTimer}
          className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all border border-slate-700 hover:border-slate-600 shadow-lg"
          title="Reset timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          id="btn-toggle-timer"
          onClick={toggleTimer}
          className={`px-6 py-3 rounded-xl font-medium tracking-wide flex items-center gap-2 transition-all shadow-xl hover:scale-102 ${
            isActive 
              ? "bg-slate-200 text-slate-900 hover:bg-white" 
              : isBreak 
                ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400" 
                : "bg-amber-500 text-slate-950 hover:bg-amber-400"
          }`}
        >
          {isActive ? (
            <>
              <Pause className="w-4 h-4 fill-current" /> Pause Focus
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" /> Start Focus
            </>
          )}
        </button>

        <button
          id="btn-skip-timer"
          onClick={skipTimer}
          className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all border border-slate-700 hover:border-slate-600"
          title="Skip block"
        >
          <Check className="w-4 h-4" />
        </button>
      </div>

      {/* Ambient Audio Controls */}
      <div className="w-full border-t border-slate-800 pt-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Grounding Soundwaves
          </span>
          <button
            id="btn-mute-sound"
            onClick={() => setIsMuted(!isMuted)}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded transition-all"
            title={isMuted ? "Unmute sounds" : "Mute focus background"}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            id="btn-sound-none"
            onClick={() => { initAudio(); setAmbientSound("none"); }}
            className={`px-2 py-1.5 rounded-lg text-xs font-mono border transition-all ${
              ambientSound === "none"
                ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-300"
                : "bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300"
            }`}
          >
            Mute
          </button>
          <button
            id="btn-sound-binaural"
            onClick={() => { initAudio(); setAmbientSound("binaural"); }}
            className={`px-2 py-1.5 rounded-lg text-xs font-mono border transition-all ${
              ambientSound === "binaural"
                ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-300"
                : "bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300"
            }`}
            title="Detuned tones (100Hz/110Hz) for deep focus"
          >
            Binaural 8Hz
          </button>
          <button
            id="btn-sound-ocean"
            onClick={() => { initAudio(); setAmbientSound("ocean"); }}
            className={`px-2 py-1.5 rounded-lg text-xs font-mono border transition-all ${
              ambientSound === "ocean"
                ? "bg-indigo-500/10 border-indigo-500/40 text-indigo-300"
                : "bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-300"
            }`}
            title="Generative oceanic lowpass noise swells"
          >
            Ocean
          </button>
        </div>
        <p className="text-[10px] text-slate-500 text-center mt-3 leading-relaxed font-mono">
          *Sound synthesis runs 100% locally in your browser using pure code. No files to download.
        </p>
      </div>
    </div>
  );
}

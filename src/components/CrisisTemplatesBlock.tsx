import React from "react";
import { CRISIS_TEMPLATES } from "../data/templates";
import { CrisisTemplate } from "../types";
import { AlertCircle, Zap, ShieldCheck } from "lucide-react";

interface CrisisTemplatesBlockProps {
  onSelectTemplate: (template: CrisisTemplate) => void;
  selectedTemplateId?: string;
}

export default function CrisisTemplatesBlock({
  onSelectTemplate,
  selectedTemplateId
}: CrisisTemplatesBlockProps) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-display font-semibold text-slate-200 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" /> Choose an Emergency Scenario
          </h3>
          <p className="text-xs text-slate-400">
            Select an immediate emergency below to fast-track your survival blueprint.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {CRISIS_TEMPLATES.map((tpl) => {
          const isSelected = selectedTemplateId === tpl.id;
          
          // Panic badge styles
          const panicBadgeColor = 
            tpl.panicLevel === "Critical" 
              ? "bg-rose-500/10 text-rose-400 border-rose-500/20" 
              : tpl.panicLevel === "High" 
                ? "bg-amber-500/10 text-amber-400 border-amber-500/20" 
                : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

          return (
            <button
              key={tpl.id}
              id={`btn-template-${tpl.id}`}
              onClick={() => onSelectTemplate(tpl)}
              className={`text-left p-4 rounded-xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-36 hover:scale-[1.01] hover:shadow-lg ${
                isSelected
                  ? "bg-indigo-950/40 border-indigo-500 shadow-indigo-500/5 ring-1 ring-indigo-500"
                  : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/20"
              }`}
            >
              {/* Backglow for selected template */}
              {isSelected && (
                <div className="absolute right-0 bottom-0 w-24 h-24 bg-indigo-500/10 rounded-full filter blur-xl pointer-events-none"></div>
              )}

              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl select-none" role="img" aria-label={tpl.title}>
                      {tpl.emoji}
                    </span>
                    <h4 className="text-sm font-semibold text-white tracking-tight leading-tight">
                      {tpl.title}
                    </h4>
                  </div>
                  <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border ${panicBadgeColor}`}>
                    {tpl.panicLevel}
                  </span>
                </div>
                
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {tpl.tagline}
                </p>
              </div>

              <div className="flex items-center justify-between mt-2 border-t border-slate-800/50 pt-2 w-full">
                <span className="text-[10px] text-slate-500 font-mono">
                  Fast Plan: <strong className="text-slate-300">{tpl.defaultTimeHours}h block</strong>
                </span>
                <span className="text-[10px] font-mono text-slate-500 capitalize">
                  Context: <strong className="text-slate-300">{tpl.context}</strong>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

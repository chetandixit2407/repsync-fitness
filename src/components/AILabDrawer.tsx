import React from 'react';
import { Play, ShieldCheck, Sparkles, Terminal, X } from 'lucide-react';
import type { AILabTrace, AIMode } from '../types';

interface AILabDrawerProps {
  aiMode: AIMode;
  serverKeyConfigured: boolean;
  aiTrace: AILabTrace;
  onChangeMode: (mode: AIMode) => void;
  onReplayEntry: () => void;
  onClose: () => void;
}

export function AILabDrawer({
  aiMode,
  serverKeyConfigured,
  aiTrace,
  onChangeMode,
  onReplayEntry,
  onClose,
}: AILabDrawerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-lab-title"
      className="absolute inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center"
    >
      <div className="w-full rounded-t-[26px] bg-gradient-to-b from-[#131C14] to-[#0A0E0B] border-t border-white/[0.14] p-5 pb-6 max-h-[88%] overflow-y-auto no-scrollbar space-y-4">
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#B7FF00]">Honest AI Transparency</p>
            <h2 id="ai-lab-title" className="text-lg font-extrabold text-[#F4F7F2] mt-0.5">
              AI Lab &amp; Adaptation Notes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center text-[#A4AEA5] hover:text-[#F4F7F2] hover:bg-white/[0.08]"
            aria-label="Close AI Lab drawer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Toggle: Offline Heuristic vs Live Gemini */}
        <div className="repsync-card p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#F4F7F2]">Inference Mode</span>
            <span className="text-[11px] text-[#A4AEA5]">
              {serverKeyConfigured ? 'Server Gemini key detected' : 'Zero-key environment'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onChangeMode('offline')}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold border ${
                aiMode === 'offline'
                  ? 'bg-[#B7FF00] border-transparent text-[#101800]'
                  : 'bg-white/[0.06] border-white/[0.12] text-[#F4F7F2] hover:bg-white/[0.1]'
              }`}
            >
              Offline Heuristic
            </button>
            <button
              type="button"
              onClick={() => onChangeMode('live')}
              className={`min-h-[42px] px-3 rounded-xl text-xs font-bold border ${
                aiMode === 'live'
                  ? 'bg-[#B7FF00] border-transparent text-[#101800]'
                  : 'bg-white/[0.06] border-white/[0.12] text-[#F4F7F2] hover:bg-white/[0.1]'
              }`}
            >
              Live Gemini API
            </button>
          </div>

          <p className="text-[11px] text-[#A4AEA5] leading-relaxed">
            {aiMode === 'offline'
              ? 'Deterministic zero-key rule engine active. Routines and meal tags run instantaneously in-browser.'
              : serverKeyConfigured
                ? 'Live Gemini Helium server route (/api/ai/*) active with structured JSON output.'
                : 'Live Gemini mode selected, but no server key is configured in env. Requests will report an honest error with a 1-tap fallback to Offline Heuristic.'}
          </p>
        </div>

        {/* Confidence & Fallback Telemetry */}
        <div className="repsync-card p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4F7F2]">
            <Sparkles className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
            <span>Latest Adaptation Trace</span>
          </div>

          {aiMode === 'live' && aiTrace.source !== 'gemini-live' ? (
            <div className="p-3 rounded-xl bg-black/35 border border-amber-400/25 space-y-2">
              <p className="text-xs font-semibold text-[#F4F7F2]">
                {serverKeyConfigured
                  ? 'No live Gemini request executed yet'
                  : 'Live Gemini API not configured in this demo — no live request executed.'}
              </p>
              <p className="text-[11px] text-[#A4AEA5] leading-relaxed">
                {serverKeyConfigured
                  ? 'Run a 60s Setup or Check-In while Live Gemini API is active to inspect live confidence, latency, and prompt context.'
                  : 'Switch back to Offline Heuristic to run the deterministic engine.'}
              </p>
              {!serverKeyConfigured && (
                <button
                  type="button"
                  onClick={() => onChangeMode('offline')}
                  className="repsync-pill-action min-h-[34px] px-3 text-xs"
                >
                  Switch to Offline Heuristic
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="p-2 rounded-xl bg-black/30 border border-white/[0.07]">
                  <p className="text-[10px] text-[#A4AEA5]">Engine</p>
                  <p className="text-xs font-bold text-[#F4F7F2] mt-0.5 truncate">
                    {aiTrace.source === 'gemini-live' ? 'Gemini' : 'Heuristic'}
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-black/30 border border-white/[0.07]">
                  <p className="text-[10px] text-[#A4AEA5]">Confidence</p>
                  <p className="text-xs font-bold text-[#B7FF00] tabular-nums mt-0.5">
                    {Math.round(aiTrace.confidence * 100)}%
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-black/30 border border-white/[0.07]">
                  <p className="text-[10px] text-[#A4AEA5]">Latency</p>
                  <p className="text-xs font-bold text-[#F4F7F2] tabular-nums mt-0.5">
                    {aiTrace.latencyMs}ms
                  </p>
                </div>
              </div>

              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-semibold text-[#F4F7F2]">{aiTrace.lastAction}</p>
                <p className="text-[11px] text-[#A4AEA5] leading-relaxed">{aiTrace.adaptationLogic}</p>
              </div>
            </>
          )}
        </div>

        {/* Prompt / Rule Inspector */}
        <div className="repsync-card p-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4F7F2]">
            <Terminal className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
            <span>Prompt &amp; Input Context</span>
          </div>
          <p className="text-[11px] font-mono text-[#A4AEA5] bg-black/45 border border-white/[0.08] rounded-xl p-3 leading-relaxed break-words">
            {aiMode === 'live' && aiTrace.source !== 'gemini-live'
              ? 'No live Gemini prompt executed yet.'
              : aiTrace.promptSummary}
          </p>
        </div>

        {/* Safety & Non-Medical Guardrails */}
        <div className="repsync-card p-4 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4F7F2]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
            <span>Guardrails</span>
          </div>
          <p className="text-[11px] text-[#A4AEA5] leading-relaxed">
            Zero calorie math, zero strict macro targets, and zero streak-shaming. All form cues and meal notes are supportive habit prompts — not medical or clinical advice.
          </p>
        </div>

        {/* Entry Transition Replay */}
        <button
          type="button"
          onClick={onReplayEntry}
          className="repsync-btn-secondary w-full min-h-[44px] px-4 text-xs flex items-center justify-center gap-2"
        >
          <Play className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
          <span>Replay Guest Entry Transition</span>
        </button>
      </div>
    </div>
  );
}

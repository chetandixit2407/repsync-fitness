import React, { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type { AIMode, ComfortOption, PlaceOption, TimeOption } from '../types';

interface SetupModalProps {
  initialTime: TimeOption;
  initialPlace: PlaceOption;
  initialComfort: ComfortOption;
  aiMode: AIMode;
  isLoading: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onGenerate: (time: TimeOption, place: PlaceOption, comfort: ComfortOption, forceOffline?: boolean) => void;
}

const TIME_OPTIONS: TimeOption[] = [5, 10, 15];
const PLACE_OPTIONS: PlaceOption[] = ['Home', 'Gym', 'Park'];
const COMFORT_OPTIONS: ComfortOption[] = ['Nervous beginner', 'Some experience'];

export function SetupModal({
  initialTime,
  initialPlace,
  initialComfort,
  aiMode,
  isLoading,
  errorMessage,
  onClose,
  onGenerate,
}: SetupModalProps) {
  const [time, setTime] = useState<TimeOption>(initialTime);
  const [place, setPlace] = useState<PlaceOption>(initialPlace);
  const [comfort, setComfort] = useState<ComfortOption>(initialComfort);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
      className="absolute inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-end justify-center"
    >
      <div className="w-full rounded-t-[26px] bg-gradient-to-b from-[#131C14] to-[#0A0E0B] border-t border-white/[0.14] p-5 pb-6 max-h-[90%] overflow-y-auto no-scrollbar">
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-4" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#B7FF00]">60-Second Starter</p>
            <h2 id="setup-modal-title" className="text-lg font-extrabold text-[#F4F7F2] mt-0.5">
              Tune today&apos;s micro-routine
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center text-[#A4AEA5] hover:text-[#F4F7F2] hover:bg-white/[0.08]"
            aria-label="Close setup modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Question 1 */}
          <div>
            <label className="block text-xs font-semibold text-[#F4F7F2] mb-2">
              1. How much time feels doable today?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {TIME_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTime(opt)}
                  className={`min-h-[44px] rounded-[12px] text-xs font-bold tabular-nums transition-colors ${
                    time === opt
                      ? 'bg-[#B7FF00] text-[#101800]'
                      : 'bg-white/[0.06] border border-white/[0.12] text-[#F4F7F2] hover:bg-white/[0.1]'
                  }`}
                >
                  {opt} min
                </button>
              ))}
            </div>
          </div>

          {/* Question 2 */}
          <div>
            <label className="block text-xs font-semibold text-[#F4F7F2] mb-2">
              2. Where are you moving?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PLACE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPlace(opt)}
                  className={`min-h-[44px] rounded-[12px] text-xs font-bold transition-colors ${
                    place === opt
                      ? 'bg-[#B7FF00] text-[#101800]'
                      : 'bg-white/[0.06] border border-white/[0.12] text-[#F4F7F2] hover:bg-white/[0.1]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Question 3 */}
          <div>
            <label className="block text-xs font-semibold text-[#F4F7F2] mb-2">
              3. What&apos;s your comfort level right now?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {COMFORT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setComfort(opt)}
                  className={`min-h-[44px] px-3 rounded-[12px] text-xs font-bold transition-colors ${
                    comfort === opt
                      ? 'bg-[#B7FF00] text-[#101800]'
                      : 'bg-white/[0.06] border border-white/[0.12] text-[#F4F7F2] hover:bg-white/[0.1]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-[#F4F7F2] space-y-2">
            <p>{errorMessage}</p>
            <button
              type="button"
              onClick={() => onGenerate(time, place, comfort, true)}
              className="repsync-pill-action px-3 py-1.5 text-xs"
            >
              Use Offline Heuristic Instead
            </button>
          </div>
        )}

        <div className="mt-6 space-y-2">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onGenerate(time, place, comfort)}
            className="repsync-btn-primary w-full min-h-[48px] text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Adapting Routine...</span>
              </>
            ) : (
              <span>
                Generate {time}-Min Routine ({aiMode === 'live' ? 'Live Gemini' : 'Offline Heuristic'})
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

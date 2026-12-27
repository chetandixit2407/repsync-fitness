import React from 'react';
import { CheckCircle2, HeartHandshake, Play, RefreshCw, Sparkles, X } from 'lucide-react';
import type { RepSyncState } from '../types';

interface TodayViewProps {
  state: RepSyncState;
  onOpenSetup: () => void;
  onStartSession: () => void;
  onSwapGentle: () => void;
  onRestoreRoutine: () => void;
  onDismissBanner: () => void;
  onSimulateMissedDay: () => void;
}

export function TodayView({
  state,
  onOpenSetup,
  onStartSession,
  onSwapGentle,
  onRestoreRoutine,
  onDismissBanner,
  onSimulateMissedDay,
}: TodayViewProps) {
  const { userName, missedYesterday, bannerDismissed, completedToday, setup, routine, userWeeklyReps } = state;

  const showComebackBanner = missedYesterday && !bannerDismissed && !completedToday;

  return (
    <div className="space-y-4">
      {/* Greeting & Zero-Login Profile Strip */}
      <section className="pt-1 repsync-stagger" style={{ animationDelay: '0ms' }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#A4AEA5]">Every rep moves you forward</p>
            <h1 className="text-[24px] leading-tight font-extrabold tracking-tight text-[#F4F7F2] mt-0.5 text-balance">
              Hey {userName}, ready for one small step?
            </h1>
          </div>
          <div className="text-right shrink-0 pt-0.5">
            <span className="text-lg font-extrabold text-[#B7FF00] tabular-nums">{userWeeklyReps}</span>
            <p className="text-[11px] text-[#A4AEA5] whitespace-nowrap">your reps</p>
          </div>
        </div>

        {/* Unboxed Preference Metadata + 60s Setup Action */}
        <div className="flex items-center justify-between gap-2 mt-3">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#A4AEA5]">
            <span className="tabular-nums">{setup.timeAvailable} min</span>
            <span aria-hidden="true">·</span>
            <span>{setup.place}</span>
            <span aria-hidden="true">·</span>
            <span>{setup.comfort}</span>
          </div>
          <button
            type="button"
            onClick={onOpenSetup}
            className="min-h-[36px] px-3 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-semibold text-[#F4F7F2] hover:bg-white/[0.12] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
          >
            Retake 60s Setup
          </button>
        </div>
      </section>

      {/* No-Guilt Comeback Banner (No red X, no streak-shaming) */}
      {showComebackBanner && (
        <section
          aria-label="Welcome back message"
          style={{ animationDelay: '70ms' }}
          className="repsync-stagger repsync-card repsync-card-interactive p-3.5 border-[#B7FF00]/25 flex items-start gap-3"
        >
          <div className="w-8 h-8 rounded-full bg-[#B7FF00]/15 flex items-center justify-center shrink-0 mt-0.5">
            <HeartHandshake className="w-4 h-4 text-[#B7FF00]" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-[#F4F7F2] leading-snug">
              Welcome back — missed days don&apos;t erase your crew&apos;s reps
            </p>
            <p className="text-xs text-[#A4AEA5] mt-1">
              Maya, Kabir, and Riya kept the meter moving. Start small whenever you&apos;re ready.
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            className="min-h-[36px] min-w-[36px] -mr-1 -mt-1 rounded-full flex items-center justify-center text-[#A4AEA5] hover:text-[#F4F7F2] hover:bg-white/[0.06] shrink-0"
            aria-label="Dismiss welcome back banner"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Main Card: One small step today */}
      <section
        aria-label="Today's micro-routine"
        style={{ animationDelay: showComebackBanner ? '140ms' : '70ms' }}
        className="repsync-stagger repsync-card repsync-card-interactive repsync-card-glow p-5"
      >
        <div key={routine.id} className="repsync-crossfade">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#B7FF00]">
              {completedToday ? 'Completed today' : 'One small step today'}
            </p>
            <span className="text-xs text-[#A4AEA5] tabular-nums whitespace-nowrap">
              {routine.durationMin} min · {routine.exercises.length} moves
            </span>
          </div>

          <h2 className="text-[20px] font-extrabold text-[#F4F7F2] mt-1.5 leading-snug text-balance">
            {routine.title}
          </h2>
          <p className="text-xs text-[#A4AEA5] mt-1 leading-relaxed">{routine.subtitle}</p>

          {/* Clean Hairline-Separated Exercise List */}
          <ul className="mt-4 divide-y divide-white/[0.07]">
            {routine.exercises.map((ex, idx) => (
              <li key={ex.id} className="py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#F4F7F2] leading-snug">
                    {idx + 1}. {ex.name}
                  </p>
                  <p className="text-[11px] text-[#A4AEA5] leading-relaxed mt-0.5">{ex.formCue}</p>
                </div>
                <span className="text-xs font-semibold text-[#F4F7F2] tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                  {ex.targetReps > 1 ? `${ex.targetReps} reps` : `${ex.durationSec}s`}
                </span>
              </li>
            ))}
          </ul>

          {/* Adaptation note */}
          <div className="mt-3 pt-3 border-t border-white/[0.07] flex items-start gap-2 text-[11px] text-[#A4AEA5]">
            <Sparkles className="w-3.5 h-3.5 text-[#B7FF00] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{routine.adaptationReason}</span>
          </div>
        </div>

        {/* Single Clear Primary CTA + Guilt-Free Secondary CTA */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onStartSession}
            className="repsync-btn-primary w-full min-h-[48px] px-4 text-[15px] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7FF00]"
          >
            {completedToday ? (
              <>
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Session Complete — Run Again</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Start Session</span>
              </>
            )}
          </button>

          {!routine.isGentleSwap ? (
            <button
              type="button"
              onClick={onSwapGentle}
              className="repsync-btn-secondary w-full min-h-[44px] px-4 text-[13px] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
            >
              <span>Not today — swap to 3-min stretch &amp; walk</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestoreRoutine}
              className="repsync-btn-secondary w-full min-h-[44px] px-4 text-[13px] flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restore {setup.timeAvailable}-min {setup.place.toLowerCase()} routine</span>
            </button>
          )}
        </div>
      </section>

      {/* Quiet Demo Utility + Non-Medical Disclaimer */}
      <footer className="pt-1 pb-2 text-center space-y-2">
        {!showComebackBanner && (
          <button
            type="button"
            onClick={onSimulateMissedDay}
            className="text-[11px] text-[#A4AEA5] underline underline-offset-4 hover:text-[#F4F7F2] transition-colors"
          >
            Preview no-guilt missed-day banner
          </button>
        )}
        <p className="text-[11px] text-[#A4AEA5]/80 leading-relaxed px-2">
          Demo coaching cues are simulated for habit support only and are not medical advice.
        </p>
      </footer>
    </div>
  );
}

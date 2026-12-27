import React, { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import type { MicroRoutine } from '../types';

interface WorkoutRunnerModalProps {
  routine: MicroRoutine;
  syncFriendName?: string | null;
  onClose: () => void;
  onCompleteSession: (totalRepsLogged: number) => void;
}

export function WorkoutRunnerModal({
  routine,
  syncFriendName,
  onClose,
  onCompleteSession,
}: WorkoutRunnerModalProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep = routine.exercises[stepIndex];

  const [secondsLeft, setSecondsLeft] = useState(currentStep.durationSec);
  const [isRunning, setIsRunning] = useState(true);
  const [stepReps, setStepReps] = useState(0);
  const [totalReps, setTotalReps] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSecondsLeft(currentStep.durationSec);
    setStepReps(0);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
    }
  }, [stepIndex, currentStep.durationSec]);

  useEffect(() => {
    if (!isRunning || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, secondsLeft]);

  const progressPct = Math.round(((stepIndex + 1) / routine.exercises.length) * 100);
  const isLastStep = stepIndex === routine.exercises.length - 1;

  const handleTapRep = () => {
    setStepReps((r) => r + 1);
    setTotalReps((t) => t + 1);
  };

  const handleNextOrFinish = () => {
    const earnedThisStep = stepReps > 0 ? 0 : Math.max(4, currentStep.targetReps);
    const updatedTotal = totalReps + earnedThisStep;

    if (isLastStep) {
      onCompleteSession(Math.max(updatedTotal, 8));
    } else {
      setTotalReps(updatedTotal);
      setStepIndex((i) => i + 1);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="runner-title"
      className="absolute inset-0 z-50 repsync-canvas flex flex-col p-4"
    >
      {/* Runner Header */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <p className="text-xs font-semibold text-[#B7FF00]">
            {syncFriendName ? `5-Min Sync with ${syncFriendName}` : routine.title}
          </p>
          <p className="text-xs text-[#A4AEA5] tabular-nums mt-0.5">
            Move {stepIndex + 1} of {routine.exercises.length}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center bg-white/[0.06] text-[#F4F7F2] hover:bg-white/[0.12]"
          aria-label="Exit workout runner"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-white/[0.09] mt-3 overflow-hidden">
        <div
          className="w-full h-full bg-[#B7FF00] origin-left transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      {/* Main Active Exercise Stage */}
      <div ref={stageRef} className="flex-1 flex flex-col justify-start py-3 gap-3 overflow-y-auto no-scrollbar">
        <div className="repsync-card p-4 text-center">
          <h2 id="runner-title" className="text-[20px] font-extrabold text-[#F4F7F2] text-balance">
            {currentStep.name}
          </h2>
          <p className="text-xs text-[#A4AEA5] mt-1 tabular-nums">
            Goal: {currentStep.targetReps > 1 ? `${currentStep.targetReps} gentle reps` : `${currentStep.durationSec} seconds`}
          </p>

          {/* Timer Readout */}
          <div className="my-3.5">
            <span className="text-[48px] leading-none font-extrabold tracking-tight text-[#B7FF00] tabular-nums">
              {formattedTime}
            </span>
          </div>

          {/* Timer Controls */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="min-h-[44px] px-4 rounded-xl bg-white/[0.08] border border-white/[0.16] text-xs font-bold text-[#F4F7F2] flex items-center gap-1.5"
            >
              {isRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setSecondsLeft(currentStep.durationSec)}
              className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.05] border border-white/[0.12] text-xs font-semibold text-[#A4AEA5] hover:text-[#F4F7F2] flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Interactive Rep Counter */}
        <div className="repsync-card p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#A4AEA5]">Reps tapped this move</p>
            <p className="text-2xl font-extrabold text-[#F4F7F2] tabular-nums mt-0.5">
              {stepReps}{' '}
              <span className="text-xs font-normal text-[#A4AEA5]">
                / {currentStep.targetReps}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleTapRep}
            className="repsync-pill-action min-h-[48px] px-5 text-sm flex items-center justify-center"
          >
            <span>+1 Rep</span>
          </button>
        </div>

        {/* Simulated AI Form Cue Tip */}
        <div className="repsync-card p-4">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B7FF00]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simulated Form Cue · Demo guidance (non-medical)</span>
          </div>
          <p className="text-[13px] text-[#F4F7F2] mt-1.5 leading-relaxed">
            {currentStep.formCue}
          </p>
        </div>
      </div>

      {/* Bottom Runner Primary CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleNextOrFinish}
          className="repsync-btn-primary w-full min-h-[48px] text-[15px] flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4" aria-hidden="true" />
          <span>{isLastStep ? 'Finish Session & Add Crew Reps' : 'Complete Move & Next'}</span>
        </button>
      </div>
    </div>
  );
}

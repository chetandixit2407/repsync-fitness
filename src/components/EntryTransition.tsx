import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, UserCheck } from 'lucide-react';
import type { ComfortOption, PlaceOption, TimeOption } from '../types';

export interface DemoProfileOption {
  id: string;
  name: string;
  subtitle: string;
  timeAvailable: TimeOption;
  place: PlaceOption;
  comfort: ComfortOption;
}

export const DEMO_PROFILES: DemoProfileOption[] = [
  {
    id: 'aarav',
    name: 'Aarav',
    subtitle: '10 min · Home · Beginner',
    timeAvailable: 10,
    place: 'Home',
    comfort: 'Nervous beginner',
  },
  {
    id: 'maya',
    name: 'Maya',
    subtitle: '5 min · Home · Mobility',
    timeAvailable: 5,
    place: 'Home',
    comfort: 'Some experience',
  },
  {
    id: 'kabir',
    name: 'Kabir',
    subtitle: '15 min · Park · Fresh start',
    timeAvailable: 15,
    place: 'Park',
    comfort: 'Nervous beginner',
  },
];

interface EntryTransitionProps {
  currentUserName: string;
  onEnterApp: (profile?: DemoProfileOption) => void;
}

export function EntryTransition({ currentUserName, onEnterApp }: EntryTransitionProps) {
  const [phase, setPhase] = useState<'reveal' | 'ready' | 'exiting'>('reveal');
  const [showProfilePicker, setShowProfilePicker] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<DemoProfileOption>(
    () => DEMO_PROFILES.find((p) => p.name === currentUserName) ?? DEMO_PROFILES[0]
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('ready');
      return;
    }

    const timer = window.setTimeout(() => {
      setPhase('ready');
    }, 1250);

    return () => window.clearTimeout(timer);
  }, []);

  const handleProceed = (profile?: DemoProfileOption) => {
    if (phase === 'exiting') return;
    setPhase('exiting');
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    window.setTimeout(
      () => {
        onEnterApp(profile);
      },
      prefersReduced ? 10 : 220
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RepSync Guest Entry"
      className={`absolute inset-0 z-50 repsync-canvas flex flex-col justify-between p-5 transition-opacity duration-200 ${
        phase === 'exiting' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Lime Radial Pulse Layer (GPU-composited) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-12 h-80 flex items-center justify-center overflow-hidden"
      >
        <div
          className="w-72 h-72 rounded-full repsync-entry-pulse"
          style={{
            background:
              'radial-gradient(circle, rgba(183,255,0,0.22) 0%, rgba(16,26,16,0.38) 48%, rgba(5,7,6,0) 75%)',
          }}
        />
      </div>

      {/* Top Bar: Always-visible Skip to App */}
      <div className="relative z-10 flex items-center justify-between pt-1">
        <span className="text-xs font-semibold text-[#A4AEA5]">Zero-login demo</span>
        <button
          type="button"
          onClick={() => handleProceed(selectedProfile)}
          className="min-h-[40px] px-3.5 rounded-full bg-white/[0.07] border border-white/[0.14] text-xs font-semibold text-[#F4F7F2] hover:bg-white/[0.12] transition-colors focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
        >
          Skip to App
        </button>
      </div>

      {/* Center Brand Lockup Reveal */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-2">
        <div className="repsync-lockup-reveal space-y-2">
          <div className="w-14 h-14 mx-auto rounded-[18px] bg-gradient-to-br from-[#B7FF00] to-[#87C800] flex items-center justify-center shadow-[0_12px_36px_rgba(183,255,0,0.28)]">
            <span className="text-xl font-extrabold tracking-tight text-[#101800]">RS</span>
          </div>
          <h1 className="text-[30px] font-extrabold tracking-tight text-[#F4F7F2] pt-2">
            RepSync
          </h1>
          <p className="text-sm font-medium text-[#A4AEA5]">Every rep moves you forward</p>
        </div>
      </div>

      {/* Minimal Guest Pass Card (Reveals after ~1.25s pulse lockup) */}
      <div
        className={`relative z-10 transition-all duration-500 ease-out ${
          phase === 'ready' || phase === 'exiting'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="repsync-card repsync-card-glow p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#B7FF00]/15 border border-[#B7FF00]/35 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4 text-[#B7FF00]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F4F7F2] truncate">
                  Entering as {selectedProfile.name} <span aria-hidden="true">•</span> Guest Demo
                </p>
                <p className="text-[11px] text-[#A4AEA5] truncate">{selectedProfile.subtitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowProfilePicker((v) => !v)}
              className="min-h-[34px] px-2.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-[11px] font-semibold text-[#F4F7F2] hover:bg-white/[0.11] transition-colors whitespace-nowrap shrink-0"
            >
              {showProfilePicker ? 'Done' : 'Switch Demo Profile'}
            </button>
          </div>

          {showProfilePicker && (
            <div className="space-y-1.5 pt-1 border-t border-white/[0.08]">
              {DEMO_PROFILES.map((profile) => {
                const active = selectedProfile.id === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => setSelectedProfile(profile)}
                    className={`w-full min-h-[40px] px-3 rounded-xl text-left text-xs flex items-center justify-between transition-colors ${
                      active
                        ? 'bg-[#B7FF00]/15 border border-[#B7FF00]/45 text-[#F4F7F2] font-semibold'
                        : 'bg-white/[0.04] border border-white/[0.08] text-[#A4AEA5] hover:text-[#F4F7F2]'
                    }`}
                  >
                    <span>
                      {profile.name} <span aria-hidden="true">·</span> {profile.subtitle}
                    </span>
                    {active && <Check className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => handleProceed(selectedProfile)}
            className="repsync-btn-primary w-full min-h-[48px] px-4 text-sm flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7FF00]"
          >
            <span>Continue as Guest</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

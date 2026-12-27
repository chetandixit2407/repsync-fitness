import React, { useEffect, useRef } from 'react';
import { CalendarCheck2, RotateCcw, SlidersHorizontal, Users, Utensils } from 'lucide-react';
import type { ActiveTab } from '../types';

interface PhoneShellProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenAILab: () => void;
  onResetDemo: () => void;
  aiMode: 'offline' | 'live';
  hasActiveOverlay?: boolean;
  toastMessage: string | null;
  children: React.ReactNode;
  overlay?: React.ReactNode;
}

export function PhoneShell({
  activeTab,
  onTabChange,
  onOpenAILab,
  onResetDemo,
  aiMode,
  hasActiveOverlay = false,
  toastMessage,
  children,
  overlay,
}: PhoneShellProps) {
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [activeTab, hasActiveOverlay]);
  return (
    <div className="min-h-dvh w-full bg-[#050706] flex items-center justify-center sm:p-4 md:p-6 overflow-x-hidden">
      {/* Desktop/Laptop 9:16 Phone Bezel; full-bleed on small mobile screens */}
      <div
        className="
          relative w-full h-dvh
          sm:w-auto sm:h-[min(92dvh,844px)] sm:aspect-[9/16] sm:max-w-[430px]
          sm:rounded-[40px] sm:p-[10px]
          sm:bg-gradient-to-b sm:from-[#1B231C] sm:via-[#111712] sm:to-[#0A0E0B]
          sm:border sm:border-white/[0.12]
          sm:shadow-[0_32px_90px_rgba(0,0,0,0.85),0_0_80px_rgba(183,255,0,0.05)]
          flex flex-col
        "
      >
        {/* Inner Phone Screen */}
        <div className="relative flex-1 w-full h-full repsync-canvas sm:rounded-[30px] overflow-hidden flex flex-col">
          {/* Subtle Hardware Notch Indicator on Desktop Bezel */}
          <div className="hidden sm:flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
            <div className="w-20 h-1.5 rounded-full bg-white/[0.12]" />
          </div>

          {/* Compact Top App Bar (≤52px) */}
          <header className="flex items-center justify-between px-4 py-2.5 shrink-0 border-b border-white/[0.06]">
            <span className="text-[18px] font-extrabold tracking-tight text-[#F4F7F2] whitespace-nowrap shrink-0">
              RepSync
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenAILab}
                className="min-h-[38px] px-3 rounded-xl bg-white/[0.06] border border-white/[0.12] text-xs font-semibold text-[#F4F7F2] hover:bg-white/[0.11] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
                aria-label="Open AI Lab transparency drawer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#B7FF00]" aria-hidden="true" />
                <span>{aiMode === 'live' ? 'AI Lab · Live' : 'AI Lab'}</span>
              </button>

              <button
                type="button"
                onClick={onResetDemo}
                className="min-h-[38px] px-2.5 rounded-xl bg-transparent hover:bg-white/[0.07] text-xs font-medium text-[#A4AEA5] hover:text-[#F4F7F2] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B7FF00]"
                aria-label="Reset Demo"
                title="Reset Demo"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </header>

          {/* Toast Feedback Banner */}
          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className="mx-4 mt-2 px-3.5 py-2 rounded-xl bg-[#151F16] border border-[#B7FF00]/35 text-xs font-medium text-[#F4F7F2] shrink-0"
            >
              {toastMessage}
            </div>
          )}

          {/* Main Scrollable Viewport (ends cleanly above the floating bottom dock) */}
          <main ref={mainRef} className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-2.5 pb-6">
            {children}
          </main>

          {/* Floating Glass Bottom Navigation Bar */}
          <div className="shrink-0 px-3 pt-1.5 pb-3 z-30 bg-gradient-to-t from-[#050706] via-[#050706]/95 to-transparent">
            <nav
              aria-label="Primary navigation"
              className="rounded-[20px] bg-[#0B110C]/90 backdrop-blur-xl border border-white/[0.11] px-2 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
            >
              <div className="grid grid-cols-3 gap-1">
                <TabButton
                  active={activeTab === 'today'}
                  onClick={() => onTabChange('today')}
                  icon={<CalendarCheck2 className="w-[18px] h-[18px]" aria-hidden="true" />}
                  label="Today"
                />
                <TabButton
                  active={activeTab === 'crew'}
                  onClick={() => onTabChange('crew')}
                  icon={<Users className="w-[18px] h-[18px]" aria-hidden="true" />}
                  label="Crew"
                />
                <TabButton
                  active={activeTab === 'checkin'}
                  onClick={() => onTabChange('checkin')}
                  icon={<Utensils className="w-[18px] h-[18px]" aria-hidden="true" />}
                  label="Check-In"
                />
              </div>
            </nav>
          </div>

          {/* Modals / Drawers rendered strictly inside the phone screen */}
          {overlay}
        </div>
      </div>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function TabButton({ active, onClick, icon, label }: TabButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`min-h-[44px] rounded-[14px] flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#B7FF00] ${
        active
          ? 'bg-[#B7FF00] text-[#101800] font-bold'
          : 'text-[#A4AEA5] hover:text-[#F4F7F2] hover:bg-white/[0.04] font-medium'
      }`}
    >
      {icon}
      <span className="text-[11px] leading-none">{label}</span>
    </button>
  );
}

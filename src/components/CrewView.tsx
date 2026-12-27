import React, { useState } from 'react';
import { Bell, Check, Copy, Heart, Link2, Play, Users } from 'lucide-react';
import type { CrewChallenge, FriendActivity } from '../types';

interface CrewViewProps {
  userName: string;
  userWeeklyReps: number;
  crewWeeklyGoal: number;
  friends: FriendActivity[];
  activeChallenge: CrewChallenge | null;
  onSpotFriend: (friendId: string) => void;
  onNudgeFriend: (friendId: string) => void;
  onJoinSync: (friend: FriendActivity) => void;
  onCreateChallenge: (title: string, durationLabel: string) => void;
  onCopyInvite: (url: string) => void;
}

const CHALLENGE_PRESETS = [
  { title: '5-Min Desk Walk', durationLabel: '5 min' },
  { title: '3-Min Evening Stretch', durationLabel: '3 min' },
  { title: '10 Gentle Sit-to-Stands', durationLabel: '4 min' },
];

export function CrewView({
  userName,
  userWeeklyReps,
  crewWeeklyGoal,
  friends,
  activeChallenge,
  onSpotFriend,
  onNudgeFriend,
  onJoinSync,
  onCreateChallenge,
  onCopyInvite,
}: CrewViewProps) {
  const [selectedPreset, setSelectedPreset] = useState(0);
  const [copied, setCopied] = useState(false);
  const [poppedActionKey, setPoppedActionKey] = useState<string | null>(null);

  const friendsReps = friends.reduce((sum, f) => sum + f.weeklyReps, 0);
  const totalCrewReps = userWeeklyReps + friendsReps;
  const meterPct = Math.min(100, Math.round((totalCrewReps / crewWeeklyGoal) * 100));

  const triggerPillPop = (key: string) => {
    setPoppedActionKey(key);
    window.setTimeout(() => {
      setPoppedActionKey((prev) => (prev === key ? null : prev));
    }, 450);
  };

  const handleCopy = () => {
    if (!activeChallenge) return;
    onCopyInvite(activeChallenge.inviteUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <section className="pt-1 repsync-stagger" style={{ animationDelay: '0ms' }}>
        <p className="text-xs font-medium text-[#A4AEA5]">Social beyond group chat</p>
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#F4F7F2] mt-0.5 text-balance">
          Your Micro-Crew
        </h1>
      </section>

      {/* Shared Crew Rep Meter */}
      <section
        aria-label="Shared Crew Rep Meter"
        style={{ animationDelay: '70ms' }}
        className="repsync-stagger repsync-card repsync-card-interactive repsync-card-glow p-4"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#B7FF00]">Shared Crew Rep Meter</p>
            <p className="text-[26px] font-extrabold text-[#F4F7F2] tabular-nums leading-tight mt-1">
              {totalCrewReps}{' '}
              <span className="text-sm font-medium text-[#A4AEA5]">/ {crewWeeklyGoal} reps</span>
            </p>
          </div>
          <span className="text-xs font-bold text-[#B7FF00] tabular-nums">{meterPct}%</span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/[0.08] mt-3 overflow-hidden">
          <div
            className="w-full h-full rounded-full bg-[#B7FF00] origin-left transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${meterPct / 100})` }}
          />
        </div>

        <p className="text-xs text-[#A4AEA5] mt-2.5 leading-relaxed">
          {userName} ({userWeeklyReps}) + Maya, Kabir &amp; Riya ({friendsReps}). Combined weekly micro-reps — zero punitive leaderboards.
        </p>
      </section>

      {/* Friend Activity Cards */}
      <section aria-label="Crew activity" className="space-y-2.5">
        <h2
          className="text-xs font-semibold text-[#A4AEA5] px-0.5 repsync-stagger"
          style={{ animationDelay: '120ms' }}
        >
          Crew check-ins
        </h2>

        {friends.map((friend, idx) => {
          const spotPopped = poppedActionKey === `spot-${friend.id}`;
          const nudgePopped = poppedActionKey === `nudge-${friend.id}`;

          return (
            <article
              key={friend.id}
              style={{ animationDelay: `${150 + idx * 70}ms` }}
              className="repsync-stagger repsync-card repsync-card-interactive p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#B7FF00]/15 border border-[#B7FF00]/30 flex items-center justify-center text-xs font-extrabold text-[#B7FF00] shrink-0">
                    {friend.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F4F7F2] truncate">{friend.name}</p>
                    <div className="flex items-center gap-1.5 text-xs text-[#A4AEA5] truncate">
                      <span className="truncate">{friend.lastActivity}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{friend.timeAgo}</span>
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#F4F7F2] tabular-nums whitespace-nowrap shrink-0">
                  +{friend.weeklyReps} reps
                </span>
              </div>

              {/* Working 1-Tap Pill Actions with Ripple/Pop Micro-Feedback */}
              <div className="flex flex-wrap items-center gap-2 mt-3.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerPillPop(`spot-${friend.id}`);
                    onSpotFriend(friend.id);
                  }}
                  className={`relative min-h-[36px] px-3 rounded-full text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    friend.spotted
                      ? 'bg-white/[0.12] border border-[#B7FF00]/45 text-[#B7FF00] font-semibold'
                      : 'repsync-pill-action'
                  } ${spotPopped ? 'repsync-pill-pop' : ''}`}
                >
                  {spotPopped && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#B7FF00] repsync-pill-ripple"
                    />
                  )}
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{friend.spotted ? 'Spotted' : 'Spot Me'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerPillPop(`nudge-${friend.id}`);
                    onNudgeFriend(friend.id);
                  }}
                  className={`relative min-h-[36px] px-3 rounded-full text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    friend.nudged
                      ? 'bg-white/[0.12] border border-white/25 text-[#F4F7F2] font-semibold'
                      : 'repsync-pill-action'
                  } ${nudgePopped ? 'repsync-pill-pop' : ''}`}
                >
                  {nudgePopped && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#B7FF00] repsync-pill-ripple"
                    />
                  )}
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{friend.nudged ? 'Ping Sent' : 'Nudge'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onJoinSync(friend)}
                  className="repsync-pill-action min-h-[36px] px-3 text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>{friend.syncedWith ? 'Sync Again' : 'Join 5-Min Sync'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* 1-Tap Friend Challenge & Invite Link */}
      <section
        aria-label="1-Tap Friend Challenge"
        style={{ animationDelay: `${160 + friends.length * 70}ms` }}
        className="repsync-stagger repsync-card repsync-card-interactive p-4 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#B7FF00]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-[#F4F7F2]">Create 1-Tap Friend Challenge</h2>
        </div>

        <div className="grid grid-cols-1 gap-1.5">
          {CHALLENGE_PRESETS.map((preset, idx) => (
            <button
              key={preset.title}
              type="button"
              onClick={() => setSelectedPreset(idx)}
              className={`min-h-[40px] px-3 rounded-xl text-left text-xs flex items-center justify-between transition-colors ${
                selectedPreset === idx
                  ? 'bg-[#B7FF00]/15 border border-[#B7FF00]/50 text-[#F4F7F2] font-semibold'
                  : 'bg-white/[0.04] border border-white/[0.08] text-[#A4AEA5] hover:text-[#F4F7F2]'
              }`}
            >
              <span className="truncate">{preset.title}</span>
              <span className="tabular-nums shrink-0 ml-2">{preset.durationLabel}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() =>
            onCreateChallenge(
              CHALLENGE_PRESETS[selectedPreset].title,
              CHALLENGE_PRESETS[selectedPreset].durationLabel
            )
          }
          className="repsync-btn-primary w-full min-h-[46px] text-xs flex items-center justify-center gap-1.5"
        >
          <Link2 className="w-4 h-4" aria-hidden="true" />
          <span>Generate Challenge Invite Link</span>
        </button>

        {activeChallenge && (
          <div className="pt-2 border-t border-white/[0.08] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F4F7F2] truncate">{activeChallenge.title}</span>
              <span className="text-[#A4AEA5] shrink-0">{activeChallenge.durationLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={activeChallenge.inviteUrl}
                aria-label="Challenge invite link"
                className="flex-1 min-w-0 bg-black/40 border border-white/[0.12] rounded-xl px-3 py-2 text-[11px] text-[#A4AEA5] truncate focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="repsync-pill-action min-h-[38px] px-3.5 text-xs flex items-center gap-1 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

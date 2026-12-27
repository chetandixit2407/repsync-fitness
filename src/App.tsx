import React, { useCallback, useEffect, useState } from 'react';
import { AILabDrawer } from './components/AILabDrawer';
import { CheckInView } from './components/CheckInView';
import { CrewView } from './components/CrewView';
import { EntryTransition, type DemoProfileOption } from './components/EntryTransition';
import { PhoneShell } from './components/PhoneShell';
import { SetupModal } from './components/SetupModal';
import { TodayView } from './components/TodayView';
import { WorkoutRunnerModal } from './components/WorkoutRunnerModal';
import {
  GENTLE_SWAP_ROUTINE,
  analyzeCheckInHeuristic,
  createInitialDemoState,
  generateHeuristicRoutine,
} from './data/demoData';
import type {
  AIMode,
  ActiveTab,
  CheckInEntry,
  ComfortOption,
  FriendActivity,
  MicroRoutine,
  PlaceOption,
  RepSyncState,
  TimeOption,
} from './types';

const STORAGE_KEY = 'repsync_demo_state_v1';
const ENTRY_SEEN_KEY = 'repsync_entry_seen_v1';

function loadEntrySeen(): boolean {
  try {
    return window.localStorage.getItem(ENTRY_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadInitialState(): RepSyncState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<RepSyncState>;
    const base = createInitialDemoState();
    if (!parsed || typeof parsed !== 'object' || !parsed.routine || !Array.isArray(parsed.friends)) {
      return base;
    }
    return {
      ...base,
      ...parsed,
      setup: { ...base.setup, ...(parsed.setup ?? {}) },
      aiTrace: { ...base.aiTrace, ...(parsed.aiTrace ?? {}) },
    };
  } catch {
    return createInitialDemoState();
  }
}

export default function App() {
  const [state, setState] = useState<RepSyncState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [showEntry, setShowEntry] = useState<boolean>(() => !loadEntrySeen());
  const [entryRevealCount, setEntryRevealCount] = useState(0);
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [showRunnerModal, setShowRunnerModal] = useState(false);
  const [syncRoutineOverride, setSyncRoutineOverride] = useState<{
    routine: MicroRoutine;
    friendName: string;
    friendId: string;
  } | null>(null);
  const [showAILab, setShowAILab] = useState(false);

  const [serverKeyConfigured, setServerKeyConfigured] = useState(false);
  const [isAdaptingRoutine, setIsAdaptingRoutine] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [isAnalyzingCheckIn, setIsAnalyzingCheckIn] = useState(false);
  const [checkInError, setCheckInError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  // Check server-side Gemini availability on mount without ever exposing keys
  useEffect(() => {
    let cancelled = false;
    fetch('/api/ai/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { serverKeyConfigured?: boolean } | null) => {
        if (!cancelled && data) {
          setServerKeyConfigured(Boolean(data.serverKeyConfigured));
        }
      })
      .catch(() => {
        // Offline / static mode
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Support opening an invite challenge URL directly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const challengeName = params.get('challenge');
    if (challengeName) {
      setActiveTab('crew');
      showToast(`Joined crew invite: ${challengeName}`);
    }
  }, [showToast]);

  const handleResetDemo = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    setActiveTab('today');
    setShowSetupModal(false);
    setShowRunnerModal(false);
    setSyncRoutineOverride(null);
    setSetupError(null);
    setCheckInError(null);
    showToast("Demo reset to Aarav's starter state");
  };

  const handleEnterFromTransition = (profile?: DemoProfileOption) => {
    try {
      window.localStorage.setItem(ENTRY_SEEN_KEY, 'true');
    } catch {
      // Ignore storage errors
    }

    if (profile && profile.name !== state.userName) {
      const nextRoutine = generateHeuristicRoutine(
        profile.timeAvailable,
        profile.place,
        profile.comfort,
        state.missedYesterday
      );
      setState((prev) => ({
        ...prev,
        userName: profile.name,
        setup: {
          timeAvailable: profile.timeAvailable,
          place: profile.place,
          comfort: profile.comfort,
        },
        routine: nextRoutine,
        aiTrace: {
          ...prev.aiTrace,
          lastAction: `Entered Guest Demo as ${profile.name}`,
          promptSummary: `profile=${profile.name}, time=${profile.timeAvailable}m, place=${profile.place}, comfort=${profile.comfort}`,
          timestamp: 'Just now',
        },
      }));
      showToast(`Welcome, ${profile.name} (Guest Demo)`);
    }

    setEntryRevealCount((c) => c + 1);
    setShowEntry(false);
  };

  const handleReplayEntry = () => {
    try {
      window.localStorage.removeItem(ENTRY_SEEN_KEY);
    } catch {
      // Ignore storage errors
    }
    setShowAILab(false);
    setShowEntry(true);
  };

  const handleGenerateRoutine = async (
    time: TimeOption,
    place: PlaceOption,
    comfort: ComfortOption,
    forceOffline?: boolean
  ) => {
    setSetupError(null);
    const useOffline = forceOffline || state.aiMode === 'offline';

    if (useOffline) {
      const startedAt = performance.now();
      const nextRoutine = generateHeuristicRoutine(time, place, comfort, state.missedYesterday);
      const latency = Math.max(2, Math.round(performance.now() - startedAt));

      setState((prev) => ({
        ...prev,
        aiMode: forceOffline ? 'offline' : prev.aiMode,
        setup: { timeAvailable: time, place, comfort },
        routine: nextRoutine,
        completedToday: false,
        aiTrace: {
          lastAction: `Adapted ${time}-min ${place} routine`,
          source: 'offline-heuristic',
          confidence: nextRoutine.confidence,
          latencyMs: latency,
          promptSummary: `time=${time}m, place=${place}, comfort=${comfort}, missedYesterday=${prev.missedYesterday}`,
          adaptationLogic: nextRoutine.adaptationReason,
          timestamp: 'Just now',
        },
      }));
      setShowSetupModal(false);
      showToast(`Updated to ${nextRoutine.title}`);
      return;
    }

    setIsAdaptingRoutine(true);
    try {
      const response = await fetch('/api/ai/adapt-routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeAvailable: time,
          place,
          comfort,
          missedYesterday: state.missedYesterday,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSetupError(data?.message || 'Unable to reach Live Gemini API.');
        setIsAdaptingRoutine(false);
        return;
      }

      const exercises = Array.isArray(data.exercises)
        ? data.exercises.map(
            (ex: { name?: string; durationSec?: number; targetReps?: number; formCue?: string }, idx: number) => ({
              id: `gemini-ex-${Date.now()}-${idx}`,
              name: ex.name || `Gentle Move ${idx + 1}`,
              durationSec: Number(ex.durationSec) || 45,
              targetReps: Number(ex.targetReps) || 8,
              formCue: ex.formCue || 'Move comfortably within your easy range.',
            })
          )
        : [];

      const nextRoutine: MicroRoutine = {
        id: `routine-gemini-${Date.now()}`,
        title: data.title || `${time}-Min ${place} Micro-Flow`,
        subtitle: data.subtitle || `${time} min · ${place} · ${comfort}`,
        durationMin: time,
        place,
        comfort,
        isGentleSwap: false,
        adaptationReason: data.adaptationReason || 'Adapted via Gemini Helium for your current energy.',
        confidence: typeof data.confidence === 'number' ? data.confidence : 0.9,
        source: 'gemini-live',
        exercises,
      };

      setState((prev) => ({
        ...prev,
        setup: { timeAvailable: time, place, comfort },
        routine: nextRoutine,
        completedToday: false,
        aiTrace: {
          lastAction: `Live Gemini adapted ${time}-min ${place} routine`,
          source: 'gemini-live',
          confidence: nextRoutine.confidence,
          latencyMs: Number(data.latencyMs) || 420,
          promptSummary: data.promptUsed || `time=${time}m, place=${place}, comfort=${comfort}`,
          adaptationLogic: nextRoutine.adaptationReason,
          timestamp: 'Just now',
        },
      }));
      setShowSetupModal(false);
      showToast(`Gemini generated: ${nextRoutine.title}`);
    } catch {
      setSetupError('Network error calling /api/ai/adapt-routine. Switch to Offline Heuristic Mode below.');
    } finally {
      setIsAdaptingRoutine(false);
    }
  };

  const handleSwapGentle = () => {
    setState((prev) => ({
      ...prev,
      routine: GENTLE_SWAP_ROUTINE,
      aiTrace: {
        lastAction: 'Guilt-free swap to 3-min stretch & walk',
        source: 'offline-heuristic',
        confidence: 0.96,
        latencyMs: 2,
        promptSummary: 'User tapped "Not today" -> downgraded intensity to 3-min restorative stretch & walk.',
        adaptationLogic: 'Preserves habit loop on low-energy days with zero streak penalty.',
        timestamp: 'Just now',
      },
    }));
    showToast('Rest days count — swapped to a 3-min stretch & walk.');
  };

  const handleRestoreRoutine = () => {
    const restored = generateHeuristicRoutine(
      state.setup.timeAvailable,
      state.setup.place,
      state.setup.comfort,
      state.missedYesterday
    );
    setState((prev) => ({
      ...prev,
      routine: restored,
    }));
    showToast(`Restored ${restored.title}`);
  };

  const handleCompleteSession = (repsLogged: number) => {
    if (syncRoutineOverride) {
      const friendName = syncRoutineOverride.friendName;
      const friendId = syncRoutineOverride.friendId;
      setState((prev) => ({
        ...prev,
        userWeeklyReps: prev.userWeeklyReps + repsLogged,
        friends: prev.friends.map((f) =>
          f.id === friendId
            ? { ...f, syncedWith: true, weeklyReps: f.weeklyReps + 10, timeAgo: 'Just now' }
            : f
        ),
      }));
      setSyncRoutineOverride(null);
      setShowRunnerModal(false);
      showToast(`5-Min Sync complete with ${friendName}! +${repsLogged} crew reps added.`);
      return;
    }

    setState((prev) => ({
      ...prev,
      completedToday: true,
      missedYesterday: false,
      userWeeklyReps: prev.userWeeklyReps + repsLogged,
    }));
    setShowRunnerModal(false);
    showToast(`Nice work, ${state.userName}! +${repsLogged} reps added to your crew meter.`);
  };

  const handleSpotFriend = (friendId: string) => {
    const target = state.friends.find((f) => f.id === friendId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) =>
        f.id === friendId
          ? {
              ...f,
              spotted: true,
              weeklyReps: f.spotted ? f.weeklyReps : f.weeklyReps + 2,
            }
          : f
      ),
    }));
    showToast(`Sent ${target.name} a Spot Me boost!`);
  };

  const handleNudgeFriend = (friendId: string) => {
    const target = state.friends.find((f) => f.id === friendId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      friends: prev.friends.map((f) => (f.id === friendId ? { ...f, nudged: true } : f)),
    }));
    showToast(`Gentle ping sent to ${target.name}: "3 mins counts today!"`);
  };

  const handleJoinSync = (friend: FriendActivity) => {
    const syncRoutine = generateHeuristicRoutine(5, 'Home', 'Nervous beginner', false);
    setSyncRoutineOverride({
      routine: {
        ...syncRoutine,
        title: `5-Min Sync with ${friend.name}`,
        subtitle: `Shared micro-session · Move together at your own pace`,
      },
      friendName: friend.name,
      friendId: friend.id,
    });
    setShowRunnerModal(true);
  };

  const handleCreateChallenge = (title: string, durationLabel: string) => {
    const slug = encodeURIComponent(title);
    const origin = window.location.origin;
    const inviteUrl = `${origin}/?challenge=${slug}`;
    setState((prev) => ({
      ...prev,
      activeChallenge: {
        id: `chal-${Date.now()}`,
        title,
        durationLabel,
        inviteUrl,
        createdAt: 'Just now',
      },
    }));
    showToast('1-Tap Challenge ready — copy link to share!');
  };

  const handleCopyInvite = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Invite link copied to clipboard');
    } catch {
      showToast('Invite link ready — select and copy from the box');
    }
  };

  const handleSubmitCheckIn = async (payload: {
    note: string;
    sampleTitle?: string;
    imageUrl?: string;
    imageBase64?: string;
    mimeType?: string;
    forceOffline?: boolean;
  }) => {
    setCheckInError(null);
    const useOffline = payload.forceOffline || state.aiMode === 'offline';
    const title = payload.sampleTitle || (payload.imageUrl ? 'Meal Photo Check-In' : 'Quick Note Check-In');

    if (useOffline) {
      const startedAt = performance.now();
      const result = analyzeCheckInHeuristic(payload.note, payload.sampleTitle);
      const latency = Math.max(3, Math.round(performance.now() - startedAt));

      const entry: CheckInEntry = {
        id: `checkin-${Date.now()}`,
        timestamp: 'Just now',
        title,
        note: payload.note,
        imageUrl: payload.imageUrl,
        labels: result.labels,
        supportiveNote: result.supportiveNote,
        effortTag: result.effortTag,
        confidence: result.confidence,
        source: 'offline-heuristic',
      };

      setState((prev) => ({
        ...prev,
        aiMode: payload.forceOffline ? 'offline' : prev.aiMode,
        checkIns: [entry, ...prev.checkIns],
        aiTrace: {
          lastAction: `Tagged check-in: ${title}`,
          source: 'offline-heuristic',
          confidence: result.confidence,
          latencyMs: latency,
          promptSummary: result.promptSummary,
          adaptationLogic: 'Qualitative labeling only — calorie math and macro counts intentionally excluded.',
          timestamp: 'Just now',
        },
      }));
      showToast('Check-in logged with qualitative tags');
      return;
    }

    setIsAnalyzingCheckIn(true);
    try {
      const response = await fetch('/api/ai/analyze-checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: payload.note,
          sampleTitle: payload.sampleTitle,
          imageBase64: payload.imageBase64,
          mimeType: payload.mimeType,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setCheckInError(data?.message || 'Live Gemini check-in failed.');
        setIsAnalyzingCheckIn(false);
        return;
      }

      const entry: CheckInEntry = {
        id: `checkin-gemini-${Date.now()}`,
        timestamp: 'Just now',
        title,
        note: payload.note,
        imageUrl: payload.imageUrl,
        labels: Array.isArray(data.labels) ? data.labels : ['Mindful check-in'],
        supportiveNote: data.supportiveNote || 'Logged with zero calorie math.',
        effortTag: data.effortTag || 'Checked in',
        confidence: typeof data.confidence === 'number' ? data.confidence : 0.9,
        source: 'gemini-live',
      };

      setState((prev) => ({
        ...prev,
        checkIns: [entry, ...prev.checkIns],
        aiTrace: {
          lastAction: `Live Gemini tagged: ${title}`,
          source: 'gemini-live',
          confidence: entry.confidence,
          latencyMs: Number(data.latencyMs) || 480,
          promptSummary: data.promptUsed || `Analyze meal/effort note: ${payload.note}`,
          adaptationLogic: 'Gemini Helium qualitative tagging — non-medical, zero calorie math.',
          timestamp: 'Just now',
        },
      }));
      showToast('Gemini tagged your check-in');
    } catch {
      setCheckInError('Network error calling /api/ai/analyze-checkin. Use Offline Heuristic below.');
    } finally {
      setIsAnalyzingCheckIn(false);
    }
  };

  const handleChangeAIMode = (mode: AIMode) => {
    setSetupError(null);
    setCheckInError(null);
    setState((prev) => ({
      ...prev,
      aiMode: mode,
      aiTrace: {
        ...prev.aiTrace,
        lastAction: `Switched engine to ${mode === 'live' ? 'Live Gemini API' : 'Offline Heuristic Mode'}`,
        source: mode === 'live' ? 'gemini-live' : 'offline-heuristic',
        timestamp: 'Just now',
      },
    }));
    showToast(mode === 'live' ? 'Live Gemini API mode selected' : 'Offline Heuristic Mode active');
  };

  const activeOverlay = showEntry ? (
    <EntryTransition
      currentUserName={state.userName}
      onEnterApp={handleEnterFromTransition}
    />
  ) : showRunnerModal ? (
    <WorkoutRunnerModal
      routine={syncRoutineOverride?.routine ?? state.routine}
      syncFriendName={syncRoutineOverride?.friendName}
      onClose={() => {
        setShowRunnerModal(false);
        setSyncRoutineOverride(null);
      }}
      onCompleteSession={handleCompleteSession}
    />
  ) : showSetupModal ? (
    <SetupModal
      initialTime={state.setup.timeAvailable}
      initialPlace={state.setup.place}
      initialComfort={state.setup.comfort}
      aiMode={state.aiMode}
      isLoading={isAdaptingRoutine}
      errorMessage={setupError}
      onClose={() => {
        setShowSetupModal(false);
        setSetupError(null);
      }}
      onGenerate={handleGenerateRoutine}
    />
  ) : showAILab ? (
    <AILabDrawer
      aiMode={state.aiMode}
      serverKeyConfigured={serverKeyConfigured}
      aiTrace={state.aiTrace}
      onChangeMode={handleChangeAIMode}
      onReplayEntry={handleReplayEntry}
      onClose={() => setShowAILab(false)}
    />
  ) : null;

  return (
    <PhoneShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onOpenAILab={() => setShowAILab(true)}
      onResetDemo={handleResetDemo}
      aiMode={state.aiMode}
      toastMessage={toastMessage}
      overlay={activeOverlay}
    >
      <div key={`reveal-${entryRevealCount}`}>
        {activeTab === 'today' && (
        <TodayView
          state={state}
          onOpenSetup={() => {
            setSetupError(null);
            setShowSetupModal(true);
          }}
          onStartSession={() => {
            setSyncRoutineOverride(null);
            setShowRunnerModal(true);
          }}
          onSwapGentle={handleSwapGentle}
          onRestoreRoutine={handleRestoreRoutine}
          onDismissBanner={() =>
            setState((prev) => ({
              ...prev,
              bannerDismissed: true,
            }))
          }
          onSimulateMissedDay={() => {
            setState((prev) => ({
              ...prev,
              missedYesterday: true,
              bannerDismissed: false,
              completedToday: false,
            }));
            showToast('Showing no-guilt missed-day comeback banner');
          }}
        />
      )}

      {activeTab === 'crew' && (
        <CrewView
          userName={state.userName}
          userWeeklyReps={state.userWeeklyReps}
          crewWeeklyGoal={state.crewWeeklyGoal}
          friends={state.friends}
          activeChallenge={state.activeChallenge}
          onSpotFriend={handleSpotFriend}
          onNudgeFriend={handleNudgeFriend}
          onJoinSync={handleJoinSync}
          onCreateChallenge={handleCreateChallenge}
          onCopyInvite={handleCopyInvite}
        />
      )}

      {activeTab === 'checkin' && (
        <CheckInView
          aiMode={state.aiMode}
          checkIns={state.checkIns}
          isAnalyzing={isAnalyzingCheckIn}
          errorMessage={checkInError}
          onSubmitCheckIn={handleSubmitCheckIn}
        />
      )}
      </div>
    </PhoneShell>
  );
}

export type ActiveTab = 'today' | 'crew' | 'checkin';

export type TimeOption = 5 | 10 | 15;
export type PlaceOption = 'Home' | 'Gym' | 'Park';
export type ComfortOption = 'Nervous beginner' | 'Some experience';
export type AIMode = 'offline' | 'live';

export interface ExerciseStep {
  id: string;
  name: string;
  durationSec: number;
  targetReps: number;
  formCue: string;
}

export interface MicroRoutine {
  id: string;
  title: string;
  subtitle: string;
  durationMin: number;
  place: PlaceOption;
  comfort: ComfortOption;
  isGentleSwap: boolean;
  adaptationReason: string;
  confidence: number;
  source: 'offline-heuristic' | 'gemini-live';
  exercises: ExerciseStep[];
}

export interface FriendActivity {
  id: string;
  name: string;
  initials: string;
  lastActivity: string;
  timeAgo: string;
  weeklyReps: number;
  spotted: boolean;
  nudged: boolean;
  syncedWith: boolean;
}

export interface CrewChallenge {
  id: string;
  title: string;
  durationLabel: string;
  inviteUrl: string;
  createdAt: string;
}

export interface CheckInEntry {
  id: string;
  timestamp: string;
  title: string;
  note: string;
  imageUrl?: string;
  labels: string[];
  supportiveNote: string;
  effortTag: string;
  confidence: number;
  source: 'offline-heuristic' | 'gemini-live';
}

export interface AILabTrace {
  lastAction: string;
  source: 'offline-heuristic' | 'gemini-live';
  confidence: number;
  latencyMs: number;
  promptSummary: string;
  adaptationLogic: string;
  timestamp: string;
}

export interface RepSyncState {
  userName: string;
  missedYesterday: boolean;
  bannerDismissed: boolean;
  completedToday: boolean;
  userWeeklyReps: number;
  crewWeeklyGoal: number;
  setup: {
    timeAvailable: TimeOption;
    place: PlaceOption;
    comfort: ComfortOption;
  };
  routine: MicroRoutine;
  friends: FriendActivity[];
  activeChallenge: CrewChallenge | null;
  checkIns: CheckInEntry[];
  aiMode: AIMode;
  aiTrace: AILabTrace;
}

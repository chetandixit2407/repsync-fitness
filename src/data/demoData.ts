import type {
  CheckInEntry,
  ComfortOption,
  FriendActivity,
  MicroRoutine,
  PlaceOption,
  RepSyncState,
  TimeOption,
} from '../types';

export interface SampleMeal {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  defaultNote: string;
  defaultLabels: string[];
  defaultSupportiveNote: string;
  defaultEffortTag: string;
}

export const SAMPLE_MEALS: SampleMeal[] = [
  {
    id: 'meal-dal-paneer',
    title: 'Dal, Rice & Paneer Bowl',
    caption: 'Home-cooked lunch with cucumber salad',
    imageUrl: '/src/assets/images/meal_home_protein_1798362946140.jpg',
    defaultNote: 'Home-style dal tadka, jeera rice, grilled paneer and cucumber salad.',
    defaultLabels: ['Home-style protein + fiber', 'Balanced comfort plate', 'Fresh crunch'],
    defaultSupportiveNote:
      'Steady energy from lentils, paneer, and crisp veggies — a grounding meal before or after a 10-min session.',
    defaultEffortTag: 'Nourished',
  },
  {
    id: 'meal-oats-fruit',
    title: 'Oats, Banana & Almonds',
    caption: 'Morning bowl with a glass of water',
    imageUrl: '/src/assets/images/meal_oats_fruit_1798362950475.jpg',
    defaultNote: 'Warm oats with banana, berries, chia and water.',
    defaultLabels: ['Hydration check', 'Gentle morning fuel', 'Slow-release energy'],
    defaultSupportiveNote:
      'Great hydration pairing alongside fruit and oats. Easy on digestion if you want to move soon.',
    defaultEffortTag: 'Hydrated',
  },
  {
    id: 'meal-makhana-chai',
    title: 'Roasted Makhana & Chai',
    caption: 'Light afternoon desk break',
    imageUrl: '/src/assets/images/meal_roasted_snack_1798362951837.jpg',
    defaultNote: 'Light roasted makhana, peanuts and evening chai.',
    defaultLabels: ['Light snack', 'Mindful tea break', 'Quick recharge'],
    defaultSupportiveNote:
      'Nice pause in your day. Pair this with a 3-min shoulder roll or short walk whenever you feel ready.',
    defaultEffortTag: 'Recharged',
  },
];

export const GENTLE_SWAP_ROUTINE: MicroRoutine = {
  id: 'routine-gentle-swap',
  title: '3-Min Gentle Stretch & Walk',
  subtitle: 'Guilt-free recovery swap · Zero pressure',
  durationMin: 3,
  place: 'Home',
  comfort: 'Nervous beginner',
  isGentleSwap: true,
  adaptationReason:
    'Swapped from full circuit to a 3-minute restorative flow so rest days keep momentum without fatigue.',
  confidence: 0.96,
  source: 'offline-heuristic',
  exercises: [
    {
      id: 'ex-neck-rolls',
      name: 'Slow Shoulder & Neck Circles',
      durationSec: 60,
      targetReps: 8,
      formCue: 'Drop your shoulders away from your ears and breathe out slowly on each circle.',
    },
    {
      id: 'ex-hallway-walk',
      name: 'Easy Room or Hallway Walk',
      durationSec: 60,
      targetReps: 1,
      formCue: 'Keep an unhurried pace — just enough movement to wake up your legs.',
    },
    {
      id: 'ex-reach-breathe',
      name: 'Overhead Reach & Rib Stretch',
      durationSec: 60,
      targetReps: 6,
      formCue: 'Reach one arm gently upward without locking your lower back.',
    },
  ],
};

export function generateHeuristicRoutine(
  timeAvailable: TimeOption,
  place: PlaceOption,
  comfort: ComfortOption,
  missedYesterday: boolean
): MicroRoutine {
  const isBeginner = comfort === 'Nervous beginner';
  const stepSec = timeAvailable === 5 ? 35 : timeAvailable === 10 ? 45 : 60;

  if (place === 'Park') {
    return {
      id: `routine-park-${timeAvailable}`,
      title: `${timeAvailable}-Min ${isBeginner ? 'Easy Park Loop' : 'Park Bench Flow'}`,
      subtitle: `${timeAvailable} min · Park · ${isBeginner ? 'Low-impact pace' : 'Steady pace'}`,
      durationMin: timeAvailable,
      place,
      comfort,
      isGentleSwap: false,
      adaptationReason: `Tailored for ${timeAvailable} min outdoors at the Park (${comfort})${missedYesterday ? ' with a welcoming comeback pace' : ''}.`,
      confidence: 0.91,
      source: 'offline-heuristic',
      exercises: [
        {
          id: 'park-1',
          name: 'Brisk Warm-Up Stroll',
          durationSec: stepSec,
          targetReps: 1,
          formCue: 'Swing arms naturally and land softly on mid-foot.',
        },
        {
          id: 'park-2',
          name: isBeginner ? 'Bench Incline Push-Ups' : 'Park Bench Push-Ups',
          durationSec: stepSec,
          targetReps: isBeginner ? 8 : 12,
          formCue: 'Keep elbows tucked at 45° and brace your core lightly before lowering.',
        },
        {
          id: 'park-3',
          name: isBeginner ? 'Bench Sit-to-Stands' : 'Step-Ups on Low Curb',
          durationSec: stepSec,
          targetReps: isBeginner ? 8 : 12,
          formCue: 'Push through your whole foot and keep knees tracking over your second toe.',
        },
        {
          id: 'park-4',
          name: 'Standing Calf Raises & Breath',
          durationSec: stepSec,
          targetReps: 12,
          formCue: 'Hold onto the bench lightly for balance and lower slowly.',
        },
      ],
    };
  }

  if (place === 'Gym') {
    return {
      id: `routine-gym-${timeAvailable}`,
      title: `${timeAvailable}-Min ${isBeginner ? 'Comfort-First Gym Starter' : 'Compact Gym Circuit'}`,
      subtitle: `${timeAvailable} min · Gym · ${isBeginner ? 'Light & approachable' : 'Controlled tempo'}`,
      durationMin: timeAvailable,
      place,
      comfort,
      isGentleSwap: false,
      adaptationReason: `Tailored for ${timeAvailable} min at the Gym (${comfort}) using approachable stations.`,
      confidence: 0.9,
      source: 'offline-heuristic',
      exercises: [
        {
          id: 'gym-1',
          name: 'Easy Treadmill or Bike Warm-Up',
          durationSec: stepSec,
          targetReps: 1,
          formCue: 'Pick a conversational pace where you can speak a full sentence comfortably.',
        },
        {
          id: 'gym-2',
          name: isBeginner ? 'Supported Goblet Box Squat' : 'Goblet Squat (Light Dumbbell)',
          durationSec: stepSec,
          targetReps: isBeginner ? 8 : 12,
          formCue: 'Hold weight close to your chest and stop at a depth that feels steady.',
        },
        {
          id: 'gym-3',
          name: 'Cable or Band Chest Press',
          durationSec: stepSec,
          targetReps: 10,
          formCue: 'Keep shoulder blades softly pressed back without shrugging.',
        },
        {
          id: 'gym-4',
          name: 'Light Seated Row',
          durationSec: stepSec,
          targetReps: 10,
          formCue: 'Lead with your elbows and pause briefly as your hands reach your ribs.',
        },
      ],
    };
  }

  return {
    id: `routine-home-${timeAvailable}`,
    title: `${timeAvailable}-Min ${isBeginner ? 'Beginner Home Circuit' : 'Energizing Home Flow'}`,
    subtitle: `${timeAvailable} min · Home · No equipment`,
    durationMin: timeAvailable,
    place,
    comfort,
    isGentleSwap: false,
    adaptationReason: `Tailored for ${timeAvailable} min at Home (${comfort})${missedYesterday ? ' with a low-friction restart' : ''}.`,
    confidence: 0.94,
    source: 'offline-heuristic',
    exercises: [
      {
        id: 'home-1',
        name: 'March in Place & Arm Swings',
        durationSec: stepSec,
        targetReps: 20,
        formCue: 'Lift knees only as high as feels comfortable while relaxing your jaw.',
      },
      {
        id: 'home-2',
        name: isBeginner ? 'Wall Push-Ups' : 'Incline Counter Push-Ups',
        durationSec: stepSec,
        targetReps: isBeginner ? 8 : 12,
        formCue: 'Keep elbows softly tucked at 45° — stop anytime your shoulders feel tight.',
      },
      {
        id: 'home-3',
        name: isBeginner ? 'Chair Sit-to-Stands' : 'Bodyweight Squats',
        durationSec: stepSec,
        targetReps: isBeginner ? 8 : 12,
        formCue: 'Send hips back gently like sitting onto a chair behind you.',
      },
      {
        id: 'home-4',
        name: 'Standing Glute Squeeze & Side Stretch',
        durationSec: stepSec,
        targetReps: 10,
        formCue: 'Exhale as you reach overhead and keep both feet grounded.',
      },
    ],
  };
}

export function analyzeCheckInHeuristic(note: string, sampleTitle?: string): {
  labels: string[];
  supportiveNote: string;
  effortTag: string;
  confidence: number;
  promptSummary: string;
} {
  const combined = `${sampleTitle ?? ''} ${note}`.toLowerCase();
  const labels: string[] = [];

  if (/dal|paneer|egg|chicken|tofu|fish|protein|lentil|rajma|chana|curd|yogurt/.test(combined)) {
    labels.push('Home-style protein + fiber');
  }
  if (/water|chai|tea|coconut|juice|smoothie|hydrat|glass|lime/.test(combined)) {
    labels.push('Hydration check');
  }
  if (/fruit|banana|apple|berry|oats|salad|cucumber|veg|greens/.test(combined)) {
    labels.push('Whole-food steady energy');
  }
  if (/makhana|peanut|snack|biscuit|toast|light|nuts/.test(combined)) {
    labels.push('Light snack');
  }
  if (/walk|stretch|tired|sore|low energy|rest|sleep|yoga/.test(combined)) {
    labels.push('Gentle recovery');
  }

  if (labels.length === 0) {
    labels.push('Mindful check-in', 'Everyday balance');
  }

  const uniqueLabels = Array.from(new Set(labels)).slice(0, 3);

  let supportiveNote =
    'Logged with zero calorie math. Noticing how food and movement make you feel is enough today.';
  let effortTag = 'Checked in';

  if (uniqueLabels.includes('Home-style protein + fiber')) {
    supportiveNote =
      'Great mix of comfort and nourishment — plenty of steady fuel for a short mobility or rep session later.';
    effortTag = 'Nourished';
  } else if (uniqueLabels.includes('Hydration check')) {
    supportiveNote =
      'Staying hydrated supports energy more than perfection ever will. Take an easy 3-minute stretch if you want.';
    effortTag = 'Hydrated';
  } else if (uniqueLabels.includes('Gentle recovery')) {
    supportiveNote =
      'Listening to low-energy signals is smart pacing. Rest and light movement both keep your crew habit alive.';
    effortTag = 'Paced well';
  }

  return {
    labels: uniqueLabels,
    supportiveNote,
    effortTag,
    confidence: 0.88,
    promptSummary: `Deterministic keyword + meal-context heuristic matched [${uniqueLabels.join(', ')}] with zero calorie math.`,
  };
}

export const INITIAL_FRIENDS: FriendActivity[] = [
  {
    id: 'friend-maya',
    name: 'Maya',
    initials: 'MY',
    lastActivity: 'Home mobility',
    timeAgo: '14m ago',
    weeklyReps: 42,
    spotted: false,
    nudged: false,
    syncedWith: false,
  },
  {
    id: 'friend-kabir',
    name: 'Kabir',
    initials: 'KB',
    lastActivity: '5-min desk walk',
    timeAgo: '1h ago',
    weeklyReps: 38,
    spotted: false,
    nudged: false,
    syncedWith: false,
  },
  {
    id: 'friend-riya',
    name: 'Riya',
    initials: 'RY',
    lastActivity: 'Park bench squats',
    timeAgo: '3h ago',
    weeklyReps: 44,
    spotted: false,
    nudged: false,
    syncedWith: false,
  },
];

export const INITIAL_CHECKINS: CheckInEntry[] = [
  {
    id: 'checkin-initial-1',
    timestamp: 'Earlier today',
    title: 'Dal, Rice & Paneer Bowl',
    note: 'Home-style lunch before afternoon work.',
    imageUrl: SAMPLE_MEALS[0].imageUrl,
    labels: ['Home-style protein + fiber', 'Balanced comfort plate'],
    supportiveNote:
      'Steady energy from lentils, paneer, and crisp veggies — a grounding meal before a short session.',
    effortTag: 'Nourished',
    confidence: 0.91,
    source: 'offline-heuristic',
  },
];

export function createInitialDemoState(): RepSyncState {
  const defaultSetup = {
    timeAvailable: 10 as TimeOption,
    place: 'Home' as PlaceOption,
    comfort: 'Nervous beginner' as ComfortOption,
  };

  return {
    userName: 'Aarav',
    missedYesterday: true,
    bannerDismissed: false,
    completedToday: false,
    userWeeklyReps: 18,
    crewWeeklyGoal: 200,
    setup: defaultSetup,
    routine: generateHeuristicRoutine(
      defaultSetup.timeAvailable,
      defaultSetup.place,
      defaultSetup.comfort,
      true
    ),
    friends: INITIAL_FRIENDS,
    activeChallenge: null,
    checkIns: INITIAL_CHECKINS,
    aiMode: 'offline',
    aiTrace: {
      lastAction: 'Initialized 60s Starter Demo',
      source: 'offline-heuristic',
      confidence: 0.94,
      latencyMs: 4,
      promptSummary:
        'time=10m, place=Home, comfort=Nervous beginner, missedYesterday=true -> gentle 4-step circuit',
      adaptationLogic:
        'Prioritizes low-barrier movements (wall push-ups, chair sit-to-stands) and removes streak penalties.',
      timestamp: 'Just now',
    },
  };
}

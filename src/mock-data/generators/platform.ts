import type { CoachMessage, CoachSession } from '@/features/coach/stores/coach-store';
import type { CommunityComment, CommunityPost } from '@/features/community/stores/community-store';
import type { AppNotification } from '@/features/dashboard/data/mock-notifications';
import type { ChallengeEnrollment } from '@/features/challenges/stores/challenge-store';
import type { MealPlanDay } from '@/features/nutrition/stores/nutrition-store';
import type { ActivityItem } from '@/features/child/data/mock-activity';
import type { MockChildProfile, MockMotherProfile } from '@/mock-data/types';
import { getChildAgeContext } from '@/mock-data/age';
import { addDays, seededInt, seededRandom, toDateString, toIso } from '@/mock-data/date-utils';
import { MOCK_MOTHERS } from '@/mock-data/personas';

const COACH_TOPICS = [
  { title: 'Sleep regression at 4 months', preview: 'Waking every 2 hours…' },
  { title: 'Starting solids safely', preview: 'Ready for avocado at 6 months?' },
  { title: 'Postpartum anxiety', preview: 'Feeling on edge since delivery…' },
  { title: 'Twin feeding schedule', preview: 'Staggered feeds vs tandem…' },
  { title: 'Premature development milestones', preview: 'Using corrected age for rolling…' },
  { title: 'Toddler tantrums', preview: 'Meltdowns at bedtime…' },
  { title: 'Teen sleep and screens', preview: 'Phone use after 10pm…' },
  { title: 'Pelvic floor recovery', preview: 'When to resume exercise…' },
];

const USER_MSGS = [
  'Is this normal for their age?',
  'What should I try tonight?',
  'How do I know if we need to call the pediatrician?',
  'Any tips for our routine?',
  'We tried that already — what else can help?',
];

const ASSISTANT_SNIPPETS = [
  'That sounds really hard — you are doing more than you think.',
  'For age-appropriate expectations, watch for steady progress over single days.',
  'A simple wind-down sequence can help: dim lights, feed, song, crib awake-but-drowsy.',
  'With corrected age, compare milestones to adjusted timing rather than birth date alone.',
  'If symptoms worsen or you see red flags, contact your clinician promptly.',
];

export function generateCoachSessions(
  userId: string,
  childProfiles: MockChildProfile[]
): { sessions: CoachSession[]; messages: CoachMessage[] } {
  const sessions: CoachSession[] = [];
  const messages: CoachMessage[] = [];
  const sessionCount = 6 + seededInt(userId, 0, 4);

  for (let i = 0; i < sessionCount; i++) {
    const topic = COACH_TOPICS[(i + seededInt(userId, 0, 3)) % COACH_TOPICS.length];
    const child = childProfiles[i % Math.max(childProfiles.length, 1)];
    const sessionId = `cs-${userId.slice(0, 8)}-${i + 1}`;
    const updatedAt = addDays(new Date(), -(i * 3 + seededInt(`${userId}-${i}`, 0, 2)));

    sessions.push({
      id: sessionId,
      title: topic.title,
      childId: child?.id,
      tone: i % 3 === 0 ? 'concise' : 'warm',
      mode: child?.isPremature ? 'milestone_deepdive' : 'default',
      archived: i > 4,
      updatedAt: toIso(updatedAt),
      preview: topic.preview,
    });

    const msgCount = 2 + seededInt(`${sessionId}-mc`, 0, 4);
    for (let m = 0; m < msgCount; m++) {
      const createdAt = addDays(updatedAt, -msgCount + m);
      const role = m % 2 === 0 ? 'assistant' : 'user';
      messages.push({
        id: `cm-${sessionId}-${m}`,
        sessionId,
        role,
        content:
          role === 'user'
            ? USER_MSGS[m % USER_MSGS.length]
            : ASSISTANT_SNIPPETS[m % ASSISTANT_SNIPPETS.length],
        createdAt: toIso(createdAt),
      });
    }
  }

  return { sessions, messages };
}

const COMMUNITY_SNIPPETS = [
  'First week home and feeling overwhelmed. Any tips for establishing a routine with a newborn?',
  'Started solids at 6 months — baby loves avocado! What were your first foods?',
  'Pelvic floor physio changed my postpartum recovery. Highly recommend seeing one!',
  'NICU graduate twins — how do you manage synchronized feeds?',
  'Teen starting drivers ed and sleep has gotten worse. Anyone else?',
  'Preschooler refuses vegetables unless they are hidden in smoothies.',
  'Cluster feeding at 6 weeks — does it ever end?',
  'Best stroller for city sidewalks with two kids?',
];

export function generateCommunityPosts(userId: string, authorName: string): {
  posts: CommunityPost[];
  comments: CommunityComment[];
} {
  const posts: CommunityPost[] = [];
  const comments: CommunityComment[] = [];
  const categories: CommunityPost['category'][] = [
    'newborn',
    'nutrition',
    'health',
    'mental_health',
    'newborn',
    'nutrition',
    'health',
    'mental_health',
  ];

  for (let i = 0; i < COMMUNITY_SNIPPETS.length; i++) {
    const seed = `${userId}-post-${i}`;
    const postId = `p-${userId.slice(0, 8)}-${i + 1}`;
    const isMine = i % 4 === 0;
    const createdAt = addDays(new Date(), -(i * 4 + seededInt(seed, 0, 3)));

    posts.push({
      id: postId,
      author: isMine ? 'You' : MOCK_MOTHERS[i % MOCK_MOTHERS.length].fullName.split(' ')[0] + ' M.',
      authorId: isMine ? 'me' : `u-${i + 1}`,
      isAnonymous: i === 5,
      content: COMMUNITY_SNIPPETS[i],
      category: categories[i % categories.length],
      likes: seededInt(seed, 4, 48),
      likedByMe: i % 3 === 0,
      commentCount: seededInt(seed, 1, 5),
      createdAt: toIso(createdAt),
      savedByMe: i % 5 === 0,
    });

    const commentCount = seededInt(seed, 1, 3);
    for (let c = 0; c < commentCount; c++) {
      comments.push({
        id: `c-${postId}-${c}`,
        postId,
        author: c === 0 && isMine ? 'You' : 'Community member',
        authorId: c === 0 && isMine ? 'me' : `uc-${i}-${c}`,
        content:
          c === 0
            ? 'We had the same experience — hang in there!'
            : 'Ask your pediatrician if you are unsure; better safe than sorry.',
        likes: seededInt(`${seed}-c${c}`, 0, 12),
        createdAt: toIso(addDays(createdAt, c + 1)),
      });
    }
  }

  return { posts, comments };
}

export function generateNotifications(
  childProfiles: MockChildProfile[]
): AppNotification[] {
  const notifications: AppNotification[] = [];
  const child = childProfiles[0];
  const templates = [
    {
      title: 'Milestone approaching',
      body: `${child?.name ?? 'Your baby'} may be ready for supported sitting soon.`,
      category: 'milestone' as const,
      route: '/(app)/(tabs)/child',
    },
    {
      title: 'Vaccine reminder',
      body: 'Wellness visit coming up — review the schedule with your pediatrician.',
      category: 'vaccine' as const,
      route: '/(app)/child/vaccinations',
    },
    {
      title: 'Community reply',
      body: 'Someone replied to your post about sleep routines.',
      category: 'community' as const,
      route: '/(app)/(tabs)/community',
    },
    {
      title: 'Coach tip',
      body: 'Try a 5-minute wind-down routine before naps to ease transitions.',
      category: 'coach' as const,
      route: '/(app)/(tabs)/coach',
    },
    {
      title: 'Challenge check-in',
      body: 'Day 12 of your postpartum core program — keep going!',
      category: 'coach' as const,
      route: '/(app)/challenges/active',
    },
    {
      title: 'Growth check',
      body: 'It has been 30 days since the last measurement.',
      category: 'milestone' as const,
      route: '/(app)/child/growth',
    },
  ];

  for (let i = 0; i < 40; i++) {
    const tpl = templates[i % templates.length];
    const createdAt = addDays(new Date(), -Math.floor(i / 2));
    createdAt.setHours(seededInt(`n-${i}`, 7, 20), seededInt(`n-${i}-m`, 0, 59), 0, 0);

    notifications.push({
      id: `n-${i + 1}`,
      title: tpl.title,
      body: tpl.body,
      category: tpl.category,
      createdAt: toIso(createdAt),
      read: i > 6,
      route: tpl.route,
    });
  }

  return notifications.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function generateChallengeEnrollments(userId: string): ChallengeEnrollment[] {
  const started = addDays(new Date(), -45);
  const completionDates: string[] = [];
  for (let d = 0; d < 12; d++) {
    completionDates.push(toDateString(addDays(started, d * 2)));
  }

  return [
    {
      challengeId: 'gentle-recovery-week1',
      startedAt: toIso(addDays(new Date(), -120)),
      currentDay: 7,
      completedDayIndices: [0, 1, 2, 3, 4, 5, 6],
      completionDates: completionDates.slice(0, 7),
      status: 'completed',
      streak: 7,
      completedAt: toIso(addDays(started, 14)),
    },
    {
      challengeId: 'postpartum-core-30',
      startedAt: toIso(started),
      currentDay: 13,
      completedDayIndices: Array.from({ length: 12 }, (_, i) => i),
      completionDates,
      status: 'active',
      streak: 5,
      lastCompletedDate: toDateString(addDays(new Date(), -1)),
    },
    {
      challengeId: 'pelvic-floor-14',
      startedAt: toIso(addDays(new Date(), -200)),
      currentDay: 14,
      completedDayIndices: Array.from({ length: 14 }, (_, i) => i),
      completionDates: Array.from({ length: 14 }, (_, i) => toDateString(addDays(new Date(), -220 + i))),
      status: 'completed',
      streak: 14,
      completedAt: toIso(addDays(new Date(), -186)),
    },
  ];
}

export const MEAL_PLAN_TEMPLATES: MealPlanDay[] = [
  { day: 'Mon', breakfast: 'Oatmeal with berries', lunch: 'Grilled chicken salad', dinner: 'Salmon with quinoa', snack: 'Greek yogurt' },
  { day: 'Tue', breakfast: 'Scrambled eggs & toast', lunch: 'Lentil soup', dinner: 'Turkey stir-fry', snack: 'Apple & almond butter' },
  { day: 'Wed', breakfast: 'Smoothie bowl', lunch: 'Whole-grain wrap', dinner: 'Baked cod & veggies', snack: 'Hummus & carrots' },
  { day: 'Thu', breakfast: 'Avocado toast', lunch: 'Quinoa bowl', dinner: 'Chicken curry', snack: 'Trail mix' },
  { day: 'Fri', breakfast: 'Pancakes & fruit', lunch: 'Tuna salad', dinner: 'Pasta primavera', snack: 'Cheese & crackers' },
  { day: 'Sat', breakfast: 'French toast', lunch: 'Leftover pasta', dinner: 'Homemade pizza', snack: 'Dark chocolate' },
  { day: 'Sun', breakfast: 'Bagel & cream cheese', lunch: 'Roast chicken', dinner: 'Soup & bread', snack: 'Popcorn' },
];

export interface MotherExerciseLog {
  id: string;
  motherId: string;
  loggedAt: string;
  activityName: string;
  durationMinutes: number;
  intensity: 'light' | 'moderate' | 'vigorous';
  caloriesBurned: number;
  notes?: string;
}

export interface MotherWeightLog {
  id: string;
  motherId: string;
  loggedAt: string;
  weightKg: number;
  mood: number;
  sleepHours: number;
  energyLevel: number;
  notes?: string;
}

export function generateMotherExerciseLogs(mother: MockMotherProfile): MotherExerciseLog[] {
  const logs: MotherExerciseLog[] = [];
  const activities = [
    'Postpartum walk',
    'Pelvic floor exercises',
    'Yoga flow',
    'Stationary bike',
    'Strength training',
    'Swimming',
    'Pilates',
  ];

  for (let w = 0; w < 104; w++) {
    if (seededRandom(`${mother.id}-ex-${w}`) > 0.45) continue;
    const loggedAt = addDays(new Date(), -w * 7);
    const activity = activities[seededInt(`${mother.id}-a-${w}`, 0, activities.length - 1)];
    logs.push({
      id: `ex-${mother.id.slice(0, 8)}-${w}`,
      motherId: mother.id,
      loggedAt: toIso(loggedAt),
      activityName: activity,
      durationMinutes: seededInt(`${mother.id}-d-${w}`, 15, 55),
      intensity: w < 12 ? 'light' : seededRandom(`${mother.id}-i-${w}`) > 0.5 ? 'moderate' : 'light',
      caloriesBurned: seededInt(`${mother.id}-c-${w}`, 80, 320),
      notes: w < 8 ? 'Cleared by provider' : undefined,
    });
  }

  return logs.sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
}

export function generateMotherWeightLogs(mother: MockMotherProfile): MotherWeightLog[] {
  const logs: MotherWeightLog[] = [];
  const startWeight = mother.currentWeightKg ?? 68;
  const weeks = mother.weeksPostpartum ?? 52;

  for (let w = 0; w <= Math.min(weeks + 52, 156); w++) {
    const loggedAt = addDays(new Date(mother.memberSince), w * 7);
    if (loggedAt > new Date()) break;
    const seed = `${mother.id}-w-${w}`;
    const trend = w < 12 ? 0.15 : -0.08;
    const weight = Math.round((startWeight + (12 - w) * trend + seededRandom(seed) * 0.4) * 10) / 10;

    logs.push({
      id: `wl-${mother.id.slice(0, 8)}-${w}`,
      motherId: mother.id,
      loggedAt: toDateString(loggedAt),
      weightKg: weight,
      mood: seededInt(seed, 2, 5),
      sleepHours: Math.round((5.5 + seededRandom(`${seed}-s`) * 3) * 10) / 10,
      energyLevel: seededInt(`${seed}-e`, 2, 5),
      notes: w === 0 ? 'First check-in after delivery' : undefined,
    });
  }

  return logs.reverse();
}

export function generateActivityFeed(profile: MockChildProfile): ActivityItem[] {
  const ctx = getChildAgeContext(profile.birthDate, {
    gestationalWeeksAtBirth: profile.gestationalWeeksAtBirth,
    isPremature: profile.isPremature,
  });
  const items: ActivityItem[] = [];

  if (ctx.lifeStage !== 'teen' && ctx.lifeStage !== 'child') {
    items.push({
      id: `act-${profile.id}-feed`,
      type: 'feed',
      title: ctx.lifeStage === 'toddler' ? 'Snack' : 'Bottle feed',
      subtitle: `${seededInt(profile.id, 90, 150)} ml · logged for ${profile.name}`,
      emoji: '🍼',
      occurredAt: toIso(addDays(new Date(), 0)),
    });
  }

  items.push({
    id: `act-${profile.id}-sleep`,
    type: 'sleep',
    title: ctx.lifeStage === 'teen' ? 'Night sleep' : 'Afternoon nap',
    subtitle: ctx.lifeStage === 'teen' ? '7h 45m' : '1h 20m',
    emoji: '😴',
    occurredAt: toIso(addDays(new Date(), -1)),
  });

  if (ctx.ageMonths < 36) {
    items.push({
      id: `act-${profile.id}-diaper`,
      type: 'diaper',
      title: 'Diaper change',
      subtitle: 'Wet',
      emoji: '🧷',
      occurredAt: toIso(addDays(new Date(), -1)),
    });
  }

  if (profile.isPremature) {
    items.push({
      id: `act-${profile.id}-health`,
      type: 'health',
      title: 'Corrected age check',
      subtitle: `${ctx.correctedAgeMonths} months corrected`,
      emoji: '🩺',
      occurredAt: toIso(addDays(new Date(), -3)),
    });
  }

  return items;
}

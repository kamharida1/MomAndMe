import { getChildAgeContext } from '@/mock-data/age';
import {
  addDays,
  addMonths,
  seededInt,
  seededRandom,
  toDateString,
  toIso,
} from '@/mock-data/date-utils';
import type { MockChildProfile } from '@/mock-data/types';
import type { GrowthMeasurement } from '@/features/growth/stores/growth-store';
import type { FeedLog, FeedType } from '@/features/feeding/stores/feeding-store';
import type { SleepLog, SleepQuality } from '@/features/sleep/stores/sleep-store';
import type { Routine, RoutineType } from '@/features/routines/stores/routine-store';
import type { VaccineRecord } from '@/features/vaccinations/stores/vaccine-store';

function profileContext(profile: MockChildProfile) {
  return getChildAgeContext(profile.birthDate, {
    gestationalWeeksAtBirth: profile.gestationalWeeksAtBirth,
    isPremature: profile.isPremature,
  });
}

function baselineWeightKg(profile: MockChildProfile): number {
  if (profile.birthWeightKg) return profile.birthWeightKg;
  const ctx = profileContext(profile);
  if (ctx.lifeStage === 'teen') return 3.6;
  if (ctx.lifeStage === 'child') return 3.4;
  return 3.2;
}

function baselineHeightCm(profile: MockChildProfile): number {
  if (profile.birthHeightCm) return profile.birthHeightCm;
  return 50;
}

export function generateGrowthHistory(profile: MockChildProfile): GrowthMeasurement[] {
  const ctx = profileContext(profile);
  const records: GrowthMeasurement[] = [];
  const birth = ctx.birthDate;
  const now = new Date();

  const intervalMonths =
    ctx.ageMonths <= 24 ? 1 : ctx.ageMonths <= 60 ? 3 : ctx.ageMonths <= 156 ? 6 : 12;

  let month = 0;
  let weight = baselineWeightKg(profile);
  let height = baselineHeightCm(profile);
  let head = profile.birthHeadCm ?? 34;

  while (addMonths(birth, month) <= now) {
    const date = addMonths(birth, month);
    const seed = `${profile.id}-growth-${month}`;

    if (month === 0 || month % intervalMonths === 0 || month === ctx.ageMonths) {
      if (month > 0) {
        const monthlyGain =
          month < 6 ? 0.6 + seededRandom(seed) * 0.25 : month < 12 ? 0.4 : month < 24 ? 0.25 : 0.15;
        weight = Math.round((weight + monthlyGain * intervalMonths) * 100) / 100;
        height = Math.round((height + (month < 12 ? 2.2 : month < 24 ? 1.2 : 0.8) * intervalMonths) * 10) / 10;
        if (month < 24) head = Math.round((head + 0.4) * 10) / 10;
      }

      records.push({
        id: `g-${profile.id.slice(0, 8)}-${month}`,
        childId: profile.id,
        date: toDateString(date),
        weightKg: month < 156 ? weight : undefined,
        heightCm: height,
        headCm: month < 24 ? head : undefined,
        notes:
          month === 0 && profile.isPremature
            ? `NICU discharge weight · ${profile.gestationalWeeksAtBirth}w gestation`
            : undefined,
      });
    }
    month += 1;
    if (month > ctx.ageMonths + 1) break;
  }

  return records.reverse();
}

const VACCINE_SCHEDULE = [
  { name: 'Hepatitis B', doses: ['Birth', '1 month', '6 months'], months: [0, 1, 6] },
  { name: 'DTaP', doses: ['Dose 1', 'Dose 2', 'Dose 3', 'Dose 4'], months: [2, 4, 6, 15] },
  { name: 'Hib', doses: ['Dose 1', 'Dose 2', 'Dose 3'], months: [2, 4, 12] },
  { name: 'Polio (IPV)', doses: ['Dose 1', 'Dose 2', 'Dose 3'], months: [2, 4, 6] },
  { name: 'PCV13', doses: ['Dose 1', 'Dose 2', 'Dose 3'], months: [2, 4, 12] },
  { name: 'Rotavirus', doses: ['Dose 1', 'Dose 2'], months: [2, 4] },
  { name: 'MMR', doses: ['Dose 1', 'Dose 2'], months: [12, 48] },
  { name: 'Varicella', doses: ['Dose 1'], months: [12] },
  { name: 'Hepatitis A', doses: ['Dose 1', 'Dose 2'], months: [12, 18] },
  { name: 'HPV', doses: ['Dose 1', 'Dose 2'], months: [132, 138] },
  { name: 'Meningococcal', doses: ['Dose 1', 'Booster'], months: [132, 192] },
  { name: 'Tdap', doses: ['Booster'], months: [132] },
];

export function generateVaccinationRecords(profile: MockChildProfile): VaccineRecord[] {
  const ctx = profileContext(profile);
  const birth = ctx.birthDate;
  const records: VaccineRecord[] = [];
  const providers = ['Dr. Patel', 'City Pediatrics', 'Valley Health', 'Children\'s Clinic'];

  for (const vaccine of VACCINE_SCHEDULE) {
    vaccine.doses.forEach((dose, index) => {
      const monthOffset = vaccine.months[index];
      if (monthOffset == null || monthOffset > ctx.correctedAgeMonths + 1) return;

      const scheduled = addMonths(birth, monthOffset);
      const seed = `${profile.id}-${vaccine.name}-${dose}`;
      const administered =
        monthOffset <= ctx.correctedAgeMonths - 1 || seededRandom(seed) > 0.15
          ? addDays(scheduled, seededInt(seed, 0, 14))
          : null;

      let status: VaccineRecord['status'] = 'upcoming';
      if (administered && administered <= new Date()) status = 'completed';
      else if (scheduled < new Date()) status = 'overdue';

      records.push({
        id: `v-${profile.id.slice(0, 8)}-${records.length + 1}`,
        childId: profile.id,
        name: vaccine.name,
        dose,
        scheduledDate: toDateString(scheduled),
        administeredDate: administered ? toDateString(administered) : undefined,
        status,
        provider: administered ? providers[seededInt(seed, 0, providers.length - 1)] : undefined,
        notes: profile.isPremature && monthOffset < 6 ? 'Adjusted for prematurity' : undefined,
      });
    });
  }

  return records.sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
}

export function generateSleepLogs(profile: MockChildProfile): SleepLog[] {
  const ctx = profileContext(profile);
  const days =
    ctx.lifeStage === 'newborn' || ctx.lifeStage === 'infant'
      ? 90
      : ctx.lifeStage === 'toddler'
        ? 45
        : 14;

  const logs: SleepLog[] = [];
  const qualities: SleepQuality[] = ['poor', 'fair', 'good'];

  for (let d = 0; d < days; d++) {
    const day = addDays(new Date(), -d);
    const sessionsPerDay =
      ctx.lifeStage === 'newborn' ? 4 : ctx.lifeStage === 'infant' ? 3 : ctx.lifeStage === 'toddler' ? 2 : 1;

    for (let s = 0; s < sessionsPerDay; s++) {
      const seed = `${profile.id}-sleep-${d}-${s}`;
      const startHour =
        ctx.lifeStage === 'teen'
          ? seededInt(seed, 22, 23)
          : s === 0
            ? seededInt(seed, 19, 21)
            : seededInt(seed, 9 + s * 3, 11 + s * 3);
      const durationMin =
        ctx.lifeStage === 'newborn'
          ? seededInt(seed, 45, 150)
          : ctx.lifeStage === 'infant'
            ? seededInt(seed, 60, 180)
            : ctx.lifeStage === 'toddler'
              ? seededInt(seed, 70, 140)
              : seededInt(seed, 360, 540);

      const started = new Date(day);
      started.setHours(startHour, seededInt(`${seed}-m`, 0, 45), 0, 0);
      const ended = new Date(started.getTime() + durationMin * 60 * 1000);

      logs.push({
        id: `s-${profile.id.slice(0, 8)}-${d}-${s}`,
        childId: profile.id,
        startedAt: toIso(started),
        endedAt: toIso(ended),
        quality: qualities[seededInt(seed, 0, qualities.length - 1)],
      });
    }
  }

  return logs.sort((a, b) => b.endedAt.localeCompare(a.endedAt));
}

export function generateFeedingLogs(profile: MockChildProfile): FeedLog[] {
  const ctx = profileContext(profile);
  if (ctx.lifeStage === 'teen' || ctx.lifeStage === 'child') {
    return [];
  }

  const days = ctx.lifeStage === 'newborn' ? 30 : ctx.lifeStage === 'infant' ? 45 : 21;
  const logs: FeedLog[] = [];

  for (let d = 0; d < days; d++) {
    const day = addDays(new Date(), -d);
    const feedsPerDay =
      ctx.lifeStage === 'newborn' ? 8 : ctx.lifeStage === 'infant' ? 6 : 4;

    for (let f = 0; f < feedsPerDay; f++) {
      const seed = `${profile.id}-feed-${d}-${f}`;
      const hour = seededInt(seed, 5, 22);
      const minute = seededInt(`${seed}-m`, 0, 59);
      const logged = new Date(day);
      logged.setHours(hour, minute, 0, 0);

      let type: FeedType = 'breast';
      if (ctx.correctedAgeMonths >= 6 && seededRandom(seed) > 0.4) type = 'solid';
      else if (seededRandom(seed) > 0.55) type = 'bottle';

      const solids = ['Mashed banana', 'Avocado', 'Oat cereal', 'Sweet potato', 'Greek yogurt', 'Pasta'];

      logs.push({
        id: `f-${profile.id.slice(0, 8)}-${d}-${f}`,
        childId: profile.id,
        type,
        amountMl: type === 'bottle' ? seededInt(seed, 60, 180) : undefined,
        durationMin: type === 'breast' ? seededInt(seed, 8, 25) : undefined,
        notes: type === 'solid' ? solids[seededInt(seed, 0, solids.length - 1)] : undefined,
        loggedAt: toIso(logged),
      });
    }
  }

  return logs.sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
}

export function generateRoutines(profile: MockChildProfile): Routine[] {
  const ctx = profileContext(profile);
  const routines: Routine[] = [];

  const add = (title: string, time: string, type: RoutineType, active: boolean) => {
    routines.push({
      id: `r-${profile.id.slice(0, 8)}-${routines.length + 1}`,
      childId: profile.id,
      title,
      time,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      type,
      active,
    });
  };

  if (ctx.lifeStage === 'newborn' || ctx.lifeStage === 'infant') {
    add('Morning feed', '07:00', 'feeding', true);
    add('Mid-morning nap', '09:30', 'nap', true);
    add('Afternoon feed', '13:00', 'feeding', true);
    add('Evening bath', '18:00', 'play', true);
    add('Bedtime routine', '19:30', 'bedtime', true);
  } else if (ctx.lifeStage === 'toddler') {
    add('Breakfast', '07:30', 'feeding', true);
    add('Afternoon nap', '13:00', 'nap', ctx.correctedAgeMonths < 30);
    add('Outdoor play', '16:00', 'play', true);
    add('Bedtime story', '19:45', 'bedtime', true);
  } else if (ctx.lifeStage === 'child') {
    add('School morning routine', '07:00', 'feeding', true);
    add('Homework block', '16:30', 'play', true);
    add('Bedtime wind-down', '20:30', 'bedtime', true);
  } else {
    add('School wake-up', '06:45', 'feeding', true);
    add('Sports practice', '17:00', 'play', true);
    add('Lights out', '22:30', 'bedtime', true);
  }

  if (profile.isPremature) {
    add('Tummy time (corrected age)', '11:00', 'play', true);
  }

  return routines;
}

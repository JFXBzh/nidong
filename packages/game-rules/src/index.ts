export interface SettleInput {
  userId: string;
  coupleId: string;
  checkIn: {
    goalId?: string;
    checkedAt: Date;
  };
  context: {
    /** Count of valid energy check-ins today BEFORE this one (0-based index for next) */
    todayValidEnergyCheckInCount: number;
    lastCheckInAt?: Date;
    isFirstEverCheckIn: boolean;
    hasActiveGoal: boolean;
    partnerCheckedToday: boolean;
  };
}

export interface EnergyLogEntry {
  ruleId: string;
  amount: number;
  source: string;
}

export interface SettleResult {
  energyLogs: EnergyLogEntry[];
  totalEnergy: number;
  streakValid: boolean;
  questProgressValid: boolean;
  goalProgressValid: boolean;
  duoBonusTriggered: boolean;
  blockedReason?: "rate_limited" | "daily_cap";
}

export interface CompanionLevel {
  level: number;
  min_total_energy: number;
}

export function getCompanionLevel(
  totalEnergy: number,
  levels: CompanionLevel[],
): number {
  let level = 1;
  for (const row of levels) {
    if (totalEnergy >= row.min_total_energy) {
      level = row.level;
    }
  }
  return level;
}

const MIN_INTERVAL_MS = 30 * 60 * 1000;
const MAX_DAILY_ENERGY_CHECKINS = 3;

export function settleEnergy(input: SettleInput): SettleResult {
  const { checkIn, context } = input;
  const empty: SettleResult = {
    energyLogs: [],
    totalEnergy: 0,
    streakValid: false,
    questProgressValid: false,
    goalProgressValid: false,
    duoBonusTriggered: false,
  };

  if (
    context.lastCheckInAt &&
    checkIn.checkedAt.getTime() - context.lastCheckInAt.getTime() < MIN_INTERVAL_MS
  ) {
    return { ...empty, blockedReason: "rate_limited" };
  }

  const nextIndex = context.todayValidEnergyCheckInCount + 1;
  if (nextIndex > MAX_DAILY_ENERGY_CHECKINS) {
    return {
      ...empty,
      streakValid: true,
      questProgressValid: false,
      goalProgressValid: false,
      blockedReason: "daily_cap",
    };
  }

  let ruleId: string;
  let amount: number;
  let source: string;

  if (context.hasActiveGoal && checkIn.goalId) {
    ruleId = "E03";
    amount = 15;
    source = "goal_checkin";
  } else if (context.isFirstEverCheckIn) {
    ruleId = "E06";
    amount = 20;
    source = "checkin";
  } else if (nextIndex <= 2) {
    ruleId = "E01";
    amount = 10;
    source = "checkin";
  } else {
    ruleId = "E02";
    amount = 5;
    source = "checkin";
  }

  const energyLogs: EnergyLogEntry[] = [{ ruleId, amount, source }];

  const duoBonusTriggered =
    context.partnerCheckedToday ||
    false;

  return {
    energyLogs,
    totalEnergy: amount,
    streakValid: true,
    questProgressValid: true,
    goalProgressValid: context.hasActiveGoal && !!checkIn.goalId,
    duoBonusTriggered,
  };
}

export function settleDuoBonus(partnerCheckedToday: boolean): EnergyLogEntry | null {
  if (!partnerCheckedToday) {
    return null;
  }
  return { ruleId: "E05", amount: 20, source: "duo_bonus" };
}

export { default as energyRulesConfig } from "./config/energy-rules.json";
export { default as achievementsConfig } from "./config/achievements.json";
export { default as companionLevelsConfig } from "./config/companion-levels.json";
export { default as questsOnboardingConfig } from "./config/quests-onboarding.json";

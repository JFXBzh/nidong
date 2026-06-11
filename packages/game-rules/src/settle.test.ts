import { describe, expect, it } from "vitest";
import {
  companionLevelsConfig,
  getCompanionLevel,
  settleDuoBonus,
  settleEnergy,
} from "./index.js";

const baseContext = {
  todayValidEnergyCheckInCount: 0,
  isFirstEverCheckIn: false,
  hasActiveGoal: false,
  partnerCheckedToday: false,
};

describe("settleEnergy", () => {
  it("applies E03 when check-in is linked to active goal", () => {
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { goalId: "g1", checkedAt: new Date() },
      context: { ...baseContext, hasActiveGoal: true },
    });
    expect(result.energyLogs).toEqual([
      { ruleId: "E03", amount: 15, source: "goal_checkin" },
    ]);
    expect(result.totalEnergy).toBe(15);
    expect(result.streakValid).toBe(true);
    expect(result.goalProgressValid).toBe(true);
  });

  it("applies E06 on first ever check-in without goal", () => {
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: new Date() },
      context: { ...baseContext, isFirstEverCheckIn: true },
    });
    expect(result.energyLogs[0]).toEqual({
      ruleId: "E06",
      amount: 20,
      source: "checkin",
    });
  });

  it("applies E01 for first two daily check-ins", () => {
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: new Date() },
      context: { ...baseContext, todayValidEnergyCheckInCount: 1 },
    });
    expect(result.energyLogs[0].ruleId).toBe("E01");
    expect(result.energyLogs[0].amount).toBe(10);
  });

  it("applies E02 on third daily energy check-in", () => {
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: new Date() },
      context: { ...baseContext, todayValidEnergyCheckInCount: 2 },
    });
    expect(result.energyLogs[0]).toEqual({
      ruleId: "E02",
      amount: 5,
      source: "checkin",
    });
  });

  it("blocks energy when check-in is within 30 minutes", () => {
    const now = new Date();
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: now },
      context: {
        ...baseContext,
        lastCheckInAt: new Date(now.getTime() - 29 * 60 * 1000),
      },
    });
    expect(result.totalEnergy).toBe(0);
    expect(result.streakValid).toBe(false);
    expect(result.blockedReason).toBe("rate_limited");
  });

  it("allows energy at 31 minute interval", () => {
    const now = new Date();
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: now },
      context: {
        ...baseContext,
        lastCheckInAt: new Date(now.getTime() - 31 * 60 * 1000),
      },
    });
    expect(result.totalEnergy).toBe(10);
    expect(result.streakValid).toBe(true);
  });

  it("allows 4th check-in with zero energy but streak counts", () => {
    const result = settleEnergy({
      userId: "u1",
      coupleId: "c1",
      checkIn: { checkedAt: new Date() },
      context: { ...baseContext, todayValidEnergyCheckInCount: 3 },
    });
    expect(result.totalEnergy).toBe(0);
    expect(result.streakValid).toBe(true);
    expect(result.blockedReason).toBe("daily_cap");
  });
});

describe("settleDuoBonus", () => {
  it("returns E05 when partner already checked in today", () => {
    expect(settleDuoBonus(true)).toEqual({
      ruleId: "E05",
      amount: 20,
      source: "duo_bonus",
    });
  });

  it("returns null when partner has not checked in", () => {
    expect(settleDuoBonus(false)).toBeNull();
  });
});

describe("getCompanionLevel", () => {
  const levels = companionLevelsConfig.companion_levels;

  it("returns Lv1 at 0 energy", () => {
    expect(getCompanionLevel(0, levels)).toBe(1);
  });

  it("levels up at threshold 100", () => {
    expect(getCompanionLevel(99, levels)).toBe(1);
    expect(getCompanionLevel(100, levels)).toBe(2);
    expect(getCompanionLevel(101, levels)).toBe(2);
  });

  it("reaches Lv5 at 1000 energy", () => {
    expect(getCompanionLevel(1000, levels)).toBe(5);
  });
});

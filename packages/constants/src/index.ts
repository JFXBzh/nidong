export const SPORT_TYPES = [
  { code: "running", label: "跑步" },
  { code: "walking", label: "散步" },
  { code: "home_workout", label: "居家训练" },
  { code: "gym", label: "健身房" },
  { code: "cycling", label: "骑行" },
  { code: "swimming", label: "游泳" },
  { code: "custom", label: "自定义" },
] as const;

export type SportType = (typeof SPORT_TYPES)[number]["code"];

export const MVP_PET_VARIANTS = ["shiba", "blob"] as const;
export type PetVariant = (typeof MVP_PET_VARIANTS)[number];

export const GOAL_STATUS = [
  "pending",
  "in_progress",
  "completed",
  "incomplete",
  "rejected",
  "revoked",
  "ended",
] as const;

export const MAX_ACTIVE_GOALS_MVP = 3;
export const MAX_ACTIVE_GOALS_V11_FREE = 2;

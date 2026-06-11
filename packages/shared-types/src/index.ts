export type EnergySource =
  | "checkin"
  | "goal_checkin"
  | "goal_complete"
  | "duo_bonus";

export interface ApiError {
  code: string;
  message: string;
}

export const ERROR_CODES = {
  AUTH_WECHAT_FAILED: "AUTH_WECHAT_FAILED",
  COUPLE_ALREADY_BOUND: "COUPLE_ALREADY_BOUND",
  INVITE_EXPIRED: "INVITE_EXPIRED",
  GOAL_LIMIT_EXCEEDED: "GOAL_LIMIT_EXCEEDED",
  CHECKIN_RATE_LIMITED: "CHECKIN_RATE_LIMITED",
  CHECKIN_GOAL_DUPLICATE: "CHECKIN_GOAL_DUPLICATE",
} as const;

export interface HealthResponse {
  status: "ok";
  version: string;
  timestamp: string;
}

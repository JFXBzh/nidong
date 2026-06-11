import { Controller, Get } from "@nestjs/common";
import type { HealthResponse } from "@nidong/shared-types";

@Controller("health")
export class HealthController {
  @Get()
  getHealth(): HealthResponse {
    return {
      status: "ok",
      version: "0.1.0",
      timestamp: new Date().toISOString(),
    };
  }
}

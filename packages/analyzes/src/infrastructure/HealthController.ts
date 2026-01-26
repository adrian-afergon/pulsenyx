import { Controller, Get, HttpStatus } from "@nestjs/common";

/**
 * HealthController
 * Provides health check endpoint for container orchestration
 */
@Controller("health")
export class HealthController {
  @Get()
  health() {
    return {
      status: "ok",
    };
  }
}

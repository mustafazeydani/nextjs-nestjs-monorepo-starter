import { Controller, Get } from "@nestjs/common";
import { ApiResponse, buildResponse } from "@/common/helpers/build-response";
import { ApiPublic } from "@/decorators/http-decorators";
import { HealthResponseDataDto } from "./health.dto";
import { HealthService } from "./health.service";

const HEALTH_TAG = "Health";

@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiPublic({
    type: HealthResponseDataDto,
    tags: [HEALTH_TAG],
    summary: "Get the API health status",
  })
  async getHealth(): Promise<ApiResponse<HealthResponseDataDto>> {
    const health = await this.healthService.getHealth();

    return buildResponse(HealthResponseDataDto, {
      data: health,
      message:
        health.status === "ok"
          ? "Health check completed successfully"
          : "Health check completed with failing dependencies",
    });
  }
}

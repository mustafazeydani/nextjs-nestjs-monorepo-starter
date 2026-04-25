import { Module } from "@nestjs/common";
import { FileModule } from "./file/file.module";
import { HealthModule } from "./health/health.module";

@Module({
  imports: [FileModule, HealthModule],
})
export class ApiModule {}

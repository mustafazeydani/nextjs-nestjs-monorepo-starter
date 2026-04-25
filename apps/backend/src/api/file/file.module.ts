import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { BullBoardModule } from "@bull-board/nestjs";
import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { QUEUE_NAMES } from "@repo/queue-config";
import { AwsModule } from "@/services/aws/aws.module";
import { PrismaModule } from "@/shared/prisma/prisma.module";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";

@Module({
  imports: [
    AwsModule,
    PrismaModule,
    BullModule.registerQueue({
      name: QUEUE_NAMES.FILE,
    }),
    BullBoardModule.forFeature({
      name: QUEUE_NAMES.FILE,
      adapter: BullMQAdapter,
    }),
  ],
  controllers: [FileController],
  providers: [FileService],
  exports: [FileService],
})
export class FileModule {}

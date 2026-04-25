import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { QUEUE_NAMES } from "@repo/queue-config";

@Module({
  imports: [
    BullModule.registerQueue({
      name: QUEUE_NAMES.EMAIL,
      streams: {
        events: {
          maxLen: 1000,
        },
      },
    }),
  ],
  exports: [BullModule],
})
export class EmailQueueModule {}

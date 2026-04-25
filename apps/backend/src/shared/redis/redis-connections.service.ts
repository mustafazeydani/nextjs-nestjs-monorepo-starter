import { Injectable, OnModuleDestroy } from "@nestjs/common";

type CleanupTask = () => Promise<void> | void;

@Injectable()
export class RedisConnectionsService implements OnModuleDestroy {
  private readonly cleanupTasks = new Set<CleanupTask>();

  register(cleanupTask: CleanupTask) {
    this.cleanupTasks.add(cleanupTask);
  }

  async onModuleDestroy() {
    await Promise.allSettled(
      [...this.cleanupTasks].map(async (cleanupTask) => cleanupTask()),
    );
    this.cleanupTasks.clear();
  }
}

import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { closePrismaPool, prisma } from "@repo/prisma";

@Injectable()
export class PrismaService implements OnModuleDestroy {
  private client = prisma;

  getClient() {
    return this.client;
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
    await closePrismaPool();
  }
}

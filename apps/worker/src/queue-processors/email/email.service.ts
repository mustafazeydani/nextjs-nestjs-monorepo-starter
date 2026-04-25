import { prisma } from "@repo/prisma";
import type { ResetPasswordJob } from "@repo/queue-config/types";
import { authMailService } from "./auth-service";

export class EmailQueueService {
  async resetPassword(data: ResetPasswordJob["data"]): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id: data.userId },
    });
    if (!user) {
      return;
    }
    await authMailService.sendResetPasswordMail({
      email: user.email,
      url: data.url,
    });
  }
}

export const emailQueueService = new EmailQueueService();

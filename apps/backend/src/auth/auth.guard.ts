import { AuthGuard as BetterAuthGuard } from "@thallesp/nestjs-better-auth";
import type { FastifyRequest } from "fastify";
import type { Session } from "@/config/auth/better-auth.config";

export const AuthGuard = BetterAuthGuard;

export type FastifyRequestWithAuth = FastifyRequest & {
  session: Session;
  user: Session["user"];
};

import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import type { Session as UserSessionType } from "@/config/auth/better-auth.config";

export type CurrentUserSession = Pick<UserSessionType, "session"> & {
  headers: FastifyRequest["headers"];
};

type FastifyRequestWithSession = FastifyRequest & {
  session?: UserSessionType | null;
};

export const CurrentUserSession = createParamDecorator(
  (data: keyof UserSessionType | "headers", ctx: ExecutionContext) => {
    const request: FastifyRequestWithSession = ctx.switchToHttp().getRequest();

    if (data === "headers") {
      return request.headers as never;
    }

    return data == null
      ? {
          session: request.session?.session,
          headers: request.headers,
        }
      : request.session?.[data];
  },
);

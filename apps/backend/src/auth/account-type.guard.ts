import {
  CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { ACCOUNT_TYPE } from "@/constants/auth.constants";
import type { FastifyRequestWithAuth } from "./auth.guard";

function getRequiredAccountTypes(context: ExecutionContext) {
  return (
    (Reflect.getMetadata(ACCOUNT_TYPE, context.getHandler()) as
      | string[]
      | undefined) ??
    (Reflect.getMetadata(ACCOUNT_TYPE, context.getClass()) as
      | string[]
      | undefined) ??
    []
  );
}

@Injectable()
export class AccountTypeGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const requiredAccountTypes = getRequiredAccountTypes(context);

    if (requiredAccountTypes.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<FastifyRequestWithAuth>();
    const accountType = request.user?.accountType;

    if (
      typeof accountType === "string" &&
      requiredAccountTypes.includes(accountType)
    ) {
      return true;
    }

    throw new ForbiddenException(
      "Your account type cannot access this resource.",
    );
  }
}

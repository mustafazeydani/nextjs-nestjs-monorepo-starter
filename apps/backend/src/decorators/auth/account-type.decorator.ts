import { SetMetadata } from "@nestjs/common";
import type { Session } from "@/config/auth/better-auth.config";
import { ACCOUNT_TYPE } from "@/constants/auth.constants";

type AccountType = Extract<Session["user"]["accountType"], string>;

/**
 * Restrict route to specific account types
 */
export const RequireAccountType = (...types: AccountType[]) =>
  SetMetadata(ACCOUNT_TYPE, types);

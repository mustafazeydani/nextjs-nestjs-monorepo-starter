import { Roles } from "@thallesp/nestjs-better-auth";
import type { SystemRole } from "@/config/auth/system-access-control";

/**
 * Restrict authenticated routes to Better Auth system-level roles.
 */
export const RequireSystemRole = (...roles: SystemRole[]) => Roles(roles);

export const RequireUserRole = RequireSystemRole;

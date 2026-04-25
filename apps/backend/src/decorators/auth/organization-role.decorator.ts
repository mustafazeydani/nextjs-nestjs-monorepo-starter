import { OrgRoles } from "@thallesp/nestjs-better-auth";
import type { OrganizationRole } from "@/config/auth/organization-access-control";

/**
 * Restrict route to specific organization-scoped roles.
 */
export const RequireOrganizationRole = (...roles: OrganizationRole[]) =>
  OrgRoles(roles);

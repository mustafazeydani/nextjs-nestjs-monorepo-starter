import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
  memberAc,
  ownerAc,
} from "better-auth/plugins/organization/access";

export const organizationStatements = {
  organization: [...defaultStatements.organization, "manage"],
  member: [...defaultStatements.member, "manage"],
  invitation: [...defaultStatements.invitation, "manage"],
  team: [...defaultStatements.team, "manage"],
  ac: [...defaultStatements.ac, "manage"],
} as const;

export const organizationAccessControl = createAccessControl(
  organizationStatements,
);

export const organizationOwnerRole = organizationAccessControl.newRole({
  organization: [...ownerAc.statements.organization, "manage"],
  member: [...ownerAc.statements.member, "manage"],
  invitation: [...ownerAc.statements.invitation, "manage"],
  team: [...ownerAc.statements.team, "manage"],
  ac: [...ownerAc.statements.ac, "manage"],
});

export const organizationAdminRole = organizationAccessControl.newRole({
  organization: [...adminAc.statements.organization],
  member: [...adminAc.statements.member, "manage"],
  invitation: [...adminAc.statements.invitation, "manage"],
  team: [...adminAc.statements.team, "manage"],
  ac: [...adminAc.statements.ac, "manage"],
});

export const organizationMemberRole = organizationAccessControl.newRole({
  ...memberAc.statements,
});

export const organizationRoles = {
  owner: organizationOwnerRole,
  admin: organizationAdminRole,
  member: organizationMemberRole,
} as const;

export type OrganizationRole = keyof typeof organizationRoles;

import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
  userAc,
} from "better-auth/plugins/admin/access";

export const systemStatements = {
  user: [...defaultStatements.user, "manage"],
  session: [...defaultStatements.session, "manage"],
} as const;

export const systemAccessControl = createAccessControl(systemStatements);

export const systemUserRole = systemAccessControl.newRole({
  ...userAc.statements,
});

export const systemAdminRole = systemAccessControl.newRole({
  user: [...adminAc.statements.user, "manage"],
  session: [...adminAc.statements.session, "manage"],
});

export const systemSuperAdminRole = systemAccessControl.newRole({
  user: [...systemStatements.user],
  session: [...systemStatements.session],
});

export const systemRoles = {
  user: systemUserRole,
  admin: systemAdminRole,
  super_admin: systemSuperAdminRole,
} as const;

export type SystemRole = keyof typeof systemRoles;

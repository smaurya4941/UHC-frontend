import type { Permission, Role, User } from "./types";

/** Default landing page per role (docs/phases/phase-03-ui-ux/01-information-architecture.md). */
export const DASHBOARD_PATH: Record<Role, string> = {
  admin: "/admin",
  receptionist: "/reception",
  doctor: "/doctor",
  patient: "/dashboard",
};

/** Account page of a role's area; it holds the Security (two-step verification) section. */
export function accountPathFor(role: Role): string {
  return `${DASHBOARD_PATH[role]}/account`;
}

export function homePathFor(user: User | null): string {
  if (!user?.primary_role) return "/";
  // Privileged users without MFA can only use their account page until setup is done.
  if (user.mfa.setup_required) return `${accountPathFor(user.primary_role)}#security`;
  return DASHBOARD_PATH[user.primary_role];
}

/** UI-only check (navigation, buttons). The API enforces the same permission. */
export function can(user: User | null, permission: Permission): boolean {
  return !!user && user.permissions.includes(permission);
}

export function hasRole(user: User | null, ...roles: Role[]): boolean {
  return !!user && user.roles.some((r) => roles.includes(r));
}

/**
 * Only allow internal redirects after login (prevents open-redirect attacks via ?next=https://evil.com).
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

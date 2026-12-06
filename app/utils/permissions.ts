import type { UserRole } from "../types/user";

export function canWrite(role?: UserRole | null): boolean {
  return role === "Author" || role === "Admin";
}

export function canAdminister(role?: UserRole | null): boolean {
  return role === "Admin";
}

export function canManageResource(
  user: { id: string; role: UserRole } | null,
  ownerId: string,
): boolean {
  if (!user) {
    return false;
  }

  return user.role === "Admin" || user.id === ownerId;
}

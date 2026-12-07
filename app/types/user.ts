export type UserRole = "User" | "Author" | "Admin";

export interface PublicUser {
  id: string;
  username: string;
  joinDate: string;
}

export interface CurrentUser extends PublicUser {
  email: string;
  role: UserRole;
}

export interface AdminUser extends CurrentUser {
  banned: boolean;
}

export interface UpdateProfileInput {
  username?: string;
}

export interface ChangeEmailInput {
  email: string;
  currentPassword: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

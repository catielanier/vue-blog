import type { CurrentUser } from "./user";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  username: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: CurrentUser;
}

export type AuthStatus =
  "unknown" | "authenticated" | "anonymous" | "unavailable";

import type { ApiResponse } from "../types/api";

import type {
  AuthResponse,
  AuthStatus,
  LoginInput,
  RegisterInput,
} from "../types/auth";

import type { CurrentUser } from "../types/user";

import { canAdminister, canWrite } from "../utils/permissions";

import { ApiError, normalizeApiError } from "../utils/api-error";

export function useAuth() {
  const { $authSession } = useNuxtApp();
  const { request } = useApi();

  const user = useState<CurrentUser | null>("auth:user", () => null);

  const status = useState<AuthStatus>("auth:status", () => "unknown");

  const busy = useState<boolean>("auth:busy", () => false);

  const isAuthenticated = computed(
    () => status.value === "authenticated" && user.value !== null,
  );

  const isAuthor = computed(() => canWrite(user.value?.role));

  const isAdmin = computed(() => canAdminister(user.value?.role));

  function assertClient(): void {
    if (import.meta.server) {
      throw new Error("Authentication operations require a browser.");
    }
  }

  function applySession(session: AuthResponse): void {
    $authSession.setSession(session);

    user.value = session.user;
    status.value = "authenticated";
  }

  function clearSession(): void {
    $authSession.clear();

    user.value = null;
    status.value = "anonymous";
  }

  async function authenticate(
    path: "/auth/login" | "/auth/register",
    input: LoginInput | RegisterInput,
  ): Promise<CurrentUser> {
    assertClient();

    if (busy.value) {
      throw new ApiError(
        409,
        "AUTH_BUSY",
        "Another authentication operation is in progress.",
      );
    }

    busy.value = true;

    try {
      await $authSession.waitForRefresh();

      const response = await request<ApiResponse<AuthResponse>>(path, {
        method: "POST",
        body: { ...input },
      });

      applySession(response.data);

      return response.data.user;
    } finally {
      busy.value = false;
    }
  }

  function login(input: LoginInput): Promise<CurrentUser> {
    return authenticate("/auth/login", input);
  }

  function register(input: RegisterInput): Promise<CurrentUser> {
    return authenticate("/auth/register", input);
  }

  async function refresh(): Promise<string> {
    assertClient();

    if (busy.value) {
      throw new ApiError(
        409,
        "AUTH_BUSY",
        "Authentication is currently in progress.",
      );
    }

    try {
      const session = await $authSession.refresh(async () => {
        const response = await request<ApiResponse<AuthResponse>>(
          "/auth/refresh",
          {
            method: "POST",
          },
        );

        return response.data;
      });

      if (busy.value || $authSession.getToken() !== session.accessToken) {
        throw new ApiError(
          409,
          "AUTH_SUPERSEDED",
          "The authentication session has changed.",
        );
      }

      user.value = session.user;
      status.value = "authenticated";

      return session.accessToken;
    } catch (error) {
      const normalized = normalizeApiError(error);

      if (normalized.statusCode === 401) {
        clearSession();
      }

      throw normalized;
    }
  }

  function updateCurrentUser(updatedUser: CurrentUser): void {
    if (status.value === "authenticated" && user.value?.id === updatedUser.id) {
      user.value = updatedUser;
    }
  }

  async function restore(): Promise<void> {
    if (
      import.meta.server ||
      busy.value ||
      status.value === "authenticated" ||
      status.value === "anonymous"
    ) {
      return;
    }

    try {
      await refresh();
    } catch (error) {
      const normalized = normalizeApiError(error);

      if (normalized.statusCode === 401) {
        clearSession();
      } else if (status.value === "unknown" || status.value === "unavailable") {
        status.value = "unavailable";
      }
    }
  }

  async function getAccessToken(forceRefresh = false): Promise<string> {
    assertClient();

    if (busy.value) {
      throw new ApiError(
        409,
        "AUTH_BUSY",
        "Authentication is currently in progress.",
      );
    }

    if (!forceRefresh && !$authSession.needsRefresh()) {
      const token = $authSession.getToken();

      if (token) {
        return token;
      }
    }

    return refresh();
  }

  function getCurrentToken(): string | null {
    return $authSession.getToken();
  }

  async function refreshUser(): Promise<CurrentUser> {
    const token = await getAccessToken();

    const response = await request<ApiResponse<CurrentUser>>("/auth/me", {
      accessToken: token,
    });

    user.value = response.data;

    return response.data;
  }

  async function logout(): Promise<void> {
    assertClient();

    if (busy.value) {
      return;
    }

    busy.value = true;

    try {
      await $authSession.waitForRefresh();

      await request<undefined>("/auth/logout", {
        method: "POST",
      });

      clearSession();
    } finally {
      busy.value = false;
    }
  }

  return {
    user: readonly(user),
    status: readonly(status),
    busy: readonly(busy),

    isAuthenticated,
    isAuthor,
    isAdmin,

    login,
    register,
    logout,
    restore,
    refresh,
    refreshUser,
    getAccessToken,
    getCurrentToken,
    clearSession,
    updateCurrentUser,
  };
}

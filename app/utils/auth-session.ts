import type { AuthResponse } from "../types/auth";

export function createAuthSession() {
  let accessToken: string | null = null;
  let expiresAt = 0;
  let generation = 0;

  let pendingRefresh: Promise<AuthResponse> | null = null;

  function setSession(session: AuthResponse): void {
    generation++;
    accessToken = session.accessToken;

    expiresAt = Date.now() + session.expiresIn * 1000;
  }

  function clear(): void {
    generation++;
    accessToken = null;
    expiresAt = 0;
    pendingRefresh = null;
  }

  function getToken(): string | null {
    if (!accessToken || Date.now() >= expiresAt) {
      return null;
    }

    return accessToken;
  }

  function needsRefresh(bufferSeconds = 30): boolean {
    return !accessToken || Date.now() + bufferSeconds * 1000 >= expiresAt;
  }

  function refresh(
    callback: () => Promise<AuthResponse>,
  ): Promise<AuthResponse> {
    if (pendingRefresh) {
      return pendingRefresh;
    }

    const currentGeneration = generation;

    const operation = Promise.resolve()
      .then(callback)
      .then((session) => {
        if (generation !== currentGeneration) {
          throw new Error("Session refresh was superseded");
        }

        setSession(session);

        return session;
      })
      .finally(() => {
        if (pendingRefresh === operation) {
          pendingRefresh = null;
        }
      });

    pendingRefresh = operation;

    return operation;
  }

  async function waitForRefresh(): Promise<void> {
    if (pendingRefresh) {
      await pendingRefresh.catch(() => undefined);
    }
  }

  return {
    setSession,
    clear,
    getToken,
    needsRefresh,
    refresh,
    waitForRefresh,
  };
}

export type AuthSession = ReturnType<typeof createAuthSession>;

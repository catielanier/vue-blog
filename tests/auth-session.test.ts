import { afterEach, describe, expect, it, vi } from "vitest";

import { createAuthSession } from "../app/utils/auth-session";

import type { AuthResponse } from "../app/types/auth";

function makeSession(accessToken = "test-token"): AuthResponse {
  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: 900,
    user: {
      id: "user-1",
      username: "catie",
      email: "catie@example.com",
      role: "Admin",
      joinDate: "2026-12-06T12:00:00.000Z",
    },
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("auth session", () => {
  it("starts without an access token", () => {
    const session = createAuthSession();

    expect(session.getToken()).toBeNull();
    expect(session.needsRefresh()).toBe(true);
  });

  it("stores an access token", () => {
    const session = createAuthSession();

    session.setSession(makeSession());

    expect(session.getToken()).toBe("test-token");
    expect(session.needsRefresh()).toBe(false);
  });

  it("clears session data", () => {
    const session = createAuthSession();

    session.setSession(makeSession());
    session.clear();

    expect(session.getToken()).toBeNull();
    expect(session.needsRefresh()).toBe(true);
  });

  it("refreshes shortly before token expiration", () => {
    vi.useFakeTimers();

    const session = createAuthSession();

    session.setSession(makeSession());

    vi.advanceTimersByTime(875_000);

    expect(session.needsRefresh()).toBe(true);
    expect(session.getToken()).toBe("test-token");
  });

  it("does not return expired tokens", () => {
    vi.useFakeTimers();

    const session = createAuthSession();

    session.setSession(makeSession());

    vi.advanceTimersByTime(901_000);

    expect(session.getToken()).toBeNull();
  });

  it("isolates separate session instances", () => {
    const first = createAuthSession();
    const second = createAuthSession();

    first.setSession(makeSession());

    expect(first.getToken()).toBe("test-token");
    expect(second.getToken()).toBeNull();
  });

  it("deduplicates concurrent refresh requests", async () => {
    const session = createAuthSession();

    const callback = vi.fn(async () => makeSession("refreshed-token"));

    const first = session.refresh(callback);
    const second = session.refresh(callback);

    expect(first).toBe(second);

    await Promise.all([first, second]);

    expect(callback).toHaveBeenCalledTimes(1);

    expect(session.getToken()).toBe("refreshed-token");
  });

  it("allows another refresh after failure", async () => {
    const session = createAuthSession();

    await expect(
      session.refresh(async () => {
        throw new Error("Refresh failed");
      }),
    ).rejects.toThrow("Refresh failed");

    await session.refresh(async () => makeSession("new-token"));

    expect(session.getToken()).toBe("new-token");
  });

  it("does not restore a superseded session", async () => {
    const session = createAuthSession();

    const pending = session.refresh(async () => makeSession("old-token"));

    session.clear();

    await expect(pending).rejects.toThrow("Session refresh was superseded");

    expect(session.getToken()).toBeNull();
  });
});

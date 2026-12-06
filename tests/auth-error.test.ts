import { describe, expect, it } from "vitest";

import { getAuthErrorMessage } from "../app/utils/auth-error";
import { ApiError } from "../app/utils/api-error";

describe("getAuthErrorMessage", () => {
  it("handles invalid credentials", () => {
    expect(
      getAuthErrorMessage(
        new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials"),
      ),
    ).toBe("The email or password you entered is incorrect.");
  });

  it("handles disabled registration", () => {
    expect(
      getAuthErrorMessage(
        new ApiError(403, "REGISTRATION_DISABLED", "Registration disabled"),
      ),
    ).toContain("currently unavailable");
  });

  it("handles duplicate accounts", () => {
    expect(
      getAuthErrorMessage(
        new ApiError(409, "RESOURCE_CONFLICT", "Duplicate account"),
      ),
    ).toContain("already exists");
  });

  it("handles rate limits", () => {
    expect(
      getAuthErrorMessage(
        new ApiError(429, "RATE_LIMITED", "Too many requests"),
      ),
    ).toContain("Too many attempts");
  });

  it("handles server errors", () => {
    expect(
      getAuthErrorMessage(new ApiError(503, "UNAVAILABLE", "Unavailable")),
    ).toContain("temporarily unavailable");
  });

  it("handles connection failures", () => {
    expect(getAuthErrorMessage(new Error("Connection refused"))).toContain(
      "Unable to connect",
    );
  });
});

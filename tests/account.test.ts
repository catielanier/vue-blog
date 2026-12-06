import { describe, expect, it } from "vitest";

import {
  formatRole,
  getAccountInitial,
  hasEmailChanged,
  getAccountErrorMessage,
} from "../app/utils/account";

import { ApiError } from "../app/utils/api-error";

describe("formatRole", () => {
  it("formats administrator roles", () => {
    expect(formatRole("Admin")).toBe("Administrator");
  });

  it("formats author roles", () => {
    expect(formatRole("Author")).toBe("Author");
  });

  it("formats ordinary user roles", () => {
    expect(formatRole("User")).toBe("Reader");
  });
});

describe("getAccountInitial", () => {
  it("returns an uppercase initial", () => {
    expect(getAccountInitial("catie")).toBe("C");
  });

  it("ignores surrounding whitespace", () => {
    expect(getAccountInitial(" catie ")).toBe("C");
  });

  it("provides a fallback for empty usernames", () => {
    expect(getAccountInitial("")).toBe("?");
  });
});

describe("hasEmailChanged", () => {
  it("detects a different email address", () => {
    expect(hasEmailChanged("old@example.com", "new@example.com")).toBe(true);
  });

  it("rejects unchanged email addresses", () => {
    expect(hasEmailChanged("catie@example.com", "catie@example.com")).toBe(
      false,
    );
  });

  it("ignores capitalization differences", () => {
    expect(hasEmailChanged("catie@example.com", "CATIE@example.com")).toBe(
      false,
    );
  });

  it("ignores surrounding whitespace", () => {
    expect(hasEmailChanged("catie@example.com", " catie@example.com ")).toBe(
      false,
    );
  });
});

describe("getAccountErrorMessage", () => {
  it("handles incorrect current passwords", () => {
    expect(
      getAccountErrorMessage(
        new ApiError(401, "INVALID_CREDENTIALS", "Invalid credentials"),
      ),
    ).toBe("Your current password is incorrect.");
  });

  it("handles duplicate account information", () => {
    expect(
      getAccountErrorMessage(
        new ApiError(409, "RESOURCE_CONFLICT", "Duplicate resource"),
      ),
    ).toContain("already in use");
  });

  it("handles concurrent account changes", () => {
    expect(
      getAccountErrorMessage(
        new ApiError(409, "ACCOUNT_CHANGED", "Account changed"),
      ),
    ).toContain("sign in again");
  });

  it("preserves validation feedback", () => {
    expect(
      getAccountErrorMessage(
        new ApiError(400, "VALIDATION_ERROR", "Invalid input", undefined, [
          {
            field: "username",
            message: "Username is invalid",
          },
        ]),
      ),
    ).toBe("Username is invalid");
  });

  it("handles server failures", () => {
    expect(
      getAccountErrorMessage(new ApiError(503, "UNAVAILABLE", "Unavailable")),
    ).toContain("temporarily unavailable");
  });
});

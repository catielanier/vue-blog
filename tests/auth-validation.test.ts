import { describe, expect, it } from "vitest";

import {
  validateEmail,
  validateUsername,
  validatePassword,
  validateLoginPassword,
  validatePasswordConfirmation,
} from "../app/utils/auth-validation";

describe("validateEmail", () => {
  it("accepts a valid email", () => {
    expect(validateEmail("catie@example.com")).toBeNull();
  });

  it("accepts surrounding whitespace", () => {
    expect(validateEmail(" catie@example.com ")).toBeNull();
  });

  it("rejects empty emails", () => {
    expect(validateEmail("")).not.toBeNull();
  });

  it("rejects invalid email formats", () => {
    expect(validateEmail("not-an-email")).not.toBeNull();
    expect(validateEmail("catie@")).not.toBeNull();
  });

  it("rejects oversized email addresses", () => {
    expect(validateEmail("a".repeat(255) + "@example.com")).not.toBeNull();
  });
});

describe("validateUsername", () => {
  it("accepts supported username characters", () => {
    expect(validateUsername("Catie.Lanier-01_")).toBeNull();
  });

  it("rejects short usernames", () => {
    expect(validateUsername("ab")).not.toBeNull();
  });

  it("rejects long usernames", () => {
    expect(validateUsername("a".repeat(41))).not.toBeNull();
  });

  it("rejects unsupported characters", () => {
    expect(validateUsername("Catie Lanier")).not.toBeNull();

    expect(validateUsername("<script>")).not.toBeNull();
  });
});

describe("validatePassword", () => {
  it("accepts a sufficiently long password", () => {
    expect(validatePassword("a".repeat(12))).toBeNull();
  });

  it("rejects short passwords", () => {
    expect(validatePassword("a".repeat(11))).not.toBeNull();
  });

  it("accepts exactly 72 UTF-8 bytes", () => {
    expect(validatePassword("a".repeat(72))).toBeNull();
  });

  it("rejects passwords exceeding 72 bytes", () => {
    expect(validatePassword("a".repeat(73))).not.toBeNull();
  });

  it("accounts for multibyte characters", () => {
    expect(validatePassword("你".repeat(24))).toBeNull();

    expect(validatePassword("你".repeat(25))).not.toBeNull();
  });

  it("does not trim password whitespace", () => {
    expect(validatePassword(" ".repeat(12))).toBeNull();
  });
});

describe("validateLoginPassword", () => {
  it("allows existing shorter passwords", () => {
    expect(validateLoginPassword("old-password")).toBeNull();
  });

  it("rejects empty passwords", () => {
    expect(validateLoginPassword("")).not.toBeNull();
  });

  it("rejects excessively long passwords", () => {
    expect(validateLoginPassword("a".repeat(1025))).not.toBeNull();
  });
});

describe("validatePasswordConfirmation", () => {
  it("accepts matching passwords", () => {
    expect(
      validatePasswordConfirmation("password1234", "password1234"),
    ).toBeNull();
  });

  it("rejects mismatched passwords", () => {
    expect(
      validatePasswordConfirmation("password1234", "different-password"),
    ).not.toBeNull();
  });
});

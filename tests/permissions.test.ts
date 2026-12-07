import { describe, expect, it } from "vitest";

import {
  canAdminister,
  canManageResource,
  canWrite,
} from "../app/utils/permissions";

describe("permissions", () => {
  it("allows authors to write", () => {
    expect(canWrite("Author")).toBe(true);
  });

  it("allows administrators to write", () => {
    expect(canWrite("Admin")).toBe(true);
  });

  it("prevents ordinary users from writing", () => {
    expect(canWrite("User")).toBe(false);
  });

  it("prevents anonymous users from writing", () => {
    expect(canWrite(null)).toBe(false);
  });

  it("restricts administration to admins", () => {
    expect(canAdminister("Admin")).toBe(true);
    expect(canAdminister("Author")).toBe(false);
    expect(canAdminister("User")).toBe(false);
    expect(canAdminister(null)).toBe(false);
  });

  it("allows owners to manage their resources", () => {
    expect(canManageResource({ id: "user-1", role: "User" }, "user-1")).toBe(
      true,
    );
  });

  it("prevents non-owners from managing resources", () => {
    expect(canManageResource({ id: "user-1", role: "Author" }, "user-2")).toBe(
      false,
    );
  });

  it("allows admins to manage other resources", () => {
    expect(canManageResource({ id: "admin-1", role: "Admin" }, "user-2")).toBe(
      true,
    );
  });

  it("rejects unauthenticated resource management", () => {
    expect(canManageResource(null, "user-1")).toBe(false);
  });
});

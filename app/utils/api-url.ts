export function normalizeApiBase(value: string): string {
  const base = value.trim().replace(/\/+$/, "");

  if (!base) {
    throw new Error("The blog API URL is not configured.");
  }

  const url = new URL(base);

  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Invalid blog API URL.");
  }

  return base;
}

function containsUnsafeCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.charCodeAt(0);

    return code <= 32 || code === 127 || character === "\\";
  });
}

export function safeRedirect(value: unknown, fallback = "/"): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    containsUnsafeCharacters(value)
  ) {
    return fallback;
  }

  try {
    const base = "https://blog.invalid";
    const url = new URL(value, base);

    if (url.origin !== base || url.pathname.startsWith("//")) {
      return fallback;
    }

    if (url.pathname === "/login" || url.pathname === "/sign-up") {
      return fallback;
    }

    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

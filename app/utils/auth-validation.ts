export function validateEmail(value: string): string | null {
  const email = value.trim();

  if (!email) {
    return "Email is required.";
  }

  if (email.length > 254) {
    return "Email must not exceed 254 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
    return "Enter a valid email address.";
  }

  return null;
}

export function validateUsername(value: string): string | null {
  const username = value.trim();

  if (username.length < 3 || username.length > 40) {
    return "Username must contain between 3 and 40 characters.";
  }

  if (!/^[a-zA-Z0-9_.-]+$/u.test(username)) {
    return "Use only letters, numbers, underscores, periods and hyphens.";
  }

  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 12) {
    return "Password must contain at least 12 characters.";
  }

  const byteLength = new TextEncoder().encode(password).length;

  if (byteLength > 72) {
    return "Password must not exceed 72 UTF-8 bytes.";
  }

  return null;
}

export function validateLoginPassword(password: string): string | null {
  if (!password) {
    return "Password is required.";
  }

  if (password.length > 1024) {
    return "Password is too long.";
  }

  return null;
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): string | null {
  return password === confirmation ? null : "Passwords do not match.";
}

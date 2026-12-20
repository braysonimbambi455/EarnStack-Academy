const DEFAULT_ADMINS = ["braydenimbambi200@gmail.com"];

export function adminEmails(): Set<string> {
  const raw = process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "";
  const fromEnv = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const emails = new Set(fromEnv);
  DEFAULT_ADMINS.forEach((e) => emails.add(e.toLowerCase()));
  return emails;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return adminEmails().has(email.trim().toLowerCase());
}

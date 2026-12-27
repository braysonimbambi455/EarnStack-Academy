export function currentEmail(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("email") || "";
}

export function userKey(k: string): string {
  const e = currentEmail();
  return e ? `${e}::${k}` : `anon::${k}`;
}

const userKeys = [
  "enrolled",
  "seen-courses",
  "completed-notified",
  "user",
  "email",
  "avatar",
];

export function clearUserStorage() {
  // Remove old non-prefixed keys (from before namespacing)
  userKeys.forEach((k) => localStorage.removeItem(k));
  // Remove ALL namespaced keys (email::key) for any previously stored email
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (key.includes("::")) {
      localStorage.removeItem(key);
    }
  }
  // NOTE: Do NOT clear the es_auth cookie here. The login route sets it to the
  // new user's email on login, and logout handles cookie clearing separately.
}
export type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
};

const key = (email: string) => `notifications-${email}`;

export function getNotifications(email: string): Notification[] {
  try { return JSON.parse(localStorage.getItem(key(email)) || "[]"); } catch { return []; }
}

export function addNotification(email: string, n: Omit<Notification, "id" | "createdAt" | "read">) {
  const list = getNotifications(email);
  list.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, createdAt: Date.now(), read: false, ...n });
  localStorage.setItem(key(email), JSON.stringify(list.slice(0, 50)));
}

export function markAllRead(email: string) {
  const list = getNotifications(email).map((n) => ({ ...n, read: true }));
  localStorage.setItem(key(email), JSON.stringify(list));
}

export function clearNotifications(email: string) {
  localStorage.removeItem(key(email));
}

export function unreadCount(email: string): number {
  return getNotifications(email).filter((n) => !n.read).length;
}
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  fullName: string | null;
  username: string | null;
  profileImage: string | null;
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const uid = cookieStore.get("es_uid")?.value;
  const email = cookieStore.get("es_auth")?.value;
  if (!uid || !email) return null;
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(uid) },
      select: { id: true, email: true, name: true, fullName: true, username: true, profileImage: true },
    });
    // Ensure the stored email matches the id (guards against stale/mixed cookies)
    if (!user || user.email !== email) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<SessionUser | null> {
  return getCurrentUser();
}
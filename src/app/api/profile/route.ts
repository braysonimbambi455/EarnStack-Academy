import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const profileSelect = {
  id: true,
  name: true,
  email: true,
  username: true,
  fullName: true,
  country: true,
  interests: true,
  hobbies: true,
  bio: true,
  profileImage: true,
  createdAt: true,
  updatedAt: true,
} as const;

const USERNAME_RE = /^[a-z0-9_.\-]{3,30}$/;

function cleanString(value: unknown, max: number): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

export async function GET(req: Request) {
  try {
    const email = new URL(req.url).searchParams.get("email")?.trim();
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    const user = await prisma.user.findUnique({ where: { email }, select: profileSelect });
    if (!user) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, profile: user });
  } catch (err) {
    console.error("Get profile failed:", err);
    return NextResponse.json({ error: "Unable to load profile right now." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const currentEmail = typeof body?.email === "string" ? body.email.trim() : "";
    if (!currentEmail) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const current = await prisma.user.findUnique({ where: { email: currentEmail }, select: profileSelect });
    if (!current) {
      return NextResponse.json({ error: "User not found. Please log in again." }, { status: 404 });
    }

    const data: Record<string, string | null> = {};

    const fullName = cleanString(body.fullName, 100);
    if (fullName !== undefined) {
      data.fullName = fullName;
      if (fullName) data.name = fullName;
    }

    if (body.username !== undefined) {
      const username = cleanString(body.username, 30)?.toLowerCase() ?? null;
      if (username !== null && !USERNAME_RE.test(username)) {
        return NextResponse.json(
          { error: "Username must be 3-30 characters: letters, numbers, dots, hyphens or underscores." },
          { status: 400 }
        );
      }
      if (username && username !== current.username) {
        const taken = await prisma.user.findFirst({ where: { username }, select: { id: true } });
        if (taken) {
          return NextResponse.json({ error: "That username is already taken." }, { status: 400 });
        }
      }
      data.username = username;
    }

    const newEmail = cleanString(body.newEmail, 254);
    if (newEmail !== undefined && newEmail !== null && newEmail !== currentEmail) {
      const taken = await prisma.user.findUnique({ where: { email: newEmail }, select: { id: true } });
      if (taken) {
        return NextResponse.json({ error: "That email is already in use." }, { status: 400 });
      }
      data.email = newEmail;
    }

    const country = cleanString(body.country, 100);
    if (country !== undefined) data.country = country;

    const interests = cleanString(body.interests, 500);
    if (interests !== undefined) data.interests = interests;

    const hobbies = cleanString(body.hobbies, 500);
    if (hobbies !== undefined) data.hobbies = hobbies;

    const bio = cleanString(body.bio, 500);
    if (bio !== undefined) data.bio = bio;

    if (body.profileImage !== undefined) {
      if (body.profileImage === null) {
        data.profileImage = null;
      } else if (typeof body.profileImage === "string" && body.profileImage.startsWith("data:image/")) {
        if (body.profileImage.length > 700000) {
          return NextResponse.json({ error: "Profile photo is too large. Please use a smaller image." }, { status: 400 });
        }
        data.profileImage = body.profileImage;
      } else {
        return NextResponse.json({ error: "Invalid profile photo." }, { status: 400 });
      }
    }

    const updated = await prisma.user.update({
      where: { email: currentEmail },
      data,
      select: profileSelect,
    });
    return NextResponse.json({ ok: true, profile: updated });
  } catch (err) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "That username or email is already taken." }, { status: 400 });
    }
    console.error("Update profile failed:", err);
    return NextResponse.json({ error: "Unable to update profile right now. Please try again later." }, { status: 500 });
  }
}

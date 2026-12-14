import { NextResponse } from "next/server";
import { getCourses } from "@/lib/courses";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const courses = await getCourses();
    return NextResponse.json({ ok: true, courses });
  } catch (err) {
    console.error("List courses failed:", err);
    return NextResponse.json({ error: "Unable to load courses right now." }, { status: 500 });
  }
}

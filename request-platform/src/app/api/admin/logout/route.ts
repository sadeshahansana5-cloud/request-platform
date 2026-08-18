import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  clearSessionCookie(true);
  return NextResponse.json({ message: "Logged out." });
}

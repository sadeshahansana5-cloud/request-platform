import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import Ad from "@/lib/models/Ad";
import { getAdminSessionFromRequestObj } from "@/lib/auth";

const createSchema = z.object({
  title: z.string().trim().min(2).max(100),
  imageUrl: z.string().trim().url(),
  targetUrl: z.string().trim().url(),
  placement: z.enum(["banner_top", "banner_feed", "sidebar"]).default("banner_feed"),
  isActive: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();
    const ads = await Ad.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ads });
  } catch (err) {
    console.error("Admin list ads error:", err);
    return NextResponse.json({ error: "Failed to load ads." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    await connectDB();
    const ad = await Ad.create(parsed.data);
    return NextResponse.json({ ad }, { status: 201 });
  } catch (err) {
    console.error("Admin create ad error:", err);
    return NextResponse.json({ error: "Failed to create ad." }, { status: 500 });
  }
}

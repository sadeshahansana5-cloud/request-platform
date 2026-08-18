import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import { getAdminSessionFromRequestObj } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status");
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 20)));

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { authorName: { $regex: q, $options: "i" } },
        { shortId: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      RequestModel.find(filter)
        .sort({ isPinned: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      RequestModel.countDocuments(filter),
    ]);

    return NextResponse.json({ items, total, page, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (err) {
    console.error("Admin list requests error:", err);
    return NextResponse.json({ error: "Failed to load requests." }, { status: 500 });
  }
}

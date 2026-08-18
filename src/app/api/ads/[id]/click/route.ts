import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Ad from "@/lib/models/Ad";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    await Ad.findByIdAndUpdate(params.id, { $inc: { clicks: 1 } });
    return NextResponse.json({ message: "ok" });
  } catch (err) {
    console.error("Ad click error:", err);
    return NextResponse.json({ error: "Failed to record click." }, { status: 500 });
  }
}

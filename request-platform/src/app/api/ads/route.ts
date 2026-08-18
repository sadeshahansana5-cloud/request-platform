import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Ad from "@/lib/models/Ad";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const placement = searchParams.get("placement");

    const filter: Record<string, unknown> = { isActive: true };
    if (placement) filter.placement = placement;

    const ads = await Ad.find(filter).sort({ createdAt: -1 }).lean();

    // Fire-and-forget impression tracking.
    if (ads.length) {
      Ad.updateMany({ _id: { $in: ads.map((a) => a._id) } }, { $inc: { impressions: 1 } }).catch(
        () => {}
      );
    }

    return NextResponse.json({ ads });
  } catch (err) {
    console.error("List ads error:", err);
    return NextResponse.json({ error: "Failed to load ads." }, { status: 500 });
  }
}

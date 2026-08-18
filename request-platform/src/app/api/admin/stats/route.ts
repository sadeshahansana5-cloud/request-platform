import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import RequestModel from "@/lib/models/Request";
import Ad from "@/lib/models/Ad";
import Comment from "@/lib/models/Comment";
import { getAdminSessionFromRequestObj } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();

    const [
      totalUsers,
      totalRequests,
      pendingCount,
      inProgressCount,
      completedCount,
      rejectedCount,
      activeAds,
      totalComments,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments(),
      RequestModel.countDocuments(),
      RequestModel.countDocuments({ status: "pending" }),
      RequestModel.countDocuments({ status: "in_progress" }),
      RequestModel.countDocuments({ status: "completed" }),
      RequestModel.countDocuments({ status: "rejected" }),
      Ad.countDocuments({ isActive: true }),
      Comment.countDocuments(),
      RequestModel.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    return NextResponse.json({
      totalUsers,
      totalRequests,
      pendingCount,
      inProgressCount,
      completedCount,
      rejectedCount,
      activeAds,
      totalComments,
      recentRequests,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return NextResponse.json({ error: "Failed to load analytics." }, { status: 500 });
  }
}

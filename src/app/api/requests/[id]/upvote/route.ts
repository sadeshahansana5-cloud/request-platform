import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import User from "@/lib/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import type { Types } from "mongoose";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Sign in to upvote requests." }, { status: 401 });
    }

    await connectDB();

    const item = await RequestModel.findOne({ shortId: params.id });
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const alreadyUpvoted = item.upvotes.some((u: Types.ObjectId) => u.toString() === session.userId);

    if (alreadyUpvoted) {
      item.upvotes = item.upvotes.filter((u: Types.ObjectId) => u.toString() !== session.userId);
      user.upvotedRequests = user.upvotedRequests.filter(
        (r: Types.ObjectId) => r.toString() !== item._id.toString()
      );
    } else {
      item.upvotes.push(user._id);
      user.upvotedRequests.push(item._id);
    }

    item.upvoteCount = item.upvotes.length;

    await Promise.all([item.save(), user.save()]);

    return NextResponse.json({
      upvoteCount: item.upvoteCount,
      upvoted: !alreadyUpvoted,
    });
  } catch (err) {
    console.error("Upvote error:", err);
    return NextResponse.json({ error: "Failed to update upvote." }, { status: 500 });
  }
}

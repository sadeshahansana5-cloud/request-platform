import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import Request from "@/lib/models/Request";
import { getSessionFromCookies } from "@/lib/auth";

export async function GET() {
  const session = getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  await connectDB();
  const user = await User.findById(session.userId).lean<{
    _id: string;
    name: string;
    email: string;
    role: string;
    avatarSeed: string;
    createdAt: Date;
    upvotedRequests: string[];
  }>();

  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const [myRequests, upvoted] = await Promise.all([
    Request.find({ author: user._id }).sort({ createdAt: -1 }).lean(),
    Request.find({ _id: { $in: user.upvotedRequests } }).sort({ createdAt: -1 }).lean(),
  ]);

  return NextResponse.json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarSeed: user.avatarSeed,
      createdAt: user.createdAt,
    },
    myRequests,
    upvotedRequests: upvoted,
  });
}

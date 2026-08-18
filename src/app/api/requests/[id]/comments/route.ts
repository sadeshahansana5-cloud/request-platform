import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import Comment from "@/lib/models/Comment";
import User from "@/lib/models/User";
import { getSessionFromRequest } from "@/lib/auth";

const createSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(2000),
  parentComment: z.string().nullable().optional(),
});

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();

    const item = await RequestModel.findOne({ shortId: params.id }).select("_id");
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    const comments = await Comment.find({ request: item._id }).sort({ createdAt: 1 }).lean();

    return NextResponse.json({ comments });
  } catch (err) {
    console.error("List comments error:", err);
    return NextResponse.json({ error: "Failed to load comments." }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Sign in to comment." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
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

    if (parsed.data.parentComment) {
      const parent = await Comment.findById(parsed.data.parentComment);
      if (!parent || parent.request.toString() !== item._id.toString()) {
        return NextResponse.json({ error: "Invalid parent comment." }, { status: 400 });
      }
    }

    const comment = await Comment.create({
      request: item._id,
      author: user._id,
      authorName: user.name,
      content: parsed.data.content,
      parentComment: parsed.data.parentComment || null,
    });

    item.commentCount += 1;
    await item.save();

    return NextResponse.json({ comment }, { status: 201 });
  } catch (err) {
    console.error("Create comment error:", err);
    return NextResponse.json({ error: "Failed to post comment." }, { status: 500 });
  }
}

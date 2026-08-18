import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import Comment from "@/lib/models/Comment";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    const item = await RequestModel.findOne({ shortId: params.id }).lean();
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }
    return NextResponse.json({ request: item });
  } catch (err) {
    console.error("Get request error:", err);
    return NextResponse.json({ error: "Failed to load request." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    await connectDB();
    const item = await RequestModel.findOne({ shortId: params.id });
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    if (item.author.toString() !== session.userId && session.role !== "admin") {
      return NextResponse.json({ error: "You cannot edit this request." }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, tags, mediaLinks } = body;

    if (title) item.title = String(title).trim().slice(0, 150);
    if (description) item.description = String(description).trim().slice(0, 5000);
    if (Array.isArray(tags)) item.tags = tags.slice(0, 10).map((t: string) => String(t).toLowerCase());
    if (Array.isArray(mediaLinks)) item.mediaLinks = mediaLinks.slice(0, 5);

    await item.save();

    return NextResponse.json({ request: item });
  } catch (err) {
    console.error("Update request error:", err);
    return NextResponse.json({ error: "Failed to update request." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    await connectDB();
    const item = await RequestModel.findOne({ shortId: params.id });
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    if (item.author.toString() !== session.userId && session.role !== "admin") {
      return NextResponse.json({ error: "You cannot delete this request." }, { status: 403 });
    }

    await Comment.deleteMany({ request: item._id });
    await item.deleteOne();

    return NextResponse.json({ message: "Request deleted." });
  } catch (err) {
    console.error("Delete request error:", err);
    return NextResponse.json({ error: "Failed to delete request." }, { status: 500 });
  }
}

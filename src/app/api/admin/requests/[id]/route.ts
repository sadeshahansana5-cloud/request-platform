import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import Comment from "@/lib/models/Comment";
import { getAdminSessionFromRequestObj } from "@/lib/auth";
import { STATUSES } from "@/lib/utils";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();
    const item = await RequestModel.findOne({ shortId: params.id });
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }

    const body = await req.json();
    const { status, isPinned, isApproved, title, description } = body;

    if (status !== undefined) {
      if (!STATUSES.includes(status)) {
        return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
      }
      item.status = status;
    }
    if (typeof isPinned === "boolean") item.isPinned = isPinned;
    if (typeof isApproved === "boolean") item.isApproved = isApproved;
    if (title) item.title = String(title).trim().slice(0, 150);
    if (description) item.description = String(description).trim().slice(0, 5000);

    await item.save();

    return NextResponse.json({ request: item });
  } catch (err) {
    console.error("Admin update request error:", err);
    return NextResponse.json({ error: "Failed to update request." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();
    const item = await RequestModel.findOne({ shortId: params.id });
    if (!item) {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }
    await Comment.deleteMany({ request: item._id });
    await item.deleteOne();
    return NextResponse.json({ message: "Request deleted." });
  } catch (err) {
    console.error("Admin delete request error:", err);
    return NextResponse.json({ error: "Failed to delete request." }, { status: 500 });
  }
}

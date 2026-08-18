import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Ad from "@/lib/models/Ad";
import { getAdminSessionFromRequestObj } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();
    const ad = await Ad.findById(params.id);
    if (!ad) {
      return NextResponse.json({ error: "Ad not found." }, { status: 404 });
    }

    const body = await req.json();
    const { title, imageUrl, targetUrl, placement, isActive } = body;

    if (title) ad.title = String(title).trim().slice(0, 100);
    if (imageUrl) ad.imageUrl = String(imageUrl).trim();
    if (targetUrl) ad.targetUrl = String(targetUrl).trim();
    if (placement) ad.placement = placement;
    if (typeof isActive === "boolean") ad.isActive = isActive;

    await ad.save();

    return NextResponse.json({ ad });
  } catch (err) {
    console.error("Admin update ad error:", err);
    return NextResponse.json({ error: "Failed to update ad." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = getAdminSessionFromRequestObj(req);
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  }

  try {
    await connectDB();
    const ad = await Ad.findById(params.id);
    if (!ad) {
      return NextResponse.json({ error: "Ad not found." }, { status: 404 });
    }
    await ad.deleteOne();
    return NextResponse.json({ message: "Ad deleted." });
  } catch (err) {
    console.error("Admin delete ad error:", err);
    return NextResponse.json({ error: "Failed to delete ad." }, { status: 500 });
  }
}

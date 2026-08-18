import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import RequestModel from "@/lib/models/Request";
import User from "@/lib/models/User";
import { getSessionFromRequest } from "@/lib/auth";
import { generateShortId, CATEGORIES } from "@/lib/utils";

const createSchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(150),
  description: z.string().trim().min(15, "Description must be at least 15 characters").max(5000),
  category: z.enum(CATEGORIES as unknown as [string, ...string[]]),
  tags: z.array(z.string().trim().max(30)).max(10).optional().default([]),
  mediaLinks: z.array(z.string().trim().url()).max(5).optional().default([]),
});

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const sort = searchParams.get("sort") || "latest";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = { isApproved: true };
    if (category && category !== "all") filter.category = category;
    if (status && status !== "all") filter.status = status;
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } },
      ];
    }

    let sortStage: Record<string, 1 | -1> = { isPinned: -1, createdAt: -1 };
    if (sort === "popular") sortStage = { isPinned: -1, upvoteCount: -1, createdAt: -1 };
    if (sort === "discussed") sortStage = { isPinned: -1, commentCount: -1, createdAt: -1 };

    const [items, total] = await Promise.all([
      RequestModel.find(filter)
        .sort(sortStage)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      RequestModel.countDocuments(filter),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error("List requests error:", err);
    return NextResponse.json({ error: "Failed to load requests." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "You must be signed in to submit a request." }, { status: 401 });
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

    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const { title, description, category, tags, mediaLinks } = parsed.data;

    let shortId = generateShortId();
    // Guarantee uniqueness (astronomically unlikely to collide, but be safe).
    while (await RequestModel.exists({ shortId })) {
      shortId = generateShortId();
    }

    const newRequest = await RequestModel.create({
      shortId,
      title,
      description,
      category,
      tags: tags.map((t) => t.toLowerCase()),
      mediaLinks,
      author: user._id,
      authorName: user.name,
    });

    user.requestCount += 1;
    await user.save();

    return NextResponse.json({ request: newRequest }, { status: 201 });
  } catch (err) {
    console.error("Create request error:", err);
    return NextResponse.json({ error: "Failed to create request." }, { status: 500 });
  }
}

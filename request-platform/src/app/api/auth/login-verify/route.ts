import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import Otp from "@/lib/models/Otp";
import { signToken, setSessionCookie } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().email(),
  code: z.string().length(6),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const { code } = parsed.data;

    await connectDB();

    const otpDoc = await Otp.findOne({ email, purpose: "login" }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return NextResponse.json(
        { error: "No pending login found. Please sign in again." },
        { status: 400 }
      );
    }

    if (otpDoc.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return NextResponse.json({ error: "This code has expired. Please sign in again." }, { status: 400 });
    }

    if (otpDoc.attempts >= 5) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please sign in again." },
        { status: 400 }
      );
    }

    if (otpDoc.code !== code) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return NextResponse.json({ error: "Incorrect code. Please try again." }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    await Otp.deleteOne({ _id: otpDoc._id });

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    setSessionCookie(token);

    return NextResponse.json({
      message: "Signed in successfully.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login verify error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

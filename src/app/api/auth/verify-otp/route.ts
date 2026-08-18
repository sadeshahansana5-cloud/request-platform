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

    const otpDoc = await Otp.findOne({ email, purpose: "register" }).sort({ createdAt: -1 });

    if (!otpDoc) {
      return NextResponse.json(
        { error: "No pending verification found. Please register again." },
        { status: 400 }
      );
    }

    if (otpDoc.expiresAt < new Date()) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return NextResponse.json({ error: "This code has expired. Please register again." }, { status: 400 });
    }

    if (otpDoc.attempts >= 5) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please register again." },
        { status: 400 }
      );
    }

    if (otpDoc.code !== code) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      return NextResponse.json({ error: "Incorrect code. Please try again." }, { status: 400 });
    }

    const payload = JSON.parse(otpDoc.payload || "{}");

    const existing = await User.findOne({ email });
    if (existing) {
      await Otp.deleteOne({ _id: otpDoc._id });
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user = await User.create({
      name: payload.name,
      email,
      password: payload.password,
      isVerified: true,
      role: "user",
    });

    await Otp.deleteOne({ _id: otpDoc._id });

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    setSessionCookie(token);

    return NextResponse.json({
      message: "Account verified successfully.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Verify OTP error:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

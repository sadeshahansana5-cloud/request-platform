import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  avatarSeed: string;
  isVerified: boolean;
  role: "user" | "admin";
  requestCount: number;
  upvotedRequests: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    avatarSeed: { type: String, default: () => Math.random().toString(36).slice(2, 10) },
    isVerified: { type: Boolean, default: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    requestCount: { type: Number, default: 0 },
    upvotedRequests: [{ type: Schema.Types.ObjectId, ref: "Request" }],
  },
  { timestamps: true }
);

export default models.User || model<IUser>("User", UserSchema);

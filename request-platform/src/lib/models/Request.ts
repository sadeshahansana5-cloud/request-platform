import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IRequest extends Document {
  shortId: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  mediaLinks: string[];
  status: "pending" | "in_progress" | "completed" | "rejected";
  isPinned: boolean;
  isApproved: boolean;
  upvotes: mongoose.Types.ObjectId[];
  upvoteCount: number;
  commentCount: number;
  author: mongoose.Types.ObjectId;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequest>(
  {
    shortId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, required: true, maxlength: 5000 },
    category: { type: String, required: true },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    mediaLinks: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "rejected"],
      default: "pending",
      index: true,
    },
    isPinned: { type: Boolean, default: false, index: true },
    isApproved: { type: Boolean, default: true },
    upvotes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    upvoteCount: { type: Number, default: 0, index: true },
    commentCount: { type: Number, default: 0, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
  },
  { timestamps: true }
);

RequestSchema.index({ title: "text", description: "text", tags: "text" });

export default models.Request || model<IRequest>("Request", RequestSchema);

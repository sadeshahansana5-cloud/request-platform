import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IComment extends Document {
  request: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  authorName: string;
  content: string;
  parentComment: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    request: { type: Schema.Types.ObjectId, ref: "Request", required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    authorName: { type: String, required: true },
    content: { type: String, required: true, maxlength: 2000 },
    parentComment: { type: Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
  },
  { timestamps: true }
);

export default models.Comment || model<IComment>("Comment", CommentSchema);

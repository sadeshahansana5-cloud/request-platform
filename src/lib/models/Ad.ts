import { Schema, models, model, Document } from "mongoose";

export interface IAd extends Document {
  title: string;
  imageUrl: string;
  targetUrl: string;
  placement: "banner_top" | "banner_feed" | "sidebar";
  isActive: boolean;
  impressions: number;
  clicks: number;
  createdAt: Date;
  updatedAt: Date;
}

const AdSchema = new Schema<IAd>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    imageUrl: { type: String, required: true },
    targetUrl: { type: String, required: true },
    placement: {
      type: String,
      enum: ["banner_top", "banner_feed", "sidebar"],
      default: "banner_feed",
    },
    isActive: { type: Boolean, default: true, index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default models.Ad || model<IAd>("Ad", AdSchema);

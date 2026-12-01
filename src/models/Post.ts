import "server-only";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { PLATFORMS } from "@/lib/posts-storage";
import type { SocialPlatform, SocialPost } from "@/types/post";

const PostSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    platform: {
      type: String,
      enum: PLATFORMS,
      required: [true, "Platform is required"],
    },
    url: {
      type: String,
      required: [true, "Video URL is required"],
      trim: true,
      maxlength: [2048, "URL is too long"],
    },
    initialViews: {
      type: Number,
      required: true,
      min: [0, "Initial views cannot be negative"],
      default: 0,
    },
    currentViews: {
      type: Number,
      required: true,
      min: [0, "Current views cannot be negative"],
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

PostSchema.index({ createdAt: -1 });

export type PostDocument = InferSchemaType<typeof PostSchema> & {
  _id: mongoose.Types.ObjectId;
};

export function serializePost(doc: PostDocument): SocialPost {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    platform: doc.platform as SocialPlatform,
    url: doc.url,
    initialViews: doc.initialViews,
    currentViews: doc.currentViews,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

const existingModel = mongoose.models.Post as Model<PostDocument> | undefined;

export const PostModel: Model<PostDocument> =
  existingModel ?? mongoose.model<PostDocument>("Post", PostSchema);

import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  databaseErrorResponse,
  NO_STORE_HEADERS,
  verifySameOrigin,
} from "@/lib/post-validation";
import { INITIAL_SAMPLE_POSTS } from "@/lib/posts-storage";
import { PostModel, serializePost, type PostDocument } from "@/models/Post";

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  try {
    await connectToDatabase();
    const existingCount = await PostModel.countDocuments();
    if (existingCount > 0) {
      const existing = await PostModel.find({})
        .sort({ createdAt: -1 })
        .lean<PostDocument[]>();
      return NextResponse.json(
        { posts: existing.map(serializePost) },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const payload = INITIAL_SAMPLE_POSTS.map((post) => ({
      title: post.title,
      description: post.description,
      platform: post.platform,
      url: post.url,
      initialViews: post.initialViews,
      currentViews: post.currentViews,
    }));

    const inserted = await PostModel.insertMany(payload);
    const docs = inserted.map((doc) =>
      serializePost(doc.toObject() as PostDocument)
    );

    return NextResponse.json(
      { posts: docs },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

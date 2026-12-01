import "server-only";
import { connectToDatabase, getMongoConfigError } from "@/lib/mongodb";
import { PostModel, serializePost, type PostDocument } from "@/models/Post";
import type { SocialPost } from "@/types/post";

export async function getInitialPosts(): Promise<{
  posts: SocialPost[];
  error: string | null;
}> {
  const configError = getMongoConfigError();
  if (configError) {
    return { posts: [], error: configError };
  }

  try {
    await connectToDatabase();
    const docs = await PostModel.find({})
      .sort({ createdAt: -1 })
      .lean<PostDocument[]>();

    return {
      posts: docs.map(serializePost),
      error: null,
    };
  } catch (error) {
    console.error(
      "Initial MongoDB fetch error:",
      error instanceof Error ? error.message : error
    );
    return {
      posts: [],
      error:
        "Unable to connect to MongoDB Atlas. Please check your cluster URI and network access.",
    };
  }
}

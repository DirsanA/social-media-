import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  databaseErrorResponse,
  NO_STORE_HEADERS,
  validateCreatePayload,
  verifySameOrigin,
} from "@/lib/post-validation";
import { PostModel, serializePost, type PostDocument } from "@/models/Post";

export async function GET() {
  try {
    await connectToDatabase();
    const docs = await PostModel.find({})
      .sort({ createdAt: -1 })
      .lean<PostDocument[]>();

    return NextResponse.json(
      { posts: docs.map(serializePost) },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

export async function POST(request: Request) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const validation = validateCreatePayload(body);
  if ("error" in validation) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();
    const created = await PostModel.create(validation.data);

    return NextResponse.json(
      { post: serializePost(created.toObject() as PostDocument) },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

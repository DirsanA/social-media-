import mongoose from "mongoose";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  databaseErrorResponse,
  NO_STORE_HEADERS,
  validateUpdatePayload,
  verifySameOrigin,
} from "@/lib/post-validation";
import { PostModel, serializePost, type PostDocument } from "@/models/Post";

export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/posts/[id]">
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Invalid post ID." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const validation = validateUpdatePayload(body);
  if ("error" in validation) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();
    const updated = await PostModel.findByIdAndUpdate(
      id,
      { $set: validation.data },
      { new: true, runValidators: true }
    ).lean<PostDocument | null>();

    if (!updated) {
      return NextResponse.json(
        { error: "Post not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { post: serializePost(updated) },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext<"/api/posts/[id]">
) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { error: "Invalid post ID." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await connectToDatabase();
    const deleted = await PostModel.findByIdAndDelete(id).lean<PostDocument | null>();

    if (!deleted) {
      return NextResponse.json(
        { error: "Post not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { deletedId: id },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    return databaseErrorResponse(error);
  }
}

import "server-only";
import { NextResponse } from "next/server";
import { isValidSocialUrl, PLATFORMS } from "@/lib/posts-storage";
import { getMongoConfigError } from "@/lib/mongodb";
import type { SocialPlatform } from "@/types/post";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export interface ValidatedCreatePost {
  title: string;
  description: string;
  platform: SocialPlatform;
  url: string;
  initialViews: number;
  currentViews: number;
}

export interface ValidatedUpdatePost {
  title?: string;
  description?: string;
  platform?: SocialPlatform;
  url?: string;
  initialViews?: number;
  currentViews?: number;
}

function isPlatform(value: unknown): value is SocialPlatform {
  return typeof value === "string" && PLATFORMS.includes(value as SocialPlatform);
}

function parseNonNegativeInt(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

export function validateCreatePayload(
  body: unknown
): { data: ValidatedCreatePost } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body." };
  }

  const record = body as Record<string, unknown>;
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const description =
    typeof record.description === "string" ? record.description.trim() : "";
  const url = typeof record.url === "string" ? record.url.trim() : "";
  const platform = record.platform;
  const initialViews = parseNonNegativeInt(record.initialViews ?? 0);
  const currentViews =
    record.currentViews !== undefined
      ? parseNonNegativeInt(record.currentViews)
      : initialViews;

  if (!title || title.length > 200) {
    return { error: "Title is required and must be 200 characters or fewer." };
  }
  if (!description || description.length > 1000) {
    return {
      error: "Description is required and must be 1000 characters or fewer.",
    };
  }
  if (!isValidSocialUrl(url) || url.length > 2048) {
    return { error: "A valid http:// or https:// video URL is required." };
  }
  if (!isPlatform(platform)) {
    return { error: "Platform must be TikTok, YouTube, Instagram, or Facebook." };
  }
  if (initialViews === null || currentViews === null) {
    return { error: "View counts must be non-negative numbers." };
  }

  return {
    data: {
      title,
      description,
      platform,
      url,
      initialViews,
      currentViews,
    },
  };
}

export function validateUpdatePayload(
  body: unknown
): { data: ValidatedUpdatePost } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "Invalid request body." };
  }

  const record = body as Record<string, unknown>;
  const updates: ValidatedUpdatePost = {};

  if ("title" in record) {
    const title = typeof record.title === "string" ? record.title.trim() : "";
    if (!title || title.length > 200) {
      return { error: "Title is required and must be 200 characters or fewer." };
    }
    updates.title = title;
  }

  if ("description" in record) {
    const description =
      typeof record.description === "string" ? record.description.trim() : "";
    if (!description || description.length > 1000) {
      return {
        error: "Description is required and must be 1000 characters or fewer.",
      };
    }
    updates.description = description;
  }

  if ("url" in record) {
    const url = typeof record.url === "string" ? record.url.trim() : "";
    if (!isValidSocialUrl(url) || url.length > 2048) {
      return { error: "A valid http:// or https:// video URL is required." };
    }
    updates.url = url;
  }

  if ("platform" in record) {
    if (!isPlatform(record.platform)) {
      return {
        error: "Platform must be TikTok, YouTube, Instagram, or Facebook.",
      };
    }
    updates.platform = record.platform;
  }

  if ("initialViews" in record) {
    const initialViews = parseNonNegativeInt(record.initialViews);
    if (initialViews === null) {
      return { error: "Initial views must be a non-negative number." };
    }
    updates.initialViews = initialViews;
  }

  if ("currentViews" in record) {
    const currentViews = parseNonNegativeInt(record.currentViews);
    if (currentViews === null) {
      return { error: "Current views must be a non-negative number." };
    }
    updates.currentViews = currentViews;
  }

  if (Object.keys(updates).length === 0) {
    return { error: "No valid fields provided for update." };
  }

  return { data: updates };
}

export function verifySameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return null;

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return NextResponse.json(
        { error: "Cross-origin write requests are not allowed." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  return null;
}

export function databaseErrorResponse(error: unknown) {
  const configError = getMongoConfigError();
  if (configError) {
    return NextResponse.json(
      { error: configError, code: "MONGODB_NOT_CONFIGURED" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  console.error("MongoDB API error:", error instanceof Error ? error.message : error);
  return NextResponse.json(
    { error: "Unable to connect to MongoDB Atlas. Please check your cluster URI and network access." },
    { status: 500, headers: NO_STORE_HEADERS }
  );
}

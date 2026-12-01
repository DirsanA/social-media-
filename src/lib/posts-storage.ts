import type { DashboardStats, SocialPlatform, SocialPost } from "@/types/post";

export const PLATFORMS: SocialPlatform[] = [
  "TikTok",
  "YouTube",
  "Instagram",
  "Facebook",
];

export const INITIAL_SAMPLE_POSTS: Omit<
  SocialPost,
  "id" | "createdAt" | "updatedAt"
>[] = [
  {
    title: "60-Second Workflow Automation Demo",
    description:
      "Quick walkthrough showing how we automated our weekly editing pipeline in under a minute. Share this clip to help it reach more creators.",
    platform: "TikTok",
    url: "https://www.tiktok.com/@vercel/video/7321456789012345678",
    initialViews: 1240,
    currentViews: 4890,
  },
  {
    title: "Building Minimalist Product Interfaces in 2026",
    description:
      "Deep dive into typography, hairline borders, and high-contrast spacing systems inspired by modern developer tools.",
    platform: "YouTube",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    initialViews: 3500,
    currentViews: 9120,
  },
  {
    title: "Behind the Scenes: Studio Lighting Setup",
    description:
      "A clean two-light desk setup breakdown for crisp vertical reels without cluttering a small workspace.",
    platform: "Instagram",
    url: "https://www.instagram.com/reel/C8xYzExample01/",
    initialViews: 860,
    currentViews: 2340,
  },
  {
    title: "Community Q&A: Launching Our Next Release",
    description:
      "Highlights from yesterday's live session answering top questions from early supporters and creators.",
    platform: "Facebook",
    url: "https://www.facebook.com/watch/?v=10159876543210987",
    initialViews: 620,
    currentViews: 1580,
  },
];

export function detectPlatformFromUrl(rawUrl: string): SocialPlatform | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();

    if (host.includes("tiktok.com")) return "TikTok";
    if (host.includes("youtube.com") || host.includes("youtu.be")) {
      return "YouTube";
    }
    if (host.includes("instagram.com") || host.includes("instagr.am")) {
      return "Instagram";
    }
    if (
      host.includes("facebook.com") ||
      host.includes("fb.watch") ||
      host.includes("fb.com")
    ) {
      return "Facebook";
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidSocialUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function getUrlDisplayParts(rawUrl: string): {
  host: string;
  path: string;
} {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, "");
    const fullPath = `${parsed.pathname}${parsed.search}`.replace(/\/$/, "");
    return {
      host,
      path: fullPath || "/",
    };
  } catch {
    return {
      host: "link",
      path: rawUrl,
    };
  }
}

export function calculateStats(posts: SocialPost[]): DashboardStats {
  return posts.reduce<DashboardStats>(
    (acc, post) => {
      const initial = Math.max(0, Number(post.initialViews) || 0);
      const current = Math.max(0, Number(post.currentViews) || 0);
      acc.totalPosts += 1;
      acc.startingViews += initial;
      acc.currentViews += current;
      acc.totalIncrease += current - initial;
      return acc;
    },
    {
      totalPosts: 0,
      startingViews: 0,
      currentViews: 0,
      totalIncrease: 0,
    }
  );
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function getWhatsAppShareUrl(post: SocialPost): string {
  const text = `${post.title} — Watch & share: ${post.url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getTelegramShareUrl(post: SocialPost): string {
  return `https://t.me/share/url?url=${encodeURIComponent(
    post.url
  )}&text=${encodeURIComponent(post.title)}`;
}

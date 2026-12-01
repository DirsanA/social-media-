"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Search, Share2, Sparkles, X } from "lucide-react";
import { PostCard } from "@/components/PostCard";
import { usePosts } from "@/hooks/use-posts";
import { PLATFORMS } from "@/lib/posts-storage";
import type { SocialPlatform, SocialPost } from "@/types/post";

interface HomeFeedProps {
  initialPosts?: SocialPost[];
  initialError?: string | null;
}

export function HomeFeed({ initialPosts, initialError = null }: HomeFeedProps) {
  const { posts, isLoaded, error } = usePosts(initialPosts, initialError);
  const [selectedPlatform, setSelectedPlatform] = useState<
    SocialPlatform | "All"
  >("All");
  const [query, setQuery] = useState("");

  const platformCounts = useMemo(() => {
    const counts: Record<SocialPlatform | "All", number> = {
      All: posts.length,
      TikTok: 0,
      YouTube: 0,
      Instagram: 0,
      Facebook: 0,
    };
    for (const post of posts) {
      counts[post.platform] = (counts[post.platform] ?? 0) + 1;
    }
    return counts;
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesPlatform =
        selectedPlatform === "All" || post.platform === selectedPlatform;
      if (!matchesPlatform) return false;

      if (!normalized) return true;
      return (
        post.title.toLowerCase().includes(normalized) ||
        post.description.toLowerCase().includes(normalized) ||
        post.platform.toLowerCase().includes(normalized) ||
        post.url.toLowerCase().includes(normalized)
      );
    });
  }, [posts, selectedPlatform, query]);

  return (
    <main className="w-full flex-1">
      <div className="border-b border-zinc-200/80 bg-[radial-gradient(ellipse_85%_60%_at_50%_-15%,rgba(37,99,235,0.08),transparent)]">
        <div className="mx-auto max-w-6xl px-4 pt-8 pb-7 sm:px-6 sm:pt-14 sm:pb-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/90 bg-blue-50/80 px-3 py-1 text-xs font-medium text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Curated Video Links</span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/90 bg-white px-3 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
              <Share2 className="h-3.5 w-3.5 text-blue-600" />
              <span>
                {isLoaded ? `${posts.length} links ready to share` : "Loading..."}
              </span>
            </span>
          </div>

          <h1 className="mt-4 max-w-2xl text-2xl font-semibold tracking-tight text-zinc-950 sm:text-4xl sm:leading-[1.12]">
            Share social videos with friends in one tap
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
            Explore featured clips across TikTok, YouTube, Instagram, and
            Facebook. Send directly via WhatsApp or Telegram, or copy any link
            instantly — no sign-up required.
          </p>

          <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div
              className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
              role="tablist"
              aria-label="Filter by platform"
            >
              {(["All", ...PLATFORMS] as const).map((platform) => {
                const active = selectedPlatform === platform;
                const count = platformCounts[platform];
                return (
                  <button
                    key={platform}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedPlatform(platform)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? "bg-zinc-950 text-white shadow-xs"
                        : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                    }`}
                  >
                    <span>{platform}</span>
                    {count > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                          active
                            ? "bg-white/15 text-zinc-100"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search videos or platforms..."
                aria-label="Search videos"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white pr-8 pl-9 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg sm:text-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {error && (
          <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!isLoaded ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-64 animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-5"
              />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 px-6 py-14 text-center">
            <p className="text-sm font-medium text-zinc-900">
              {posts.length === 0
                ? "No social media posts have been uploaded yet."
                : "No posts match your current filter."}
            </p>
            <p className="mt-1.5 text-xs text-zinc-500">
              {posts.length === 0 ? (
                <>
                  Open the{" "}
                  <Link
                    href="/admin"
                    className="font-medium text-blue-600 hover:underline"
                  >
                    Admin Dashboard
                  </Link>{" "}
                  to publish your first video link.
                </>
              ) : (
                "Try selecting All platforms or clearing your search."
              )}
            </p>
          </div>
        ) : (
          <section
            aria-label="Social media posts"
            className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
          >
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

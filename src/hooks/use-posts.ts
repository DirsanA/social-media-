"use client";

import { useCallback, useEffect, useState } from "react";
import type { SocialPlatform, SocialPost } from "@/types/post";

export interface CreatePostInput {
  title: string;
  description: string;
  url: string;
  platform: SocialPlatform;
  initialViews: number;
}

export interface UpdatePostInput {
  title?: string;
  description?: string;
  url?: string;
  platform?: SocialPlatform;
  initialViews?: number;
  currentViews?: number;
}

async function parseErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (body?.error) return body.error;
  } catch {
    // Ignore non-JSON error responses
  }
  return fallback;
}

export function usePosts(
  initialPosts?: SocialPost[],
  initialError: string | null = null
) {
  const hasInitial = initialPosts !== undefined;
  const [posts, setPosts] = useState<SocialPost[]>(initialPosts ?? []);
  const [isLoaded, setIsLoaded] = useState(hasInitial);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const refreshPosts = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/posts", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        const message = await parseErrorMessage(
          response,
          "Failed to load posts from MongoDB."
        );
        setError(message);
        setIsLoaded(true);
        return;
      }

      const data = (await response.json()) as { posts: SocialPost[] };
      setPosts(Array.isArray(data.posts) ? data.posts : []);
      setError(null);
      setIsLoaded(true);
    } catch {
      setError("Network error while connecting to the server.");
      setIsLoaded(true);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (!hasInitial) {
      const load = async () => {
        try {
          const response = await fetch("/api/posts", {
            method: "GET",
            cache: "no-store",
          });

          if (!active) return;

          if (!response.ok) {
            const message = await parseErrorMessage(
              response,
              "Failed to load posts from MongoDB."
            );
            setError(message);
            setIsLoaded(true);
            return;
          }

          const data = (await response.json()) as { posts: SocialPost[] };
          if (!active) return;
          setPosts(Array.isArray(data.posts) ? data.posts : []);
          setError(null);
          setIsLoaded(true);
        } catch {
          if (!active) return;
          setError("Network error while connecting to the server.");
          setIsLoaded(true);
        }
      };

      void load();
    }

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void refreshPosts();
      }
    };

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshPosts();
      }
    }, 15000);

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [hasInitial, refreshPosts]);

  const createPost = useCallback(async (input: CreatePostInput) => {
    const response = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      const message = await parseErrorMessage(
        response,
        "Failed to create post."
      );
      throw new Error(message);
    }

    const data = (await response.json()) as { post: SocialPost };
    setPosts((prev) => [data.post, ...prev]);
    setError(null);
    return data.post;
  }, []);

  const updatePost = useCallback(
    async (id: string, input: UpdatePostInput) => {
      const response = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const message = await parseErrorMessage(
          response,
          "Failed to update post."
        );
        throw new Error(message);
      }

      const data = (await response.json()) as { post: SocialPost };
      setPosts((prev) =>
        prev.map((item) => (item.id === id ? data.post : item))
      );
      setError(null);
      return data.post;
    },
    []
  );

  const deletePost = useCallback(async (id: string) => {
    const response = await fetch(`/api/posts/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const message = await parseErrorMessage(
        response,
        "Failed to delete post."
      );
      throw new Error(message);
    }

    setPosts((prev) => prev.filter((item) => item.id !== id));
    setError(null);
  }, []);

  const seedSamplePosts = useCallback(async () => {
    const response = await fetch("/api/posts/seed", {
      method: "POST",
    });

    if (!response.ok) {
      const message = await parseErrorMessage(
        response,
        "Failed to load sample posts."
      );
      throw new Error(message);
    }

    const data = (await response.json()) as { posts: SocialPost[] };
    setPosts(Array.isArray(data.posts) ? data.posts : []);
    setError(null);
    return data.posts;
  }, []);

  return {
    posts,
    isLoaded,
    isRefreshing,
    error,
    refreshPosts,
    createPost,
    updatePost,
    deletePost,
    seedSamplePosts,
  };
}

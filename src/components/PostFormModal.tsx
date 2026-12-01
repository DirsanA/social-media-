"use client";

import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import {
  detectPlatformFromUrl,
  isValidSocialUrl,
  PLATFORMS,
} from "@/lib/posts-storage";
import type { SocialPlatform, SocialPost } from "@/types/post";

export interface PostFormValues {
  title: string;
  description: string;
  url: string;
  platform: SocialPlatform;
  initialViews: number;
  currentViews: number;
}

interface PostFormModalProps {
  open: boolean;
  editingPost: SocialPost | null;
  onClose: () => void;
  onSubmit: (values: PostFormValues) => Promise<void>;
}

function PostFormDialog({
  editingPost,
  onClose,
  onSubmit,
}: Omit<PostFormModalProps, "open">) {
  const [title, setTitle] = useState(editingPost?.title ?? "");
  const [description, setDescription] = useState(
    editingPost?.description ?? ""
  );
  const [url, setUrl] = useState(editingPost?.url ?? "");
  const [platform, setPlatform] = useState<SocialPlatform>(
    editingPost?.platform ?? "TikTok"
  );
  const [platformTouched, setPlatformTouched] = useState(Boolean(editingPost));
  const [initialViews, setInitialViews] = useState(
    editingPost ? String(editingPost.initialViews) : "0"
  );
  const [currentViews, setCurrentViews] = useState(
    editingPost ? String(editingPost.currentViews) : "0"
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose, submitting]);

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    if (!platformTouched) {
      const detected = detectPlatformFromUrl(nextUrl);
      if (detected) {
        setPlatform(detected);
      }
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedUrl = url.trim();
    const parsedInitial = Math.max(0, Math.floor(Number(initialViews) || 0));
    const parsedCurrent = editingPost
      ? Math.max(0, Math.floor(Number(currentViews) || 0))
      : parsedInitial;

    if (!trimmedTitle) {
      setError("Please enter a post title.");
      return;
    }
    if (!trimmedDesc) {
      setError("Please enter a short description.");
      return;
    }
    if (!isValidSocialUrl(trimmedUrl)) {
      setError("Please paste a valid http:// or https:// social media URL.");
      return;
    }
    if (Number.isNaN(Number(initialViews)) || Number(initialViews) < 0) {
      setError("Initial view count must be 0 or greater.");
      return;
    }
    if (
      editingPost &&
      (Number.isNaN(Number(currentViews)) || Number(currentViews) < 0)
    ) {
      setError("Current view count must be 0 or greater.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDesc,
        url: trimmedUrl,
        platform,
        initialViews: parsedInitial,
        currentViews: parsedCurrent,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save post to MongoDB."
      );
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-950/15 sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-100 bg-white/95 px-5 py-4 backdrop-blur-sm sm:px-6">
          <div>
            <h2
              id="post-modal-title"
              className="text-base font-semibold tracking-tight text-zinc-950"
            >
              {editingPost ? "Edit Social Post" : "Add New Social Post"}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {editingPost
                ? "Update post details, URL, or view counts."
                : "Paste a TikTok, YouTube, Instagram, or Facebook link."}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="post-url"
              className="block text-xs font-medium text-zinc-700"
            >
              Video URL
            </label>
            <input
              id="post-url"
              type="url"
              value={url}
              onChange={(event) => handleUrlChange(event.target.value)}
              placeholder="https://www.tiktok.com/@creator/video/..."
              className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 font-mono text-xs text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="post-platform"
                className="block text-xs font-medium text-zinc-700"
              >
                Platform
              </label>
              <select
                id="post-platform"
                value={platform}
                onChange={(event) => {
                  setPlatform(event.target.value as SocialPlatform);
                  setPlatformTouched(true);
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg"
              >
                {PLATFORMS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="post-initial-views"
                className="block text-xs font-medium text-zinc-700"
              >
                Initial View Count
              </label>
              <input
                id="post-initial-views"
                type="number"
                min={0}
                step={1}
                value={initialViews}
                onChange={(event) => setInitialViews(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 font-mono text-sm text-zinc-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg"
                required
              />
            </div>
          </div>

          {editingPost && (
            <div>
              <label
                htmlFor="post-current-views"
                className="block text-xs font-medium text-zinc-700"
              >
                Current View Count
              </label>
              <input
                id="post-current-views"
                type="number"
                min={0}
                step={1}
                value={currentViews}
                onChange={(event) => setCurrentViews(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 font-mono text-sm text-zinc-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg"
                required
              />
            </div>
          )}

          <div>
            <label
              htmlFor="post-title"
              className="block text-xs font-medium text-zinc-700"
            >
              Title
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. 60-Second Workflow Automation Demo"
              className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:h-9 sm:rounded-lg"
              required
            />
          </div>

          <div>
            <label
              htmlFor="post-description"
              className="block text-xs font-medium text-zinc-700"
            >
              Description
            </label>
            <textarea
              id="post-description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Brief summary so visitors know what they are sharing..."
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 sm:rounded-lg sm:py-2"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-zinc-100 pt-4 sm:flex sm:items-center sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="h-10 cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-50 sm:h-9 sm:rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 cursor-pointer rounded-xl bg-blue-600 px-4 text-xs font-medium text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 disabled:opacity-60 sm:h-9 sm:rounded-lg"
            >
              {submitting
                ? "Saving..."
                : editingPost
                  ? "Save Changes"
                  : "Add Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PostFormModal({
  open,
  editingPost,
  onClose,
  onSubmit,
}: PostFormModalProps) {
  if (!open) return null;

  return (
    <PostFormDialog
      key={editingPost?.id ?? "new"}
      editingPost={editingPost}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

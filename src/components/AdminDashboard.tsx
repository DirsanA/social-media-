"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { AdminStats } from "@/components/AdminStats";
import { PlatformBadge } from "@/components/PlatformBadge";
import {
  PostFormModal,
  type PostFormValues,
} from "@/components/PostFormModal";
import { usePosts } from "@/hooks/use-posts";
import { calculateStats, formatNumber } from "@/lib/posts-storage";
import type { SocialPost } from "@/types/post";

interface AdminDashboardProps {
  initialPosts?: SocialPost[];
  initialError?: string | null;
}

function AdminPostRow({
  post,
  onUpdateCurrentViews,
  onEdit,
  onDelete,
}: {
  post: SocialPost;
  onUpdateCurrentViews: (id: string, nextViews: number) => Promise<void>;
  onEdit: (post: SocialPost) => void;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [savingViews, setSavingViews] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const viewsValue = draft ?? String(post.currentViews);
  const parsedDraft = Math.max(0, Math.floor(Number(viewsValue) || 0));
  const isDirty = draft !== null && parsedDraft !== post.currentViews;
  const delta = post.currentViews - post.initialViews;

  const commitViews = async () => {
    const clean = Math.max(0, Math.floor(Number(viewsValue) || 0));
    setSavingViews(true);
    try {
      await onUpdateCurrentViews(post.id, clean);
      setDraft(null);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 1500);
    } finally {
      setSavingViews(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(post.id);
    } finally {
      setDeleting(false);
      setConfirmingDelete(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 transition-colors hover:bg-zinc-50/50 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <PlatformBadge platform={post.platform} />
          <h3 className="text-sm font-semibold text-zinc-950 sm:truncate">
            {post.title}
          </h3>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600">
          {post.description}
        </p>

        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex max-w-full items-center gap-1.5 font-mono text-xs text-zinc-500 transition-colors hover:text-blue-600"
        >
          <ExternalLink className="h-3 w-3 shrink-0" />
          <span className="truncate">{post.url}</span>
        </a>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3 lg:flex lg:items-center lg:gap-4 lg:border-0 lg:bg-transparent lg:p-0">
          <div className="lg:min-w-[82px]">
            <span className="block text-[11px] font-medium text-zinc-400">
              Initial Views
            </span>
            <span className="mt-0.5 block font-mono text-sm font-medium text-zinc-700 tabular-nums">
              {formatNumber(post.initialViews)}
            </span>
          </div>

          <div className="lg:min-w-[84px]">
            <span className="block text-[11px] font-medium text-zinc-400">
              Increase
            </span>
            <span
              className={`mt-0.5 block font-mono text-sm font-semibold tabular-nums ${
                delta > 0
                  ? "text-blue-600"
                  : delta < 0
                    ? "text-rose-600"
                    : "text-zinc-500"
              }`}
            >
              {delta > 0 ? `+${formatNumber(delta)}` : formatNumber(delta)}
            </span>
          </div>

          <div className="col-span-2 lg:order-2 lg:col-span-1">
            <label
              htmlFor={`views-${post.id}`}
              className="block text-[11px] font-medium text-zinc-400"
            >
              Current Views
            </label>
            <div className="mt-1 flex items-center gap-1.5 lg:mt-0.5">
              <input
                id={`views-${post.id}`}
                type="number"
                min={0}
                step={1}
                value={viewsValue}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    void commitViews();
                  }
                }}
                className="h-9 min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-xs text-zinc-950 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/15 lg:h-8 lg:w-28 lg:flex-none"
              />
              <button
                type="button"
                onClick={() => void commitViews()}
                disabled={savingViews || (!isDirty && !justSaved)}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 text-xs font-medium transition-colors lg:h-8 lg:px-2.5 ${
                  justSaved
                    ? "border border-blue-200 bg-blue-50 text-blue-700"
                    : isDirty
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "cursor-default border border-zinc-200 bg-white text-zinc-400 lg:bg-zinc-50"
                }`}
              >
                {justSaved ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Saved</span>
                  </>
                ) : savingViews ? (
                  <span>Saving</span>
                ) : (
                  <span>Update</span>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 lg:flex lg:items-center lg:gap-1.5">
          {confirmingDelete ? (
            <>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="h-9 cursor-pointer rounded-xl bg-rose-600 px-3 text-xs font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-60 lg:h-8 lg:rounded-lg lg:px-2.5"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmingDelete(false)}
                className="h-9 cursor-pointer rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 lg:h-8 lg:rounded-lg lg:px-2.5"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onEdit(post)}
                aria-label={`Edit ${post.title}`}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 lg:h-8 lg:rounded-lg lg:px-2.5"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={`Delete ${post.title}`}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 lg:h-8 lg:rounded-lg lg:px-2.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminDashboard({
  initialPosts,
  initialError = null,
}: AdminDashboardProps) {
  const {
    posts,
    isLoaded,
    isRefreshing,
    error,
    refreshPosts,
    createPost,
    updatePost,
    deletePost,
    seedSamplePosts,
  } = usePosts(initialPosts, initialError);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<SocialPost | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const stats = useMemo(() => calculateStats(posts), [posts]);

  const handleSavePost = async (values: PostFormValues) => {
    setActionError(null);
    if (editingPost) {
      await updatePost(editingPost.id, {
        title: values.title,
        description: values.description,
        url: values.url,
        platform: values.platform,
        initialViews: values.initialViews,
        currentViews: values.currentViews,
      });
    } else {
      await createPost({
        title: values.title,
        description: values.description,
        url: values.url,
        platform: values.platform,
        initialViews: values.initialViews,
      });
    }

    setModalOpen(false);
    setEditingPost(null);
  };

  const handleUpdateCurrentViews = async (id: string, nextViews: number) => {
    setActionError(null);
    try {
      await updatePost(id, { currentViews: nextViews });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update view count."
      );
    }
  };

  const handleDeletePost = async (id: string) => {
    setActionError(null);
    try {
      await deletePost(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete post."
      );
    }
  };

  const handleRestoreSample = async () => {
    setActionError(null);
    setSeeding(true);
    try {
      await seedSamplePosts();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to load sample posts."
      );
    } finally {
      setSeeding(false);
    }
  };

  const displayedError = actionError ?? error;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Upload social video links, edit details, and track view growth.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={() => void refreshPosts()}
            aria-label="Refresh posts from MongoDB"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-60 sm:h-9 sm:rounded-lg"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-blue-600" : ""}`}
            />
            <span className="hidden sm:inline">Sync</span>
          </button>

          <Link
            href="/"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 sm:h-9 sm:flex-none sm:rounded-lg"
          >
            <span>Public Feed</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setEditingPost(null);
              setModalOpen(true);
            }}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-medium text-white shadow-xs shadow-blue-600/20 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 sm:h-9 sm:flex-none sm:rounded-lg"
          >
            <Plus className="h-4 w-4" />
            <span>Add Post</span>
          </button>
        </div>
      </div>

      {displayedError && (
        <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{displayedError}</span>
        </div>
      )}

      <div className="mt-6">
        <AdminStats stats={stats} />
      </div>

      <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.03)]">
        <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-950">
              Uploaded Social Posts
            </h2>
            <p className="text-xs text-zinc-500">
              Update current view counts inline or edit any post.
            </p>
          </div>
          <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 font-mono text-xs font-medium text-zinc-700">
            {posts.length}
          </span>
        </div>

        {!isLoaded ? (
          <div className="space-y-3 p-4 sm:p-5">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-24 animate-pulse rounded-xl bg-zinc-50"
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-zinc-900">
              No posts uploaded yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Add a TikTok, YouTube, Instagram, or Facebook link to publish it
              to the homepage.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setModalOpen(true);
                }}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-medium text-white hover:bg-blue-700 sm:rounded-lg"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Post</span>
              </button>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleRestoreSample()}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-60 sm:rounded-lg"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{seeding ? "Loading..." : "Load Sample Posts"}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {posts.map((post) => (
              <AdminPostRow
                key={post.id}
                post={post}
                onUpdateCurrentViews={handleUpdateCurrentViews}
                onEdit={(selected) => {
                  setEditingPost(selected);
                  setModalOpen(true);
                }}
                onDelete={handleDeletePost}
              />
            ))}
          </div>
        )}
      </section>

      <PostFormModal
        open={modalOpen}
        editingPost={editingPost}
        onClose={() => {
          setModalOpen(false);
          setEditingPost(null);
        }}
        onSubmit={handleSavePost}
      />
    </main>
  );
}

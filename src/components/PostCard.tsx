"use client";

import { useEffect, useRef, useState } from "react";
import {
    ArrowUpRight,
    Check,
    Copy,
    Link2,
    MessageCircle,
    Send,
    Share2,
} from "lucide-react";
import { PLATFORM_META, PlatformBadge } from "@/components/PlatformBadge";
import {
    getTelegramShareUrl,
    getUrlDisplayParts,
    getWhatsAppShareUrl,
} from "@/lib/posts-storage";
import type { SocialPost } from "@/types/post";

export function PostCard({ post }: { post: SocialPost }) {
    const [copied, setCopied] = useState(false);
    const [shareOpen, setShareOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const meta = PLATFORM_META[post.platform];
    const PlatformIcon = meta.Icon;
    const { host, path } = getUrlDisplayParts(post.url);

    useEffect(() => {
        if (!shareOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShareOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setShareOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [shareOpen]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(post.url);
        } catch {
            const textarea = document.createElement("textarea");
            textarea.value = post.url;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
        }

        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
    };

    const handleNativeShare = async () => {
        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
            try {
                await navigator.share({
                    title: post.title,
                    text: post.description,
                    url: post.url,
                });
                setShareOpen(false);
                return;
            } catch {
                // Ignore user cancellation
            }
        }
        setShareOpen((prev) => !prev);
    };

    const whatsappHref = getWhatsAppShareUrl(post);
    const telegramHref = getTelegramShareUrl(post);

    return (
        <article className="group relative flex flex-col justify-between overflow-visible rounded-2xl border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(9,9,11,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300/90 hover:shadow-[0_14px_34px_-14px_rgba(9,9,11,0.12)]">
            <div
                aria-hidden="true"
                className={`h-[2px] w-full rounded-t-2xl bg-gradient-to-r ${meta.topAccent} opacity-75 transition-opacity group-hover:opacity-100`}
            />

            <div className="flex flex-1 flex-col p-4 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconTile}`}
                        >
                            <PlatformIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2">
                                <PlatformBadge platform={post.platform} />
                            </div>
                            <p className="mt-1 truncate font-mono text-[11px] text-zinc-400">
                                {host}
                            </p>
                        </div>
                    </div>

                    <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50/70 px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        aria-label={`Watch ${post.title} on ${post.platform}`}
                    >
                        <span>Watch</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                </div>

                <h2 className="mt-4 text-base font-semibold leading-snug tracking-tight text-zinc-950 sm:text-[18px]">
                    {post.title}
                </h2>

                <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-zinc-600 sm:text-sm">
                    {post.description}
                </p>

                <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-2.5 transition-colors hover:border-blue-200/90 hover:bg-blue-50/40 sm:p-3"
                >
                    <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-500">
                            <Link2 className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate font-mono text-xs font-medium text-zinc-800">
                                {host}
                            </p>
                            <p className="truncate font-mono text-[11px] text-zinc-500">
                                {path}
                            </p>
                        </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" />
                </a>
            </div>

            <div className="border-t border-zinc-100 bg-zinc-50/40 px-4 py-3.5 sm:px-6">
                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setShareOpen((prev) => !prev)}
                            aria-expanded={shareOpen}
                            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3.5 text-xs font-medium text-white shadow-xs shadow-blue-600/20 transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/30 sm:h-9 sm:w-auto sm:rounded-lg"
                        >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>Share</span>
                        </button>

                        {shareOpen && (
                            <div
                                role="menu"
                                className="absolute bottom-full left-0 z-30 mb-2 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl shadow-zinc-950/10"
                            >
                                <a
                                    href={whatsappHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setShareOpen(false)}
                                    role="menuitem"
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-emerald-50 hover:text-emerald-800"
                                >
                                    <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                                    <span>Share on WhatsApp</span>
                                </a>
                                <a
                                    href={telegramHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setShareOpen(false)}
                                    role="menuitem"
                                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-blue-50 hover:text-blue-800"
                                >
                                    <Send className="h-3.5 w-3.5 text-blue-600" />
                                    <span>Share on Telegram</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleCopy();
                                        setShareOpen(false);
                                    }}
                                    role="menuitem"
                                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                                >
                                    <Copy className="h-3.5 w-3.5 text-zinc-500" />
                                    <span>Copy Link</span>
                                </button>
                                {typeof navigator !== "undefined" &&
                                    typeof navigator.share === "function" && (
                                        <button
                                            type="button"
                                            onClick={handleNativeShare}
                                            role="menuitem"
                                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
                                        >
                                            <Share2 className="h-3.5 w-3.5 text-zinc-500" />
                                            <span>More Apps...</span>
                                        </button>
                                    )}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleCopy}
                        className={`inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors sm:order-last sm:ml-auto sm:h-9 sm:w-auto sm:rounded-lg ${copied
                            ? "border-blue-200 bg-blue-50 text-blue-700"
                            : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
                            }`}
                    >
                        {copied ? (
                            <>
                                <Check className="h-3.5 w-3.5 text-blue-600" />
                                <span>Copied</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-3.5 w-3.5 text-zinc-500" />
                                <span>Copy Link</span>
                            </>
                        )}
                    </button>

                    <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50/70 hover:text-emerald-700 sm:h-9 sm:w-auto sm:rounded-lg"
                    >
                        <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                    </a>

                    <a
                        href={telegramHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:border-blue-200 hover:bg-blue-50/70 hover:text-blue-700 sm:h-9 sm:w-auto sm:rounded-lg"
                    >
                        <Send className="h-3.5 w-3.5 text-blue-600" />
                        <span>Telegram</span>
                    </a>
                </div>
            </div>
        </article>
    );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Share2 } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-950"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-blue-200/90 bg-gradient-to-b from-blue-50 to-blue-100/70 text-blue-600 shadow-xs transition-all group-hover:border-blue-600 group-hover:from-blue-600 group-hover:to-blue-600 group-hover:text-white">
            <Share2 className="h-4 w-4" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">
            ClipShare
          </span>
        </Link>

        <nav className="flex items-center gap-1.5" aria-label="Primary">
          <Link
            href="/"
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              !isAdmin
                ? "bg-zinc-950 text-white shadow-xs"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
            }`}
          >
            Feed
          </Link>
          <Link
            href="/admin"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
              isAdmin
                ? "border border-blue-200 bg-blue-50 text-blue-700"
                : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
